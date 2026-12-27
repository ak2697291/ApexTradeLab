const fs = require('fs');
const path = require('path');

const ROOT = '/Users/B0272508/Library/CloudStorage/OneDrive-Airtelworld/AntiGravity/Trading';
global.window = global;

[
  'data/curriculum.js',
  'data/curriculumAdvanced.js',
  'data/realLifeExamples.js',
  'data/chartPatterns.js',
  'data/strategies.js',
  'data/strategyGuides.js',
  'data/optionsData.js',
  'data/exercisesAndQuizzes.js',
  'data/references.js'
].forEach(f => eval(fs.readFileSync(path.join(ROOT, f), 'utf8')));

const lit = s => "'" + String(s ?? '').replace(/'/g, "''") + "'";
const jlit = obj => '$json$' + JSON.stringify(obj).replace(/\$json\$/g, '') + '$json$::jsonb';

const out = [
  '-- Auto-generated idempotent seed for Apex TradeLab content catalog (tl_* tables)',
  '-- Generated cleanly by scripts/gen_seed.js — run in Supabase SQL Editor or via MCP.'
];

const byTable = {};
const add = (tbl, sql) => {
  out.push(sql);
  byTable[tbl] = byTable[tbl] || [];
  byTable[tbl].push(sql);
};

TA_CURRICULUM.forEach((m, i) => {
  add('tl_modules', `insert into public.tl_modules (id, sort_order, code, title, level, duration, icon, summary, sources, quick_checks, sections) values (${lit(m.id)}, ${i}, ${lit(m.code)}, ${lit(m.title)}, ${lit(m.level)}, ${lit(m.duration)}, ${lit(m.icon)}, ${lit(m.summary)}, ${jlit(m.sources || [])}, ${jlit(m.quickChecks || [])}, ${jlit(m.sections || [])}) on conflict (id) do update set sort_order=excluded.sort_order, code=excluded.code, title=excluded.title, level=excluded.level, duration=excluded.duration, icon=excluded.icon, summary=excluded.summary, sources=excluded.sources, quick_checks=excluded.quick_checks, sections=excluded.sections, updated_at=now();`);
});

Object.entries(TA_REAL_EXAMPLES).forEach(([k, ex]) => {
  const [modId, si] = k.split(':');
  add('tl_real_examples', `insert into public.tl_real_examples (key, module_id, section_index, tag, title, story, lesson) values (${lit(k)}, ${lit(modId)}, ${Number(si)}, ${lit(ex.tag)}, ${lit(ex.title)}, ${lit(ex.story)}, ${lit(ex.lesson)}) on conflict (key) do update set tag=excluded.tag, title=excluded.title, story=excluded.story, lesson=excluded.lesson, updated_at=now();`);
});

TA_CANDLESTICKS.forEach(p => {
  add('tl_patterns', `insert into public.tl_patterns (id, kind, name, payload) values (${lit('c-' + p.id)}, 'candlestick', ${lit(p.name)}, ${jlit(p)}) on conflict (id) do update set name=excluded.name, payload=excluded.payload, updated_at=now();`);
});
TA_CHART_PATTERNS.forEach(p => {
  add('tl_patterns', `insert into public.tl_patterns (id, kind, name, payload) values (${lit('p-' + p.id)}, 'chart', ${lit(p.name)}, ${jlit(p)}) on conflict (id) do update set name=excluded.name, payload=excluded.payload, updated_at=now();`);
});
TA_INDICATORS.forEach(p => {
  add('tl_patterns', `insert into public.tl_patterns (id, kind, name, payload) values (${lit('i-' + p.id)}, 'indicator', ${lit(p.name)}, ${jlit(p)}) on conflict (id) do update set name=excluded.name, payload=excluded.payload, updated_at=now();`);
});

TA_STRATEGIES.forEach(s => {
  const g = TA_STRATEGY_GUIDES[s.id] || null;
  add('tl_strategies', `insert into public.tl_strategies (id, name, category, payload, guide) values (${lit(s.id)}, ${lit(s.name)}, ${lit(s.category)}, ${jlit(s)}, ${g ? jlit(g) : 'null'}) on conflict (id) do update set name=excluded.name, category=excluded.category, payload=excluded.payload, guide=excluded.guide, updated_at=now();`);
});

TA_OPTION_PRESETS.forEach(o => {
  add('tl_option_presets', `insert into public.tl_option_presets (id, name, bias, payload) values (${lit(o.id)}, ${lit(o.name)}, ${lit(o.bias)}, ${jlit(o)}) on conflict (id) do update set name=excluded.name, bias=excluded.bias, payload=excluded.payload, updated_at=now();`);
});

TA_EXERCISES.forEach((e, i) => {
  add('tl_exercises', `insert into public.tl_exercises (id, sort_order, day_label, phase, module_id, title, duration, objectives, steps, quiz) values (${lit(e.id)}, ${i}, ${lit(e.day)}, ${lit(e.phase)}, ${lit(e.moduleId)}, ${lit(e.title)}, ${lit(e.duration)}, ${jlit(e.objectives || [])}, ${jlit(e.steps || [])}, ${jlit(e.quiz || [])}) on conflict (id) do update set sort_order=excluded.sort_order, day_label=excluded.day_label, phase=excluded.phase, module_id=excluded.module_id, title=excluded.title, duration=excluded.duration, objectives=excluded.objectives, steps=excluded.steps, quiz=excluded.quiz, updated_at=now();`);
});

TA_BEGINNER_BOOKS.forEach(b => {
  add('tl_books', `insert into public.tl_books (id, sort_order, is_beginner_track, category, title, author, payload) values (${lit(b.id)}, ${b.order}, true, ${lit(b.category)}, ${lit(b.title)}, ${lit(b.author)}, ${jlit(b)}) on conflict (id) do update set sort_order=excluded.sort_order, category=excluded.category, title=excluded.title, author=excluded.author, payload=excluded.payload, updated_at=now();`);
});

let rIdx = 1;
TA_REFERENCES.forEach(grp => grp.items.forEach(it => {
  add('tl_books', `insert into public.tl_books (id, sort_order, is_beginner_track, category, title, author, payload) values (${lit('ref-' + rIdx)}, ${rIdx}, false, ${lit(grp.category)}, ${lit(it.title)}, ${lit(it.author)}, ${jlit(it)}) on conflict (id) do update set category=excluded.category, title=excluded.title, author=excluded.author, payload=excluded.payload, updated_at=now();`);
  rIdx++;
}));

TA_TRADING_TYPES.forEach((t, i) => {
  add('tl_trading_types', `insert into public.tl_trading_types (id, name, payload) values (${lit('tt-' + (i + 1))}, ${lit(t.name)}, ${jlit(t)}) on conflict (id) do update set name=excluded.name, payload=excluded.payload, updated_at=now();`);
});

fs.writeFileSync(path.join(ROOT, 'supabase/seed_content.sql'), out.join('\n') + '\n', 'utf8');
Object.entries(byTable).forEach(([k, rows]) => {
  console.log(`${k}: ${rows.length} rows`);
});
console.log('Total bytes:', fs.statSync(path.join(ROOT, 'supabase/seed_content.sql')).size);
