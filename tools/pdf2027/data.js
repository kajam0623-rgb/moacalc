// 2027 신년 PDF 견본 값 — 엔진(engine/saju.js)으로만 뽑는다. node tools/pdf2027/data.js 1990-03-15 8 30 m 서울
const E = require("../../engine/saju.js");
const [date = "1990-03-15", H = "8", MI = "30", G = "m", REG = "서울"] = process.argv.slice(2);
const [y, mo, d] = date.split("-").map(Number), h = +H, mi = +MI, male = G === "m";
const rg = E.sjRegion(REG), sh = E.krClockShift(y, mo, d, h, mi), corr = rg.min - sh.min;
const p = E.sjPillars(y, mo, d, h, mi, corr), st = E.sjStrength(p);
const S = E.SJ_S, B = E.SJ_B, SH = E.SJ_SH, BH = E.SJ_BH, EL = E.SJ_EL;
const gz = x => SH[x.s] + BH[x.b] + "(" + S[x.s] + B[x.b] + ")";
const tg = s => E.sjTenGod(p.d.s, s), tgb = b => E.sjTenGod(p.d.s, E.SJ_BMAIN[b]);
const cols = [["시", p.h], ["일", p.d], ["월", p.m], ["연", p.y]];
const cnt = [0, 0, 0, 0, 0]; cols.forEach(([, x]) => { cnt[E.SJ_ES[x.s]]++; cnt[E.SJ_EB[x.b]]++; });
const grp = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 }, GM = { 비견: "비겁", 겁재: "비겁", 식신: "식상", 상관: "식상", 편재: "재성", 정재: "재성", 편관: "관성", 정관: "관성", 편인: "인성", 정인: "인성" };
cols.forEach(([k, x]) => { if (k !== "일") grp[GM[tg(x.s)]]++; grp[GM[tgb(x.b)]]++; });
const jd0 = E.sjJdKST(y, mo, d, h, mi), da = E.sjDaeunStart(p, male, jd0);
const du = []; for (let i = 1; i <= 8; i++) { const k = ((da.m60 + (da.fwd ? i : -i)) % 60 + 60) % 60; du.push({ s: k % 10, b: k % 12, tg: tg(k % 10), age: da.years + (i - 1) * 10, from: new Date(E.sjDaeunDate(da.start, (i - 1) * 120, 0, 0)).toISOString().slice(0, 10) }); }
const sc = E.sjDuScores(du, p.d.s, p.d.b, st.yong, st.yong2, male);
const rel = (a, b) => Math.abs(a - b) === 6 ? "충" : E.sjYukhap(a) === b ? "육합" : (a % 4 === b % 4 && a !== b) ? "삼합(반합)" : "";
const relAll = b => cols.map(([k, x]) => { const r = rel(x.b, b); return r ? k + "지 " + B[x.b] + "와 " + r : ""; }).filter(Boolean);
const Y = E.sjPillars(2027, 6, 1, 12, 0, 0).y;
const months = []; for (let i = 0; i < 12; i++) { const deg = (315 + 30 * i) % 360, yr = i === 11 ? 2028 : 2027, jd = E.sjTermJd(yr, deg), mp = E.sjPillars(...(() => { const t = new Date(Math.round((jd - 2440587.5) * 86400000) + 9 * 3600000 + 3 * 86400000); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), 12, 0, 0]; })()).m;
  months.push({ term: E.sjKst(jd), gz: gz(mp), tgS: tg(mp.s), tgB: tgb(mp.b), elS: EL[E.SJ_ES[mp.s]], elB: EL[E.SJ_EB[mp.b]], rel: relAll(mp.b) }); }
const out = { input: { date, h, mi, male, region: REG, corrMin: corr },
  pillars: cols.map(([k, x]) => ({ k, gz: x ? gz(x) : null, tgS: x && k !== "일" ? tg(x.s) : (k === "일" ? "나" : null), tgB: x ? tgb(x.b) : null, un: x ? E.sjUnseong(p.d.s, x.b) : null, jjg: x ? (E.SJ_JJG[x.b] || []).map(z => S[z[0]] + "(" + tg(z[0]) + ")").join(" ") : null })),
  ohaeng: Object.fromEntries(EL.map((e, i) => [e, cnt[i]])), groups: grp,
  strength: { ratio: Math.round(st.ratio * 1000) / 10, strong: st.strong, yong: EL[st.yong], yong2: EL[st.yong2] },
  gyeok: E.SJ_GYEOK[tgb(p.m.b)], sinsal: E.sjSinsal(p), gong: E.sjGongmang(p.d.s, p.d.b).empty.map(b => B[b]),
  daeun: { fwd: da.fwd, start: new Date(da.start).toISOString().slice(0, 10), years: da.years, months: da.months, list: du.map((x, i) => ({ gz: gz(x), tg: x.tg, tgB: tgb(x.b), from: x.from, all: sc.all[i], money: sc.money[i], love: sc.love[i], health: sc.health[i], work: sc.work[i] })) },
  y2027: { gz: gz(Y), tgS: tg(Y.s), tgB: tgb(Y.b), rel: relAll(Y.b), ipchun: E.sjKst(E.sjIpchun(2027)) }, months };
console.log(JSON.stringify(out, null, 1));
