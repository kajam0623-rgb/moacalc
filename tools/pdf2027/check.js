// 풀이 JSON 검사 — 칸·개수·글자 수·금지어·계산값과 어긋남. check(prose, data) → [문제…]
const LIM = { "cover.sub": 80, "summary.quote": 95, "summary.keys.b": 30, "summary.keys.p": 115, "summary.todo": 45, "summary.save": 45,
  "who.title": 22, "who.lead": 100, "who.secs.h": 26, "who.secs.p": 270, "who.box": 170, "me.lead": 90, "me.scenes.h": 22, "me.scenes.p": 135, "me.scenes.do": 75, "act.last": 175, "act.hold.b": 26, "act.hold.p": 75, "act.quarters": 75, "eight.read.b": 20, "eight.read.p": 125, "eight.need": 80, "eight.gong": 90,
  "year.lead": 100, "year.stemTitle": 14, "year.stem": 175, "year.branchTitle": 14, "year.branch": 150, "year.rels": 85, "year.good": 75, "year.care": 75, "year.one": 40,
  "daeun.lead": 170, "daeun.a": 135, "daeun.b": 235, "daeun.note": 135, "daeun.boxH": 32, "daeun.box": 240,
  "money.title": 24, "money.lead": 140, "money.ins.b": 24, "money.ins.p": 175, "money.months": 38, "money.cases": 160, "money.habit": 140,
  "work.title": 26, "work.lead": 125, "work.flow.m": 10, "work.flow.p": 140, "work.cases": 140, "work.fit": 135,
  "love.title": 28, "love.lead": 200, "love.months": 38, "love.style": 160, "love.cases": 160,
  "late.title": 26, "late.lead": 150, "late.child": 170, "late.later": 170, "late.tip": 130,
  "people.intro": 145, "people.soft": 175, "people.careful": 175, "body.secs.h": 16, "body.secs.p": 155, "body.cal.m": 8, "body.cal.p": 30,
  "months.head": 22, "months.body": 155, "plan.prepH": 24, "plan.prep": 34, "plan.fields": 22, "plan.seasons": 14, "plan.qs": 46, "close.fit": 45, "close.y2028": 270 };
const COUNT = { "summary.keys": [3, 3], "who.secs": [3, 4], "me.scenes": [4, 4], "act.hold": [3, 3], "act.quarters": [4, 4], "eight.read": [2, 3], "year.stem": [1, 2], "year.branch": [1, 2], "money.ins": [2, 2], "money.cases": [3, 3], "work.flow": [4, 5], "work.cases": [3, 3],
  "love.style": [2, 2], "love.cases": [3, 3], "late.child": [2, 2], "late.later": [2, 2], "body.secs": [2, 2], "body.cal": [4, 5], "plan.prep": [3, 3], "plan.fields": [6, 6], "plan.seasons": [4, 4], "plan.qs": [3, 3] };
const BAN = [[/—|–/, "줄표"], [/!/, "느낌표"], [/\p{Extended_Pictographic}/u, "이모지"], [/(?<![계예절요규공서조협의])약(하|한|해|함)|얇|여린|여려|(?<!딪)힘이 없|모자라|모자란|신강/, "약함 판정"], [/가늠|살펴|따져|짚어/, "글말 동사"],
  [/불길|흉하|흉한|재앙|위험|조심/, "겁주는 말"], [/투자|로또|복권|주식|코인/, "투자·복권"], [/제가 (많이|늘|직접)|손님들/, "가짜 경험담"], [/<(?!\/?b>)[^>]*>/, "허용 안 된 태그"], [/[가-힣]다\.(\s|$)/, null]];
const strip = s => String(s).replace(/<\/?b>/g, "");
function walk(o, pre, f) { if (Array.isArray(o)) o.forEach(x => walk(x, pre, f)); else if (o && typeof o === "object") Object.entries(o).forEach(([k, v]) => walk(v, /^\d+$/.test(k) ? pre : pre ? pre + "." + k : k, f)); else f(pre, String(o)); }
function check(P, D) {
  const err = [], e = m => err.push(m), get = k => k.split(".").reduce((o, x) => o && o[x], P);
  if (!P || typeof P !== "object") return ["JSON 아님"];
  const skip = k => k.startsWith("late.") && !D.input.hasTime;
  for (const [k, [a, b]] of Object.entries(COUNT)) { if (skip(k)) continue; const v = get(k); if (!Array.isArray(v) || v.length < a || v.length > b) e(`${k} 개수 ${Array.isArray(v) ? v.length : "없음"} (허용 ${a}~${b})`); }
  for (const k of Object.keys(LIM)) { if (skip(k)) continue; const top = k.split(".").slice(0, 2).join("."); if (get(k.split(".")[0]) === undefined) e(`${k.split(".")[0]} 칸 없음`); }
  walk(P, "", (k, v) => {
    const t = strip(v), lim = LIM[k];
    if (lim && t.length > lim) e(`${k} ${t.length}자 (한도 ${lim}) 「${t.slice(0, 18)}」`);
    if (!t.trim()) e(`${k} 빈 칸`);
    BAN.forEach(([r, n]) => { if (n && r.test(v)) e(`${k} ${n} 「${(v.match(r) || [""])[0]}」`); });
    { const m = t.match(/[가-힣](?<!니)다\.(\s|$)/); if (m) e(`${k} 반말 끝맺음 「${t.slice(Math.max(0, m.index - 8), m.index + 3)}」`); }
  });
  // 계산값과 맞추기
  const ms = D.months.map(m => String(m.mon));
  ms.forEach(m => { if (!P.months || !P.months[m] || !P.months[m].head || !P.months[m].body) e(`months.${m} 없음`); });
  const loveTg = D.input.male ? ["정재", "편재"] : ["정관", "편관"];
  D.months.filter(m => [m.tgS, m.tgB].some(t => t === "정재" || t === "편재") || m.mk.지출 === "미룸").forEach(m => { if (!P.money || !P.money.months || !P.money.months[m.mon]) e(`money.months.${m.mon} 없음`); });
  D.months.filter(m => [m.tgS, m.tgB].some(t => loveTg.includes(t)) || m.rel.some(r => r.col === "일") || m.stemHapDay).forEach(m => { if (!P.love || !P.love.months || !P.love.months[m.mon]) e(`love.months.${m.mon} 없음`); });
  if (!P.year || !Array.isArray(P.year.rels) || P.year.rels.length !== D.y2027.rel.length) e(`year.rels 개수 ${P.year && P.year.rels ? P.year.rels.length : 0} (계산된 2027 합·충 ${D.y2027.rel.length}개와 같아야 함)`);
  const all = JSON.stringify(P);
  if (!D.input.hasTime && /여덟 (글자|칸)/.test(all)) e("시각 모름인데 '여덟 글자'라고 씀");
  D.months.forEach(m => { if (m.rel.some(r => r.r === "충") && P.months && P.months[m.mon] && !/부딪|충/.test(strip(P.months[m.mon].body + P.months[m.mon].head))) e(`months.${m.mon} 충이 걸린 달인데 본문에 충(부딪힘)이 없음`); });
  const sq = strip((P.summary && P.summary.quote) || "");
  [...D.pick.best, ...D.pick.rest].forEach(n => { if (!new RegExp("(^|[^0-9])" + n + "(월|·)").test(sq)) e(`summary.quote 에 ${n}월이 없음(힘·쉼 달은 모두 담기)`); });
  if (D.input.sj && /\d시|\d{1,2}:\d\d에 태어/.test(JSON.stringify(P).replace(/\d+시간/g, ""))) e("시진만 고른 손님인데 몇 시라고 씀");
  { const mx = Math.max(...D.months.map(m => m.score)); D.months.forEach(m => { const t = P.months && P.months[m.mon] ? strip(P.months[m.mon].head) : ""; if (m.score < mx && /힘이? 가장|가장 힘/.test(t)) e(`months.${m.mon} 점수가 가장 높은 달이 아닌데 '가장 힘' 이라고 씀`); }); }
  [["work.cases", 0, D.input.age2027 >= 60 ? /./ : /옮|이직|면접|새 자리|제안/], ["work.cases", 2, /시작|새 일|창업|내놓|열/]].forEach(([k, i, r]) => { const t = strip((get(k) || [])[i] || ""); if (!r.test(t)) e(`${k} ${i + 1}번째가 제목(${i ? "새로 시작한다면" : "옮길까 고민 중이라면"})과 맞지 않음`); });
  { const i = D.daeunChange ? D.daeunChange.i - 1 : D.daeunNow; [["a", i], ["b", i + 1]].forEach(([k, n]) => { const w = D.daeun[n].ko; if (P.daeun && !strip(P.daeun[k]).includes(w)) e(`daeun.${k} 는 ${w} 대운 이야기여야 하는데 '${w}'가 없음`); }); }
  if (D.input.age2027 >= 60 && /이직|승진|윗사람/.test(all)) e("예순이 넘은 손님인데 이직·승진·윗사람 이야기가 있음");
  (D.natalChung || []).length && !D.natalChung.some(x => [P.who, P.late, P.people].some(t => { const s = JSON.stringify(t || ""); return s.split(/[.]\s?/).some(l => l.includes(x.aAnimal) && l.includes(x.bAnimal) && /부딪/.test(l)); })) && e("타고난 글자끼리 부딪히는 짝(natalChung)을 글에 쓰지 않음: " + D.natalChung.map(x => x.aAnimal + "-" + x.bAnimal).join(", "));
  [["배움", /배(움|우(?!자)|워|운)/g], ["솜씨", /솜씨/g], ["매듭", /매듭/g], ["밑천", /밑천/g]].forEach(([w, r]) => { const n = (all.match(r) || []).length; if (n > 15) e(`"${w}"이 ${n}번 나옴(책 전체 15번까지)`); });
  // 철마다 할 일의 날짜는 그 철의 좋은 날에 있는 것만
  ((P.act && P.act.quarters) || []).forEach((t, i) => { const ok = D.months.slice(i * 3, i * 3 + 3).flatMap(m => m.goodDays.map(g => g.md)), ds = [...strip(t).matchAll(/(\d+)월 (\d+)일/g)].map(x => x[1] + "/" + x[2]); if (!ds.length) e(`act.quarters ${i + 1}번째에 날짜가 없음`); ds.filter(d => !ok.includes(d)).forEach(d => e(`act.quarters ${i + 1}번째 ${d} 는 그 철의 좋은 날이 아님(${ok.join(", ")})`)); });
  // 미룸 달을 좋다고 권하지 않기: months.N 본문에 계약·이사 권유가 있는데 표가 미룸이면
  D.months.forEach(m => { const t = P.months && P.months[m.mon] ? strip(P.months[m.mon].head + P.months[m.mon].body) : "";
    if (m.mk.계약 === "미룸" && /계약하기 좋|계약에 좋|계약서를 쓰기 좋/.test(t)) e(`months.${m.mon} 표는 계약 미룸인데 계약을 권함`);
    if (m.mk.지출 === "미룸" && /큰 (지출|결제)(에|하기) 좋/.test(t)) e(`months.${m.mon} 표는 큰 지출 미룸인데 지출을 권함`); });
  return err;
}
module.exports = { check, LIM };
if (require.main === module) { const [pf, inp] = process.argv.slice(2); const P = require(require("path").resolve(pf)); const D = require("./lib.js").compute(JSON.parse(inp || '{"date":"1990-03-15","time":"08:30","g":"m","region":"서울","name":"홍길동"}')); const r = check(P, D); console.log("걸린 것 " + r.length); r.forEach(x => console.log(" - " + x)); }
