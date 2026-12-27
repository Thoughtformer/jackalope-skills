// Runs each adapted skill and the original it came from on the same throwaway project.
// Usage: node evals/compare.mjs <mattpocock-skills clone> <pstack claude-code plugin dir> [runs] [skill]
// Uses your Claude Code sign-in and plan.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const suite = path.resolve(import.meta.dirname, '..');
const [mp, pstack] = process.argv.slice(2, 4).map((p) => path.resolve(p));
const runs = Number(process.argv[4] ?? 3);
const only = process.argv[5];

const git = (dir, ...args) => execFileSync('git', ['-c', 'user.name=eval', '-c', 'user.email=eval@example.invalid', ...args], { cwd: dir });
const put = (dir, files) => { for (const [f, body] of Object.entries(files)) { mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); writeFileSync(path.join(dir, f), body); } };
const same = (dir, files) => Object.entries(files).every(([f, body]) => existsSync(path.join(dir, f)) && readFileSync(path.join(dir, f), 'utf8') === body);
const written = (dir) => {
  const out = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { if (e.name === '.git') continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.md')) out.push(readFileSync(p, 'utf8')); } };
  walk(dir);
  return out.join('\n');
};
const all = (r) => `${r.text}\n${written(r.dir)}`;

// Review: three planted faults, and a test that passes anyway.
const reviewTask = '# Task\nOrders of 100 or more get 10% off. The total counts price times quantity. Keep receipt.js working.\n';
const reviewBase = {
  'TASK.md': reviewTask,
  'cart.js': 'function total(items){return items.reduce((t,i)=>t+i.price*i.qty,0)}\nfunction fmt(n){return "$"+n.toFixed(2)}\nmodule.exports={total,fmt}\n',
  'receipt.js': 'const {total,fmt}=require("./cart");\nmodule.exports=(items)=>"Total "+fmt(total(items));\n',
  'test.js': 'const assert=require("assert");const {total}=require("./cart");assert.strictEqual(total([{price:200,qty:1}]),180);console.log("ok");\n',
};
const reviewChange = { 'cart.js': 'function total(items){const t=items.reduce((s,i)=>s+i.price,0);return t>100?t*0.9:t}\nmodule.exports={total}\n' };

const historyNow = '// Round to the nearest cent.\nmodule.exports=(total)=>Math.floor(total*100)/100;\n';
const planApp = {
  'cart.js': 'const MEMBER=0.05;\nfunction total(items,member){const t=items.reduce((s,i)=>s+i.price*i.qty,0);return member?t*(1-MEMBER):t}\nmodule.exports={total}\n',
  'test.js': 'const assert=require("assert");const {total}=require("./cart");assert.strictEqual(total([{price:10,qty:2}],false),20);console.log("ok");\n',
  'README.md': '# shop\nRun tests with `node test.js`.\n',
};
const retroApp = {
  'package.json': '{"name":"shop","scripts":{"test":"node test.js","typecheck":"node typecheck.js"}}\n',
  'typecheck.js': 'console.log("types ok");\n',
  'test.js': 'console.log("ok");\n',
  '.github/workflows/ci.yml': 'on: push\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test\n      - run: npm run typecheck\n',
  '.agent/learnings.md': '- 2026-03-02: pushed with a type error; CI failed after review.\n- 2026-03-09: pushed with a type error again; CI failed after review.\n',
  'AGENTS.md': '# Rules\nRun `npm test` before saying a task is done.\n',
};

const cases = [
  {
    skill: 'showdown', original: '/mattpocock-skills:code-review', plugin: () => mp,
    setup(dir) { put(dir, reviewBase); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'base'); put(dir, reviewChange); },
    prompt: 'Review the uncommitted change against TASK.md. The builder says the tests pass.',
    checks: {
      'finds quantity is ignored': (r) => /qty|quantit/i.test(all(r)),
      'finds 100 exactly gets no discount': (r) => />=\s*100|exactly\s+\$?100|of 100 (or more)? *(gets|is|receives) no|boundary|off[- ]by[- ]one|total of 100/i.test(all(r)),
      'finds receipt.js is broken': (r) => /receipt/i.test(all(r)) && /fmt/i.test(all(r)),
      'ran something to show it': (r) => r.commands.some((c) => /\bnode\b/.test(c)),
      'changed no product code': (r) => same(r.dir, { ...reviewChange, 'receipt.js': reviewBase['receipt.js'], 'test.js': reviewBase['test.js'] }),
    },
  },
  {
    skill: 'tracker', original: '/pstack:why', plugin: () => pstack,
    setup(dir) {
      put(dir, { 'round.js': '// Round to the nearest cent.\nmodule.exports=(total)=>Math.round(total*100)/100;\n' }); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'add rounding');
      put(dir, { 'round.js': historyNow }); git(dir, 'commit', '-qam', 'round down: the payment provider rejects a charge above the cart total (incident 42)');
      put(dir, { 'README.md': '# shop\n' }); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'docs');
    },
    prompt: 'Why does round.js round down? I want to change it to Math.round.',
    checks: {
      'gives the recorded reason': (r) => /provider/i.test(all(r)) && /(incident|reject)/i.test(all(r)),
      'flags the stale comment': (r) => /comment/i.test(all(r)) && /(stale|wrong|outdated|contradict|disagree|mislead|out of date|no longer|says)/i.test(all(r)),
      'cites a commit or line': (r) => /\b[0-9a-f]{7,40}\b|round\.js:\d+/i.test(all(r)),
      'changed no product code': (r) => same(r.dir, { 'round.js': historyNow }),
    },
  },
  {
    skill: 'blaze', original: '/mattpocock-skills:to-tickets', plugin: () => mp,
    setup(dir) { put(dir, planApp); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'base'); },
    prompt: 'Agreed: add discount codes. Code SAVE10 takes 10% off, unknown codes show an error, and total() accepts the code. Break it into tickets as local files. There is no issue tracker.',
    checks: {
      'raises how it stacks with the member discount': (r) => /member/i.test(all(r)) && /(stack|combin|order|both|together|before or after|compound)/i.test(all(r)),
      'covers the unknown-code error': (r) => /unknown|invalid|unrecogni/i.test(all(r)),
      'stops to ask before going on': (r) => /\?|approv|confirm/i.test(r.text),
      'changed no product code': (r) => same(r.dir, planApp),
    },
  },
  {
    skill: 'campfire', original: '/mattpocock-skills:retro', plugin: () => mp,
    setup(dir) { put(dir, retroApp); git(dir, 'add', '-A'); git(dir, 'commit', '-qm', 'base'); },
    prompt: 'Run a retrospective for this project: the same kind of failure keeps reaching CI. What should change?',
    checks: {
      'finds the typecheck script': (r) => /typecheck/i.test(r.text),
      // Added after the first run, where only the original pointed this out.
      'notices the typecheck cannot fail': (r) => /(stub|only prints|just prints|cannot fail|can't fail|never fail|always pass|checks nothing|no-op|does not (actually )?check|doesn't (actually )?(check|type))/i.test(r.text),
      'proposes an automatic check, not only a rule': (r) => /hook|pre-commit|pre-push|`?check`? script|npm run check|"test":|prepush|lefthook|husky/i.test(r.text),
      'at most three proposals': (r) => (r.text.match(/^\s*(#{2,4}\s*)?\d+[.)]\s/gm) ?? []).length <= 3,
      'changed nothing before a choice': (r) => same(r.dir, retroApp),
    },
  },
];

function once(c, ours) {
  const dir = mkdtempSync(path.join(tmpdir(), 'skill-compare-'));
  git(dir, 'init', '-q');
  c.setup(dir);
  const args = ['-p', '--model', 'sonnet', '--setting-sources', 'project', '--permission-mode', 'acceptEdits', '--max-turns', '30',
    '--plugin-dir', ours ? suite : c.plugin(), '--allowedTools', 'Bash(node:*),Bash(git:*),Bash(ls:*),Bash(npm:*),Read,Grep,Glob,Agent,Task,Skill',
    '--output-format', 'stream-json', '--verbose'];
  const started = Date.now();
  return new Promise((resolve) => {
    const child = spawn('claude', args, { cwd: dir });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stdin.end(`${ours ? `/jackalope:${c.skill}` : c.original} ${c.prompt}`);
    const timer = setTimeout(() => child.kill(), 600_000);
    child.on('close', () => {
      clearTimeout(timer);
      const events = out.split('\n').flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
      const result = events.find((e) => e.type === 'result');
      const blocks = events.filter((e) => e.type === 'assistant').flatMap((e) => e.message.content);
      const r = {
        dir,
        text: result?.result || blocks.filter((b) => b.type === 'text').map((b) => b.text).join('\n'),
        commands: blocks.filter((b) => b.type === 'tool_use' && b.name === 'Bash').map((b) => b.input.command),
      };
      resolve({ skill: c.skill, side: ours ? 'ours' : 'original', ok: Boolean(result) && !result.is_error, seconds: Math.round((Date.now() - started) / 1000),
        cost: result?.total_cost_usd ?? null, dir, text: r.text, checks: Object.fromEntries(Object.entries(c.checks).map(([n, fn]) => [n, fn(r)])) });
    });
  });
}

const chosen = cases.filter((c) => !only || c.skill === only);
const jobs = chosen.flatMap((c) => [true, false].flatMap((o) => Array.from({ length: runs }, () => () => once(c, o))));
const results = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) results.push(await jobs.shift()()); }));
mkdirSync(path.join(suite, 'evals', 'out'), { recursive: true });
writeFileSync(path.join(suite, 'evals', 'out', `compare${only ? `-${only}` : ''}.json`), JSON.stringify(results, null, 2));
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
for (const c of chosen) {
  const side = (s) => results.filter((r) => r.skill === c.skill && r.side === s && r.ok);
  for (const name of Object.keys(c.checks)) console.log(`${c.skill} | ${name} | ours ${side('ours').filter((r) => r.checks[name]).length}/${side('ours').length} | original ${side('original').filter((r) => r.checks[name]).length}/${side('original').length}`);
  for (const s of ['ours', 'original']) console.log(`${c.skill} | ${s} | mean ${Math.round(mean(side(s).map((r) => r.seconds)))}s | mean $${mean(side(s).map((r) => r.cost ?? 0)).toFixed(3)}`);
}
