#!/usr/bin/env python3
"""
Apex TradeLab — Static Server + Parallel Agentic AI & Live Web Research Proxy
- Serves static files with no-cache headers (prevents stale JS/CSS issues).
- POST /api/ai/chat  -> single Azure OpenAI completion (used by inline lesson/strategy buttons).
- POST /api/ai/agent -> parallel multi-agent pipeline:
    Phase 1 (parallel): Live Wikipedia + DuckDuckGo (+ optional Tavily) web knowledge search.
    Phase 2 (parallel): Concept & Math Mentor Agent + Pro Risk & Action Coach Agent.
- GET  /api/config   -> public client config from env (SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY).
- GET  /api/ai/status -> health & capability check.
"""
import concurrent.futures
import datetime
import gzip
import html
import json
import mimetypes
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


def load_env_file(path: Path):
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))


load_env_file(BASE_DIR / ".env.local")
load_env_file(BASE_DIR / ".env")

AZURE_ENDPOINT = os.environ.get("AZURE_OPENAI_ENDPOINT", "").strip()
AZURE_API_KEY = os.environ.get("AZURE_OPENAI_API_KEY", "").strip()
AZURE_DEPLOYMENT = os.environ.get("AZURE_OPENAI_DEPLOYMENT", "gpt-5-chat-himanshuL").strip()
TAVILY_API_KEY = os.environ.get("TAVILY_API_KEY", "").strip()
SUPABASE_URL = os.environ.get("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_PUBLISHABLE_KEY = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "").strip()
PORT = int(os.environ.get("PORT", "8091"))
HOST = os.environ.get("HOST", "0.0.0.0")

UA = "ApexTradeLab/1.0 (Educational Trading Academy)"
STOP_WORDS = {
    "what", "is", "are", "the", "a", "an", "in", "of", "to", "for", "on", "and",
    "or", "how", "why", "when", "where", "can", "you", "me", "explain", "tell",
    "about", "with", "this", "that", "from", "my", "like", "give", "show", "do",
    "does", "should", "would", "could", "i", "am", "im", "please", "simple",
    "eli5", "example", "examples", "trading", "stock", "market"
}


def clean_search_query(raw: str) -> str:
    txt = re.sub(r"[^\w\s\-+/]", " ", raw or "").strip()
    words = [w for w in txt.split() if len(w) > 1]
    focused = [w for w in words if w.lower() not in STOP_WORDS]
    core = " ".join((focused or words)[:8]).strip()
    return core or txt[:80]


def http_get_json(url: str, timeout: float = 5.0):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


FINANCE_RE = re.compile(
    r"\b(finance|financial|trading|trader|trades|stock|stocks|equity|equities|option|options|"
    r"volatility|portfolio|derivative|derivatives|futures|bond|bonds|market maker|hedge fund|"
    r"sharpe|kelly criterion|drawdown|candlestick pattern|candlestick chart|technical analysis|arbitrage|liquidity|"
    r"stop-loss|stop loss|dividend|earnings|etf|forex|cryptocurrency|bitcoin|inflation|"
    r"valuation|investing|investor|margin|broker|exchange|nasdaq|nyse|nse|nifty|index fund|"
    r"black-scholes|wyckoff|fibonacci|average true range|moving average|quantitative)\b",
    re.I
)


GENERIC_QUERY_TERMS = {"option", "options", "crush", "pattern", "patterns", "formula", "strategy", "strategies", "size", "sizing"}


def is_finance_relevant(title: str, snippet: str, query: str = "") -> bool:
    t_low = title.lower()
    if "disambiguation" in t_low or t_low.startswith("list of ") or t_low.startswith("outline of "):
        return False
    hay = f"{title} {snippet}"
    if not FINANCE_RE.search(hay):
        return False
    if query:
        all_terms = [w.lower() for w in query.split() if len(w) > 3]
        core_terms = [w for w in all_terms if w not in GENERIC_QUERY_TERMS] or all_terms
        hay_low = hay.lower()
        in_title = any(t in t_low for t in core_terms)
        hits_in_text = sum(1 for t in all_terms if t in hay_low)
        if not in_title and hits_in_text < min(2, len(all_terms)):
            return False
    return True


def search_google_news_rss(raw_query: str):
    results = []
    try:
        qs = urllib.parse.urlencode({
            "q": raw_query.strip(),
            "hl": "en-IN",
            "gl": "IN",
            "ceid": "IN:en"
        })
        req = urllib.request.Request(
            f"https://news.google.com/rss/search?{qs}",
            headers={"User-Agent": "Mozilla/5.0 (compatible; ApexTradeLab/1.0)"}
        )
        with urllib.request.urlopen(req, timeout=5.5) as resp:
            xml_txt = resp.read().decode("utf-8", errors="replace")
        root = ET.fromstring(xml_txt)
        for it in root.findall(".//item")[:5]:
            title = html.unescape((it.findtext("title") or "")).strip()
            link = (it.findtext("link") or "").strip()
            pub = (it.findtext("pubDate") or "").strip()
            desc_raw = html.unescape(it.findtext("description") or "")
            desc = re.sub(r"<[^>]+>", " ", desc_raw)
            desc = re.sub(r"\s+", " ", desc).strip()[:280]
            if not title or not link:
                continue
            snippet = f"[{pub[:16]}] {desc}" if pub else desc
            results.append({
                "title": title[:110],
                "url": link,
                "snippet": snippet or title,
                "origin": "Google News"
            })
    except Exception:
        pass
    return results


def search_bing_news_rss(raw_query: str):
    results = []
    try:
        qs = urllib.parse.urlencode({"q": raw_query.strip(), "format": "rss"})
        req = urllib.request.Request(
            f"https://www.bing.com/news/search?{qs}",
            headers={"User-Agent": "Mozilla/5.0 (compatible; ApexTradeLab/1.0)"}
        )
        with urllib.request.urlopen(req, timeout=5.5) as resp:
            xml_txt = resp.read().decode("utf-8", errors="replace")
        root = ET.fromstring(xml_txt)
        for it in root.findall(".//item")[:5]:
            title = html.unescape((it.findtext("title") or "")).strip()
            link = (it.findtext("link") or "").strip()
            # Unwrap Bing redirect URL so links go cleanly to the real publisher
            try:
                parsed = urllib.parse.urlparse(link)
                real = urllib.parse.parse_qs(parsed.query).get("url", [None])[0]
                if real and real.startswith(("http://", "https://")):
                    link = real
            except Exception:
                pass
            pub = (it.findtext("pubDate") or "").strip()
            desc = html.unescape(re.sub(r"<[^>]+>", " ", it.findtext("description") or ""))
            desc = re.sub(r"\s+", " ", desc).strip()[:320]
            if not title or not link:
                continue
            snippet = f"[{pub[:16]}] {desc}" if pub else desc
            results.append({
                "title": title[:110],
                "url": link,
                "snippet": snippet or title,
                "origin": "Live Web"
            })
    except Exception:
        pass
    return results


def query_looks_finance(raw_query: str) -> bool:
    return bool(FINANCE_RE.search(raw_query or ""))


def search_wikipedia(query: str, finance_mode: bool = True):
    results = []
    try:
        words = query.split()
        search_attempts = [query]
        if finance_mode and len(words) >= 3:
            search_attempts.append(" ".join(words[:2]))
        if finance_mode:
            search_attempts.append(f"{query} finance")
        seen_titles = set()
        for sq in search_attempts:
            qs = urllib.parse.urlencode({
                "action": "query",
                "list": "search",
                "srsearch": sq,
                "srlimit": 5,
                "format": "json",
                "utf8": 1
            })
            data = http_get_json(f"https://en.wikipedia.org/w/api.php?{qs}", timeout=5.0)
            hits = ((data.get("query") or {}).get("search")) or []
            for h in hits:
                title = html.unescape(h.get("title") or "").strip()
                snippet = html.unescape(re.sub(r"<[^>]+>", "", h.get("snippet") or "")).strip()
                if not title or title in seen_titles:
                    continue
                if finance_mode and not is_finance_relevant(title, snippet, query):
                    continue
                if not finance_mode and "disambiguation" in title.lower():
                    continue
                seen_titles.add(title)
                slug = urllib.parse.quote(title.replace(" ", "_"))
                results.append({
                    "title": title,
                    "url": f"https://en.wikipedia.org/wiki/{slug}",
                    "snippet": snippet[:280],
                    "origin": "Wikipedia"
                })
                if len(results) >= 2:
                    return results
    except Exception:
        pass
    return results


def search_duckduckgo(query: str, finance_mode: bool = True):
    results = []
    try:
        qs = urllib.parse.urlencode({
            "q": f"{query} trading finance" if finance_mode else query,
            "format": "json",
            "no_html": 1,
            "skip_disambig": 1
        })
        data = http_get_json(f"https://api.duckduckgo.com/?{qs}", timeout=5.0)
        abs_text = html.unescape((data.get("AbstractText") or "").strip())
        abs_url = (data.get("AbstractURL") or "").strip()
        abs_head = html.unescape((data.get("Heading") or query).strip())
        if abs_text and abs_url and (not finance_mode or is_finance_relevant(abs_head, abs_text, query)):
            results.append({
                "title": abs_head,
                "url": abs_url,
                "snippet": abs_text[:300],
                "origin": data.get("AbstractSource") or "Web"
            })
        for topic in (data.get("RelatedTopics") or [])[:5]:
            if isinstance(topic, dict) and topic.get("Text") and topic.get("FirstURL"):
                t_txt = html.unescape(topic["Text"]).strip()
                t_title = (t_txt.split(" - ")[0])[:80]
                if finance_mode and not is_finance_relevant(t_title, t_txt, query):
                    continue
                results.append({
                    "title": t_title,
                    "url": topic["FirstURL"],
                    "snippet": t_txt[:240],
                    "origin": "Web"
                })
            if len(results) >= 2:
                break
    except Exception:
        pass
    return results


def search_tavily(query: str):
    if not TAVILY_API_KEY:
        return []
    try:
        payload = json.dumps({
            "api_key": TAVILY_API_KEY,
            "query": f"{query} trading finance",
            "search_depth": "basic",
            "max_results": 4
        }).encode("utf-8")
        req = urllib.request.Request(
            "https://api.tavily.com/search",
            data=payload,
            method="POST",
            headers={"Content-Type": "application/json", "User-Agent": UA}
        )
        with urllib.request.urlopen(req, timeout=6.0) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
        out = []
        for r in (data.get("results") or [])[:4]:
            if r.get("url"):
                out.append({
                    "title": (r.get("title") or "Web Source")[:90],
                    "url": r["url"],
                    "snippet": (r.get("content") or "")[:280],
                    "origin": "Live Web"
                })
        return out
    except Exception:
        return []


def run_parallel_web_research(raw_query: str):
    q = clean_search_query(raw_query)
    if not q and not (raw_query or "").strip():
        return []
    finance_mode = query_looks_finance(raw_query)
    live_q = (raw_query or q).strip()[:120]

    # Run all live web, news, and encyclopedia sources concurrently!
    buckets = {"bing": [], "gnews": [], "wiki": [], "ddg": [], "tavily": []}
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
        fut_map = {
            pool.submit(search_bing_news_rss, live_q): "bing",
            pool.submit(search_google_news_rss, live_q): "gnews",
            pool.submit(search_wikipedia, q or live_q, finance_mode): "wiki",
            pool.submit(search_duckduckgo, q or live_q, finance_mode): "ddg",
        }
        if TAVILY_API_KEY:
            fut_map[pool.submit(search_tavily, raw_query)] = "tavily"
        for fut in concurrent.futures.as_completed(fut_map, timeout=7.5):
            key = fut_map[fut]
            try:
                buckets[key] = fut.result() or []
            except Exception:
                pass

    # Prioritize Tavily (if set) -> live Bing/Google news snippets -> Wikipedia -> DDG
    # For evergreen finance concepts, put Wikipedia right alongside news!
    order = (
        ["tavily", "wiki", "ddg", "bing", "gnews"]
        if finance_mode
        else ["tavily", "bing", "gnews", "wiki", "ddg"]
    )
    sources = []
    seen_urls = set()
    seen_titles = set()
    for name in order:
        for item in buckets[name]:
            u = (item.get("url") or "").strip()
            t = (item.get("title") or "").strip().lower()[:60]
            if not u or u in seen_urls or t in seen_titles:
                continue
            seen_urls.add(u)
            seen_titles.add(t)
            sources.append(item)
            if len(sources) >= 7:
                return sources
    return sources


def call_azure_openai(messages, max_tokens=2600):
    azure_payload = json.dumps({
        "messages": messages,
        "max_completion_tokens": max(2500, min(int(max_tokens), 8000))
    }).encode("utf-8")
    upstream = urllib.request.Request(
        AZURE_ENDPOINT,
        data=azure_payload,
        method="POST",
        headers={
            "Content-Type": "application/json",
            "api-key": AZURE_API_KEY
        }
    )
    with urllib.request.urlopen(upstream, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    choice = (data.get("choices") or [{}])[0]
    reply = ((choice.get("message") or {}).get("content") or "").strip()
    return reply, (data.get("model") or AZURE_DEPLOYMENT)


def extract_json_obj(raw: str):
    if not raw:
        return None
    s = raw.strip()
    m = re.search(r"```(?:json)?\s*([\s\S]*?)```", s)
    if m:
        s = m.group(1).strip()
    try:
        obj = json.loads(s)
        return obj if isinstance(obj, dict) else None
    except Exception:
        pass
    first = s.find("{")
    last = s.rfind("}")
    if first != -1 and last > first:
        try:
            obj = json.loads(s[first:last + 1])
            return obj if isinstance(obj, dict) else None
        except Exception:
            pass
    return None


def build_agent_context(req_data):
    ctx = req_data.get("context") or {}
    view = ctx.get("view") or "Dashboard"
    detail = ctx.get("detail") or ""
    progress = ctx.get("progress") or ""
    academy_hits = ctx.get("academyMatches") or []
    web_sources = req_data.get("_web_sources") or []
    hist = req_data.get("history") or []

    acad_txt = "\n".join(
        f"- [{m.get('type','Item')}] {m.get('title','')}: {m.get('snippet','')}"
        for m in academy_hits[:5]
    ) or "None matched."
    web_txt = "\n".join(
        f"- [{s.get('origin','Web')}] {s.get('title','')}: {s.get('snippet','')} ({s.get('url','')})"
        for s in web_sources[:5]
    ) or "No live web hits returned (use core verified finance knowledge)."
    hist_txt = "\n".join(
        f"{h.get('role','user').upper()}: {str(h.get('content',''))[:260]}"
        for h in hist[-4:]
    )
    now_str = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    return (
        f"Current live date/time: {now_str}\n"
        f"Current screen: {view} {('('+detail+')') if detail else ''}\n"
        f"{progress}\n\n"
        f"Recent conversation:\n{hist_txt or '(new question)'}\n\n"
        f"Apex TradeLab matching curriculum:\n{acad_txt}\n\n"
        f"LIVE INTERNET SEARCH RESULTS (fetched just now):\n{web_txt}"
    )


IMAGE_DATA_URL_RE = re.compile(r"^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$")
MAX_IMAGE_DATA_URL_LEN = 6_000_000  # ~4.5MB binary


def validate_image_data_url(image_obj):
    if not image_obj:
        return None, None
    if not isinstance(image_obj, dict):
        return None, "Invalid image payload"
    url = (image_obj.get("dataUrl") or "").strip()
    if not url:
        return None, None
    if len(url) > MAX_IMAGE_DATA_URL_LEN:
        return None, "Screenshot is too large (max ~4.5MB after compression)."
    if not IMAGE_DATA_URL_RE.match(url):
        return None, "Unsupported image format. Please upload PNG, JPEG, WebP, or GIF."
    return url, None


def build_user_content(text: str, image_data_url: str = None):
    if not image_data_url:
        return text
    return [
        {"type": "text", "text": text},
        {"type": "image_url", "image_url": {"url": image_data_url, "detail": "high"}}
    ]


def run_mentor_agent(question: str, mode: str, shared_ctx: str, image_data_url: str = None):
    style_note = {
        "quick": "Keep every field ultra-crisp and punchy for a 15-second scan.",
        "code": "Focus workedExample/formula on clean Python pseudocode or exact quantitative implementation.",
        "deep": "Give a clear, thorough, high-signal structured breakdown with concrete ₹ or $ math."
    }.get(mode, "Give a crisp, high-signal structured breakdown with concrete ₹ or $ math.")
    vision_note = (
        "\nSCREENSHOT ATTACHED: Carefully inspect EVERY visible detail in the uploaded image — "
        "ticker/timeframe, price action/candles, chart patterns, support/resistance levels, moving averages/indicators, "
        "volume, option chain strikes/OI/Greeks, or broker P&L numbers. Reference exact visible numbers and label uncertainty clearly if blurry.\n"
        if image_data_url else ""
    )

    system = (
        "You are the Concept & Math Mentor Agent inside Apex TradeLab.\n"
        "Audience: Senior Software Engineer learning trading from Beginner to Pro (and you can also answer general live-news/sports/world questions directly using the fetched web results!).\n"
        "IMPORTANT: LIVE INTERNET ACCESS IS ENABLED! Fresh results from Bing News, Google News, Wikipedia, and DuckDuckGo are already fetched and placed under `LIVE INTERNET SEARCH RESULTS` in Context.\n"
        "Use those exact headlines, dates, scores, prices, and snippets to answer directly — NEVER say 'I do not have live internet access' when live search results are present!\n"
        "Only note specific missing numbers (e.g., exact ball-by-ball score) if they genuinely aren't present in the snippets.\n"
        f"{style_note}{vision_note}\n"
        "CRITICAL: Return ONLY valid JSON (no markdown fences, no prose outside JSON) matching this exact schema:\n"
        "{\n"
        '  "headline": "Punchy 4-8 word title",\n'
        '  "tldr": "One crisp sentence capturing the entire concept or screenshot verdict",\n'
        '  "analogy": "Fun 1-2 sentence SWE or everyday ELI5 analogy",\n'
        '  "formula": "Exact formula, setup rule, or key levels line (or empty string if none)",\n'
        '  "workedExample": "Concrete Indian NSE (₹) or US ($) numerical walkthrough (or exact screenshot trade plan: Entry / Stop / Target / R:R)",\n'
        '  "keyPoints": [{"label": "2-4 word label", "detail": "Crisp 1-sentence insight"}],\n'
        '  "takeaway": "One memorable closing line"\n'
        "}\n"
        "Provide 3 to 4 keyPoints. Be accurate, honest about risk, and zero fluff.\n"
        "IMPORTANT: Always write the full form in parentheses right next to any trading/finance abbreviation on first mention (e.g., 'ATR (Average True Range)', 'DTE (Days to Expiration)', 'R:R (Risk-to-Reward Ratio)', 'IV (Implied Volatility)', 'OI (Open Interest)', 'LTP (Last Traded Price)', 'SMA (Simple Moving Average)', 'EMA (Exponential Moving Average)', 'RSI (Relative Strength Index)')."
    )
    user_msg = f"Context:\n{shared_ctx}\n\nUser Question: {question}"
    raw, model = call_azure_openai(
        [{"role": "system", "content": system}, {"role": "user", "content": build_user_content(user_msg, image_data_url)}],
        max_tokens=2600
    )
    parsed = extract_json_obj(raw)
    if not parsed:
        parsed = {
            "headline": "Apex AI Briefing",
            "tldr": raw[:200],
            "analogy": "",
            "formula": "",
            "workedExample": "",
            "keyPoints": [{"label": "Explanation", "detail": raw[:900]}],
            "takeaway": ""
        }
    return parsed, model


def run_visual_agent(question: str, mode: str, shared_ctx: str, image_data_url: str = None):
    vision_note = (
        "\nSCREENSHOT ATTACHED: Recreate or annotate the key visible price action, levels, risk/reward bars, payoff curve, or option-chain numbers from the screenshot cleanly as a live interactive diagram using the approximate real values visible!\n"
        if image_data_url else ""
    )
    system = (
        "You are the Visual Designer Agent inside Apex TradeLab.\n"
        "IMPORTANT: Live internet results are provided under `LIVE INTERNET SEARCH RESULTS` in Context. When real numbers, dates, scores, or prices appear there, visualize THOSE real facts (e.g., bars/timeline/summary flow) — never tell the user to manually visit a website instead!\n"
        f"{vision_note}"
        "Create ONE crisp, accurate, creative data visualization or diagram JSON that visually teaches the user's question and worked example using real numbers.\n"
        "Choose the BEST type from these 6 schemas and return ONLY valid JSON (no markdown fences, no commentary):\n\n"
        "1) Candlestick + levels (price action, breakouts, patterns, entries/stops/targets):\n"
        '{"type":"candles","title":"...","caption":"...","candles":[{"lbl":"D1","o":100,"h":104,"l":98,"c":103},... (6-12 realistic bars)],"overlay":[100,101,... optional EMA same length],"levels":[{"label":"Entry","price":105,"tone":"accent"},{"label":"Stop","price":99,"tone":"bear"},{"label":"Target","price":117,"tone":"bull"}]}\n\n'
        "2) Bar chart (comparisons, risk vs reward, strategy stats, fees, drawdowns):\n"
        '{"type":"bars","title":"...","caption":"...","bars":[{"label":"Risk 1%","value":5000,"display":"₹5,000","sub":"Max Loss","tone":"bear"},{"label":"Target 2R","value":10000,"display":"₹10,000","sub":"Reward","tone":"bull"}]}\n\n'
        "3) Line / payoff curve (options payoffs, equity curves, theta decay, IV crush, compounding):\n"
        '{"type":"line","title":"...","caption":"...","xLabel":"Underlying Price","showZero":true,"series":[{"name":"Expiration","tone":"bull","points":[{"x":90,"y":-5},{"x":100,"y":0},{"x":110,"y":5}]},{"name":"T+0 Today","tone":"accent","dashed":true,"points":[...]}],"markers":[{"x":100,"label":"Strike 100","tone":"amber"}]}\n\n'
        "4) Flow diagram (process steps, execution engines, roadmaps, psychology loops, rules):\n"
        '{"type":"flow","title":"...","caption":"...","steps":[{"badge":"1","title":"Check Trend","detail":"Price > SMA 200","tone":"accent"},... (3-6 nodes)]}\n\n'
        "5) Risk/Allocation gauge (position sizing %, Kelly, portfolio heat, win probability):\n"
        '{"type":"gauge","title":"...","caption":"...","pct":1,"valueLabel":"1%","metricLabel":"Risk / Trade","tone":"bull","stats":[{"label":"Account","value":"₹5,00,000","tone":"accent"},{"label":"Max Loss (1R)","value":"₹5,000","tone":"bear"},{"label":"Shares","value":"100","tone":"bull"}],"segments":[{"label":"At Risk","value":5000,"display":"₹5k","tone":"bear"},{"label":"Deployed","value":295000,"display":"₹2.95L","tone":"accent"},{"label":"Cash Reserve","value":200000,"display":"₹2L","tone":"bull"}]}\n\n'
        "6) Creative custom SVG (ONLY for metaphors like order book ladder, seesaw, coiled spring, bell curve vs fat tails — viewBox='0 0 520 240', use CSS vars var(--chart-bg), var(--surface-2), var(--accent), var(--bull), var(--bear), var(--amber), var(--violet), var(--text), var(--text-dim), NO <script>, NO external URLs):\n"
        '{"type":"svg_custom","title":"...","caption":"...","svg":"<svg viewBox=\'0 0 520 240\'>...</svg>"}\n\n'
        "Be accurate with numbers and pick the visual that teaches the concept INSTANTLY."
    )
    user_msg = f"Context:\n{shared_ctx}\n\nMode: {mode}\nUser Question: {question}"
    raw, model = call_azure_openai(
        [{"role": "system", "content": system}, {"role": "user", "content": build_user_content(user_msg, image_data_url)}],
        max_tokens=2800
    )
    parsed = extract_json_obj(raw)
    if parsed and parsed.get("type"):
        return parsed, model
    return None, model


def run_coach_agent(question: str, mode: str, shared_ctx: str, image_data_url: str = None):
    valid_views = "dashboard, learn, tradingTypes, arcade, charts, strategies, options, quant, exercises, scorecard, references"
    vision_note = (
        "\nSCREENSHOT ATTACHED: Identify specific risks, traps, missing confirmations (volume/HTF trend/stop-loss/IV crush/wide bid-ask spread), and invalidation triggers visible directly in this screenshot!\n"
        if image_data_url else ""
    )
    system = (
        "You are the Pro Risk & Action Coach Agent inside Apex TradeLab.\n"
        "IMPORTANT: Live internet results are provided under `LIVE INTERNET SEARCH RESULTS` in Context. Synthesize real dates/facts directly in `webNote` and `proInsight` (for non-trading live queries, keep tips concise and grounded in the fetched sources!).\n"
        f"{vision_note}"
        "Your job runs IN PARALLEL with the Concept Mentor: add real-world edge, pitfalls, live web synthesis, a mini self-check quiz, next app navigation action, and follow-up questions.\n"
        f"Valid app views for nextAction.view: {valid_views}.\n"
        "CRITICAL: Return ONLY valid JSON (no markdown fences, no prose outside JSON) matching this exact schema:\n"
        "{\n"
        '  "proInsight": "1-2 sharp sentences on how experienced/institutional traders actually use this",\n'
        '  "traps": ["Common beginner mistake #1 (short)", "Common beginner mistake #2 (short)"],\n'
        '  "webNote": "1 short sentence synthesizing relevant fact from live web snippets (empty string if none)",\n'
        '  "quiz": {"q": "One crisp active-recall check question", "a": "Short direct answer"},\n'
        '  "nextAction": {"label": "Short action button label", "view": "one valid view id"},\n'
        '  "followUps": ["Short follow-up prompt 1", "Short follow-up prompt 2", "Short follow-up prompt 3"]\n'
        "}\n"
        "IMPORTANT: Write the full form in parentheses right next to any abbreviation on first mention (e.g., 'IVR (Implied Volatility Rank)', 'VRP (Variance Risk Premium)', 'PCR (Put-Call Ratio)', 'SL (Stop-Loss)')."
    )
    user_msg = f"Context:\n{shared_ctx}\n\nUser Question: {question}"
    raw, model = call_azure_openai(
        [{"role": "system", "content": system}, {"role": "user", "content": build_user_content(user_msg, image_data_url)}],
        max_tokens=2600
    )
    parsed = extract_json_obj(raw)
    if not parsed:
        parsed = {
            "proInsight": raw[:320] if raw else "",
            "traps": [],
            "webNote": "",
            "quiz": None,
            "nextAction": {"label": "Explore Risk & Monte Carlo Lab", "view": "quant"},
            "followUps": []
        }
    return parsed, model


class TradeLabHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def _is_versioned_asset(self) -> bool:
        path_only, _, query = self.path.partition("?")
        return ("v=" in query) and path_only.endswith((".js", ".css", ".svg", ".png", ".jpg", ".webp", ".woff2"))

    def end_headers(self):
        if self._is_versioned_asset():
            # Versioned assets (?v=...) are safe to cache aggressively for instant reloads
            self.send_header("Cache-Control", "public, max-age=31536000, immutable")
        else:
            # Always fetch fresh index.html and API responses
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        super().end_headers()

    def _send_static_gzipped(self, file_path: Path):
        data = file_path.read_bytes()
        ctype, _ = mimetypes.guess_type(str(file_path))
        ctype = ctype or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json", "image/svg+xml"):
            ctype = f"{ctype}; charset=utf-8"
        accept_enc = self.headers.get("Accept-Encoding", "")
        use_gzip = "gzip" in accept_enc and len(data) > 512 and file_path.suffix in (".html", ".js", ".css", ".svg", ".json")
        if use_gzip:
            data = gzip.compress(data, compresslevel=6)
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        if use_gzip:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        clean_path = self.path.split("?")[0]
        if clean_path == "/api/config":
            self._send_json(200, {
                "supabaseUrl": SUPABASE_URL,
                "supabasePublishableKey": SUPABASE_PUBLISHABLE_KEY,
                "supabaseConfigured": bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY),
                "aiConfigured": bool(AZURE_ENDPOINT and AZURE_API_KEY),
            })
            return
        if clean_path == "/api/ai/status":
            self._send_json(200, {
                "configured": bool(AZURE_ENDPOINT and AZURE_API_KEY),
                "deployment": AZURE_DEPLOYMENT,
                "provider": "Azure OpenAI",
                "agentic": True,
                "webSearch": True,
                "vision": True,
                "deepWeb": bool(TAVILY_API_KEY)
            })
            return
        parts = [p for p in clean_path.split("/") if p]
        if any(p.startswith(".") for p in parts) or clean_path in ("/server.py", "/render.yaml", "/requirements.txt"):
            self._send_json(403, {"error": "Forbidden"})
            return
        rel = "index.html" if clean_path in ("/", "") else clean_path.lstrip("/")
        candidate = (BASE_DIR / rel).resolve()
        if str(candidate).startswith(str(BASE_DIR.resolve())) and candidate.is_file():
            try:
                self._send_static_gzipped(candidate)
                return
            except Exception:
                pass
        super().do_GET()

    def _handle_agent(self, req_data):
        if not (AZURE_ENDPOINT and AZURE_API_KEY):
            self._send_json(503, {"error": "AI Mentor is not configured on this server."})
            return
        image_data_url, img_err = validate_image_data_url(req_data.get("image"))
        if img_err:
            self._send_json(400, {"error": img_err})
            return
        question = (req_data.get("question") or "").strip()
        if not question:
            if image_data_url:
                question = (
                    "Analyze this trading screenshot in detail: identify what is shown (chart, pattern, levels, "
                    "indicators, option chain, or P&L), highlight what looks strong, risks/traps to avoid, "
                    "and suggest a disciplined plan with entry, stop-loss, and target if applicable."
                )
            else:
                self._send_json(400, {"error": "question or screenshot image is required"})
                return
        mode = (req_data.get("mode") or "deep").strip()
        t0 = time.time()

        # Phase 1: Parallel live internet knowledge retrieval
        web_query = question
        if image_data_url and len(question.split()) > 14:
            web_query = "technical analysis chart risk management trading"
        web_sources = run_parallel_web_research(web_query)
        research_ms = int((time.time() - t0) * 1000)

        req_data["_web_sources"] = web_sources
        shared_ctx = build_agent_context(req_data)

        # Phase 2: Parallel multi-agent LLM synthesis (3 specialized agents concurrently, multimodal when image attached!)
        t1 = time.time()
        mentor, coach, visual = None, None, None
        model_used = AZURE_DEPLOYMENT
        errors = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
            f_mentor = pool.submit(run_mentor_agent, question, mode, shared_ctx, image_data_url)
            f_coach = pool.submit(run_coach_agent, question, mode, shared_ctx, image_data_url)
            f_visual = pool.submit(run_visual_agent, question, mode, shared_ctx, image_data_url)
            try:
                mentor, m1 = f_mentor.result(timeout=65)
                if m1:
                    model_used = m1
            except Exception as exc:
                errors.append(f"mentor: {exc}")
            try:
                coach, m2 = f_coach.result(timeout=65)
                if m2:
                    model_used = m2
            except Exception as exc:
                errors.append(f"coach: {exc}")
            try:
                visual, m3 = f_visual.result(timeout=65)
                if m3:
                    model_used = m3
            except Exception as exc:
                errors.append(f"visual: {exc}")

        if not mentor and not coach:
            self._send_json(502, {"error": " | ".join(errors) or "Agent pipeline failed"})
            return

        synthesis_ms = int((time.time() - t1) * 1000)
        total_ms = int((time.time() - t0) * 1000)
        acad_matches = (req_data.get("context") or {}).get("academyMatches") or []
        agents_list = ["Web Research", "Academy Context", "Concept Mentor", "Risk Coach", "Visual Designer"]
        if image_data_url:
            agents_list.insert(0, "Vision Analysis")
        self._send_json(200, {
            "mentor": mentor,
            "coach": coach,
            "visual": visual,
            "sources": web_sources,
            "telemetry": {
                "agents": agents_list,
                "researchMs": research_ms,
                "synthesisMs": synthesis_ms,
                "totalMs": total_ms,
                "webSourceCount": len(web_sources),
                "academyMatchCount": len(acad_matches),
                "hasVisual": bool(visual),
                "hasImage": bool(image_data_url),
                "model": model_used
            }
        })

    def do_POST(self):
        clean_path = self.path.split("?")[0]
        if clean_path not in ("/api/ai/chat", "/api/ai/agent"):
            self._send_json(404, {"error": "Not found"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length > 8_000_000:
                self._send_json(413, {"error": "Request payload too large (max ~8MB)."})
                return
            raw = self.rfile.read(length) if length > 0 else b"{}"
            req_data = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON body: {exc}"})
            return

        if clean_path == "/api/ai/agent":
            self._handle_agent(req_data)
            return

        if not (AZURE_ENDPOINT and AZURE_API_KEY):
            self._send_json(503, {"error": "AI Mentor is not configured. Add AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY to .env.local and restart server.py."})
            return

        messages = req_data.get("messages")
        if not isinstance(messages, list) or not messages:
            self._send_json(400, {"error": "messages must be a non-empty list"})
            return

        try:
            reply, model = call_azure_openai(messages[-20:], req_data.get("max_completion_tokens", 2800))
            self._send_json(200, {"reply": reply, "model": model})
        except urllib.error.HTTPError as err:
            err_body = err.read().decode("utf-8", errors="ignore")
            self._send_json(err.code, {"error": f"Azure OpenAI HTTP {err.code}: {err_body[:400]}"})
        except Exception as exc:
            self._send_json(502, {"error": f"Upstream AI request failed: {exc}"})


if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), TradeLabHandler)
    print(f"Apex TradeLab running at http://{HOST}:{PORT}/ (AI configured: {bool(AZURE_ENDPOINT and AZURE_API_KEY)}, Supabase configured: {bool(SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY)})", flush=True)
    server.serve_forever()
