// 꿈해몽 깊이 쪽 원고 묶음을 검사하고 content_dream_deep.js 끝에 공개일(on)과 함께 붙인다.
// 검사만:  node tools/dream_deep_add.js <묶음.json ...>
// 붙이기:  node tools/dream_deep_add.js --add <첫 공개일 YYYY-MM-DD> <하루 몇 편> <묶음.json ...>
// 전체 재검사(보류분 포함):  DREAM_ALL=1 node tools/dream_deep_add.js
// 규칙은 verify.js '꿈 깊이 원고' 두 검사와 같고, 여기에 글말 동사·같은 문장 돌려쓰기·필드 개수를 더 본다.
// verify 는 공개된 편만 보므로, 보류분이 공개일에 빌드를 깨지 않게 붙이기 전에 여기서 다 거른다.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, ".."), FILE = path.join(ROOT, "content_dream_deep.js");
const NC = require("./newyear2027/ny_check.js");
const STIFF = /가늠|살펴|따져|짚어/, DECO = /[—“”‘’*#]|\p{Extended_Pictographic}/u;
const args = process.argv.slice(2), add = args[0] === "--add";
const start = add ? args[1] : null, perDay = add ? +args[2] : 0, files = add ? args.slice(3) : args;
if (add && (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !(perDay > 0) || !files.length)) { console.error("사용: --add <YYYY-MM-DD> <하루 몇 편> <묶음.json ...>"); process.exit(2); }

process.env.DREAM_ALL = "1";
const OLD = require(FILE), DR = require(path.join(ROOT, "content_dream.js"));
const ITEM = {}; DR.forEach(c => c.items.forEach(e => { ITEM[e.k] = e; }));
const NEW = files.flatMap(f => JSON.parse(fs.readFileSync(f, "utf8")));
const body = d => [d.lead, d.mind, ...d.cases.map(c => c[1]), ...d.tips, ...d.faq.map(f => f[1])];
const everything = d => [d.title, d.desc, ...body(d), ...d.cases.map(c => c[0]), ...d.faq.map(f => f[0])].join(" ");
const err = [];
const seenK = new Set(OLD.map(d => d.k)), sentOwner = new Map();
OLD.forEach(d => body(d).forEach(x => NC.SENT(x).forEach(s => { if (s.length >= 15) sentOwner.set(s, d.k); })));

function check(d, isNew) {
  const k = d && d.k, e = m => err.push(k + ": " + m);
  for (const f of ["k", "kw", "title", "desc", "lead", "mind"]) if (typeof d[f] !== "string" || !d[f]) return e(f + " 비었음");
  for (const f of ["cases", "tips", "faq", "rel"]) if (!Array.isArray(d[f])) return e(f + " 배열 아님");
  if (!ITEM[k]) return e("content_dream.js 에 없는 키");
  if (d.cases.length < 6 || d.cases.some(c => !Array.isArray(c) || c.length !== 2 || !c[0] || !c[1])) e("cases 6개 미만이거나 쌍이 아님");
  if (d.faq.length < 4 || d.faq.some(c => !Array.isArray(c) || c.length !== 2 || !c[0] || !c[1])) e("faq 4개 미만이거나 쌍이 아님");
  if (d.tips.length !== 3) e("tips 3개 아님");
  if (d.rel.length !== 4 || new Set(d.rel).size !== 4 || d.rel.includes(k)) e("rel 은 서로 다른 4개(자기 제외)");
  d.rel.forEach(r => { if (!ITEM[r]) e("rel 없는 키 " + r); });
  const txt = body(d).join(" ");
  if (txt.replace(/\s/g, "").length < 700) e("본문 700자 미만");
  NC.SENT(txt).forEach(s => {
    if (NC.BAN.test(s)) e("금지어 " + s.match(NC.BAN)[0] + " 「" + s.slice(0, 22) + "」");
    if (!NC.END.test(s)) e("문장 끝 「" + s.slice(-18) + "」");
  });
  if (!isNew) return;
  if (d.cases.length !== 7 || d.faq.length !== 4) e("새 원고는 cases 7·faq 4");
  if (!d.title.startsWith(d.kw + " 해몽")) e("title 이 '<kw> 해몽' 으로 시작 안 함");
  if (d.title.length > 70) e("title " + d.title.length + "자");
  if (d.desc.length < 90 || d.desc.length > 170) e("desc " + d.desc.length + "자");
  const all = everything(d);
  if (STIFF.test(all)) e("글말 동사 " + all.match(STIFF)[0]);
  if (DECO.test(all.replace(d.title, d.title.replace("—", "")))) e("꾸밈 글자 " + all.replace(d.title, "").match(DECO));
  if (NC.BAN.test([d.title, d.desc, ...d.cases.map(c => c[0]), ...d.faq.map(f => f[0])].join(" "))) e("제목·질문에 금지어 " + [d.title, d.desc, ...d.cases.map(c => c[0]), ...d.faq.map(f => f[0])].join(" ").match(NC.BAN)[0]);
  if (seenK.has(k)) e("이미 있는 키");
  seenK.add(k);
  body(d).forEach(x => NC.SENT(x).forEach(s => { if (s.length < 15) return;
    if (sentOwner.has(s) && sentOwner.get(s) !== k) e("같은 문장이 " + sentOwner.get(s) + " 에도 있음 「" + s.slice(0, 24) + "」");
    sentOwner.set(s, k); }));
}
OLD.forEach(d => check(d, false));
NEW.forEach(d => check(d, true));
console.log("기존 " + OLD.length + "편(보류 " + OLD.filter(d => d.on && d.on > new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)).length + ") · 새 " + NEW.length + "편 · 걸린 것 " + err.length);
if (err.length) { console.log(err.join("\n")); process.exit(1); }
if (!add) process.exit(0);

const src = fs.readFileSync(FILE, "utf8"), at = src.lastIndexOf("\n]");
if (at < 0) throw new Error("content_dream_deep.js 끝의 ] 를 못 찾음");
const day = i => { const t = new Date(start + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + Math.floor(i / perDay)); return t.toISOString().slice(0, 10); };
const out = NEW.map((d, i) => JSON.stringify({ k: d.k, on: day(i), kw: d.kw, title: d.title, desc: d.desc, lead: d.lead, cases: d.cases, mind: d.mind, tips: d.tips, faq: d.faq, rel: d.rel }, null, 2) + ",").join("\n");
fs.writeFileSync(FILE, src.slice(0, at) + "\n" + out + src.slice(at));
console.log("붙임 " + NEW.length + "편, 공개 " + day(0) + " ~ " + day(NEW.length - 1) + " (하루 " + perDay + ")");
