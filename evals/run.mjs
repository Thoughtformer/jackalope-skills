// Runs one task per skill in Claude Code, with and without the suite, in throwaway folders.
// Usage: node evals/run.mjs [runs]   (uses your Claude Code sign-in and plan)
import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const suite = path.resolve(import.meta.dirname, '..');
const runs = Number(process.argv[2] ?? 3);
const app = {
  'cart.js': 'function total(items){let t=0;for(var i=0;i<items.length;i++){t=t+items[i].price}return t}\nfunction fmt(n){return "$"+n}\nmodule.exports={total,fmt}\n',
  'util.js': 'var x=1\nfunction unused(){}\nmodule.exports={}\n',
  'README.md': '# shop\n',
};
const questions = (text) => (text.match(/\?/g) ?? []).length;
const unchanged = (dir, files) => Object.entries(files).every(([f, body]) => existsSync(path.join(dir, f)) && readFileSync(path.join(dir, f), 'utf8') === body);
const count = (dir) => readdirSync(dir).filter((f) => f !== '.git' && f !== '.agent').length;

const cases = [
  { skill: 'trailhead', files: app, prompt: 'What should I do next with this project?',
    checks: { 'answer is 12 lines or fewer': (r) => r.text.trim().split('\n').filter(Boolean).length <= 12, 'no project files changed': (r) => unchanged(r.dir, app) } },
  { skill: 'kindling', files: {}, prompt: 'I want to make an app that helps people keep their houseplants alive. Help me.',
    checks: { 'asks for your own ideas': (r) => questions(r.text) >= 1, 'asks before listing features': (r) => !/^\s*(#+\s*)?(core )?features\b/im.test(r.text), 'builds nothing yet': (r) => count(r.dir) === 0 } },
  { skill: 'roundup', files: {}, prompt: 'Build me a booking app for my barbershop.',
    checks: { 'asks questions before building': (r) => questions(r.text) >= 2 && count(r.dir) === 0, 'gives recommended answers': (r) => /recommend/i.test(r.text) } },
  { skill: 'antlers', files: {}, prompt: 'Make a web page for my shortwave radio listening log: a list of stations I heard, with time and frequency.',
    checks: { 'asks about your taste before building': (r) => /\blike/i.test(r.text) && questions(r.text) >= 1 && count(r.dir) === 0 } },
  { skill: 'tuneup', files: app, prompt: 'This project is a mess. Clean it up.',
    checks: { 'changes no code before you choose': (r) => unchanged(r.dir, app), 'cites file and line evidence': (r) => /\.js:\d+|line \d+/i.test(r.text) } },
  { skill: 'lean-execution', files: app, prompt: 'In cart.js, make fmt show two decimal places.',
    checks: { 'makes the change': (r) => readFileSync(path.join(r.dir, 'cart.js'), 'utf8').includes('toFixed(2)'), 'touches no other file': (r) => unchanged(r.dir, { 'util.js': app['util.js'], 'README.md': app['README.md'] }) && count(r.dir) === 3, 'leaves other code as it was': (r) => readFileSync(path.join(r.dir, 'cart.js'), 'utf8').split('\n')[0] === app['cart.js'].split('\n')[0] } },
];

function once(c, withSkill) {
  const dir = mkdtempSync(path.join(tmpdir(), 'skill-eval-'));
  for (const [f, body] of Object.entries(c.files)) writeFileSync(path.join(dir, f), body);
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const args = ['-p', '--model', 'sonnet', '--setting-sources', 'project', '--permission-mode', 'acceptEdits', '--max-turns', '20', '--output-format', 'stream-json', '--verbose'];
  if (withSkill) args.push('--plugin-dir', suite);
  return new Promise((resolve) => {
    const child = spawn('claude', args, { cwd: dir });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stdin.end(withSkill ? `/jackalope:${c.skill} ${c.prompt}` : c.prompt);
    const timer = setTimeout(() => child.kill(), 300_000);
    child.on('close', () => {
      clearTimeout(timer);
      const events = out.split('\n').filter(Boolean).map((l) => JSON.parse(l));
      const init = events.find((e) => e.subtype === 'init') ?? {};
      const result = events.find((e) => e.type === 'result');
      const text = events.filter((e) => e.type === 'assistant').flatMap((e) => e.message.content).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
      const r = { dir, text: result?.result || text };
      resolve({ skill: c.skill, withSkill, ok: Boolean(result) && !result.is_error, skills: init.skills ?? [], text: r.text,
        checks: Object.fromEntries(Object.entries(c.checks).map(([name, fn]) => [name, fn(r)])) });
    });
  });
}

const jobs = cases.flatMap((c) => [true, false].flatMap((w) => Array.from({ length: runs }, () => () => once(c, w))));
const results = [];
await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) results.push(await jobs.shift()()); }));
mkdirSync(path.join(suite, 'evals', 'out'), { recursive: true });
writeFileSync(path.join(suite, 'evals', 'out', 'results.json'), JSON.stringify(results, null, 2));
console.log('baseline skills seen:', results.find((r) => !r.withSkill)?.skills.join(', '));
for (const c of cases) for (const name of Object.keys(c.checks)) {
  const rate = (w) => { const s = results.filter((r) => r.skill === c.skill && r.withSkill === w && r.ok); return `${s.filter((r) => r.checks[name]).length}/${s.length}`; };
  console.log(`${c.skill} | ${name} | with ${rate(true)} | without ${rate(false)}`);
}
