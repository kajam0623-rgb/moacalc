// 2027 신년 책 — 생년월일시 하나로 책에 들어갈 계산값을 전부 만든다(엔진 engine/saju.js 만 쓴다).
// compute({date:"1990-03-15", time:"08:30"|"", g:"m"|"f", region:"서울", name:"홍길동"})
const E = require("../../engine/saju.js");
const S = E.SJ_S, B = E.SJ_B, SH = E.SJ_SH, BH = E.SJ_BH, EL = E.SJ_EL;
const GM = { 비견: "비겁", 겁재: "비겁", 식신: "식상", 상관: "식상", 편재: "재성", 정재: "재성", 편관: "관성", 정관: "관성", 편인: "인성", 정인: "인성" };
const ANIMAL = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];
const ELKO = { 목: "나무", 화: "불", 토: "흙", 금: "쇠", 수: "물" };
const LUCK = { 목: { color: "초록, 청록", dir: "동쪽", num: "3과 8", season: "봄", months: "2·3월" }, 화: { color: "빨강, 자주, 주황", dir: "남쪽", num: "2와 7", season: "여름", months: "5·6월" },
  토: { color: "노랑, 황토, 베이지", dir: "집의 가운데", num: "5와 10", season: "환절기", months: "계절이 바뀌는 달" }, 금: { color: "흰색, 은색", dir: "서쪽", num: "4와 9", season: "가을", months: "8·9월" },
  수: { color: "검정, 남색", dir: "북쪽", num: "1과 6", season: "겨울", months: "11·12월" } };
const MON = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1];
// 2027~2028년 1월 공휴일(대체공휴일 포함) — 좋은 날 고를 때만 쓴다
const HOLI = ["2027-02-06", "2027-02-07", "2027-02-08", "2027-02-09", "2027-03-01", "2027-05-01", "2027-05-03", "2027-05-05", "2027-05-13", "2027-06-06", "2027-07-17", "2027-07-19", "2027-08-15", "2027-08-16", "2027-09-14", "2027-09-15", "2027-09-16", "2027-10-03", "2027-10-04", "2027-10-09", "2027-10-11", "2027-12-25", "2027-12-27", "2028-01-01"];
const kstDate = jd => new Date(Math.round((jd - 2440587.5) * 86400000) + 9 * 3600000);
const ymd = t => t.getUTCFullYear() + "-" + String(t.getUTCMonth() + 1).padStart(2, "0") + "-" + String(t.getUTCDate()).padStart(2, "0");

function compute(inp) {
  const [y, mo, d] = inp.date.split("-").map(Number), male = inp.g !== "f";
  const hasT = !!inp.time, [h, mi] = hasT ? inp.time.split(":").map(Number) : [12, 0];
  const rg = E.sjRegion(inp.region || "서울"), sh = E.krClockShift(y, mo, d, hasT ? h : null, mi), corr = rg.min - sh.min;
  // 사이트 사주 결과(hub birthIn)와 같은 규칙: 서머타임·표준시 차이는 시계를 먼저 되돌려 절기를 보고, 시각 모름이면 해·달 기둥은 낮 12시 기준
  const T = new Date(Date.UTC(y, mo - 1, d, h, mi - (hasT ? sh.min : 0))), Ty = T.getUTCFullYear(), Tmo = T.getUTCMonth() + 1, Td = T.getUTCDate();
  const p = hasT ? E.sjPillars(Ty, Tmo, Td, T.getUTCHours(), T.getUTCMinutes(), rg.min) : E.sjPillars(y, mo, d, null, 0, rg.min);
  if (!hasT) { const q = E.sjPillars(y, mo, d, 12, 0, false); p.y = q.y; p.m = q.m; p.tti = q.tti; }
  const st = E.sjStrength(p), ds = p.d.s, db = p.d.b;
  const tg = s => E.sjTenGod(ds, s), tgb = b => E.sjTenGod(ds, E.SJ_BMAIN[b]);
  const gz = x => ({ han: SH[x.s] + BH[x.b], ko: S[x.s] + B[x.b], s: x.s, b: x.b });
  const cols = [["시", p.h], ["일", p.d], ["월", p.m], ["연", p.y]].filter(c => c[1]);
  const cnt = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 }; cols.forEach(([, x]) => { cnt[EL[E.SJ_ES[x.s]]]++; cnt[EL[E.SJ_EB[x.b]]]++; });
  const grp = { 비겁: 0, 식상: 0, 재성: 0, 관성: 0, 인성: 0 }; cols.forEach(([k, x]) => { if (k !== "일") grp[GM[tg(x.s)]]++; grp[GM[tgb(x.b)]]++; });
  const hidden = []; cols.forEach(([k, x]) => (E.SJ_JJG[x.b] || []).forEach(z => hidden.push({ col: k, ko: S[z[0]], tg: tg(z[0]), grp: GM[tg(z[0])] })));
  const loveG = male ? "재성" : "관성", loveTg = male ? ["정재", "편재"] : ["정관", "편관"];
  const gong = E.sjGongmang(ds, db).empty, yong = EL[st.yong], yong2 = EL[st.yong2];
  const roots = cols.map(([k, x]) => [k, x.b]);
  const rel = (a, b) => Math.abs(a - b) === 6 ? "충" : E.sjYukhap(a) === b ? "육합" : (a % 4 === b % 4 && a !== b) ? "반합" : "";
  const relList = b => roots.map(([k, rb]) => { const r = rel(rb, b); return r ? { col: k, with: B[rb], animal: ANIMAL[rb], r } : null; }).filter(Boolean);
  const stemHapDay = s => (s + 5) % 10 === ds;
  // 대운
  const jd0 = E.sjJdKST(Ty, Tmo, Td, hasT ? T.getUTCHours() : 12, hasT ? T.getUTCMinutes() : 0), da = E.sjDaeunStart(p, male, jd0), du = [];
  for (let i = 1; i <= 8; i++) { const k = ((da.m60 + (da.fwd ? i : -i)) % 60 + 60) % 60; du.push({ s: k % 10, b: k % 12, tg: tg(k % 10), from: E.sjDaeunDate(da.start, (i - 1) * 120, 0, 0) }); }
  const sc = E.sjDuScores(du, ds, db, st.yong, st.yong2, male);
  const daeun = du.map((x, i) => ({ ...gz(x), tg: x.tg, tgB: tgb(x.b), from: ymd(new Date(x.from)), fromY: new Date(x.from).getUTCFullYear(), age: new Date(x.from).getUTCFullYear() - y,
    all: sc.all[i], money: sc.money[i], love: sc.love[i], health: sc.health[i], work: sc.work[i] }));
  const ipchun27 = kstDate(E.sjIpchun(2027)).getTime(), ipchun28 = kstDate(E.sjIpchun(2028)).getTime();
  const curI = daeun.findIndex((x, i) => Date.parse(x.from) <= ipchun27 && (!daeun[i + 1] || Date.parse(daeun[i + 1].from) > ipchun27));
  const chI = daeun.findIndex(x => Date.parse(x.from) > ipchun27 && Date.parse(x.from) < ipchun28);
  // 2027 세운
  const Y = E.sjPillars(2027, 6, 1, 12, 0, 0).y;
  const y2027 = { ...gz(Y), tgS: tg(Y.s), tgB: tgb(Y.b), elS: EL[E.SJ_ES[Y.s]], elB: EL[E.SJ_EB[Y.b]], rel: relList(Y.b), stemHap: stemHapDay(Y.s), ipchun: E.sjKst(E.sjIpchun(2027)), seollal: "2027-02-07" };
  // 열두 달
  const months = [];
  for (let i = 0; i < 12; i++) {
    const jd = E.sjTermJd(i >= 11 ? 2028 : 2027, (315 + 30 * i) % 360), t = kstDate(jd), t3 = new Date(t.getTime() + 3 * 86400000);
    const m = E.sjPillars(t3.getUTCFullYear(), t3.getUTCMonth() + 1, t3.getUTCDate(), 12, 0, 0).m;
    const tS = tg(m.s), tB = tgb(m.b), eS = EL[E.SJ_ES[m.s]], eB = EL[E.SJ_EB[m.b]], R = relList(m.b), hap = R.filter(r => r.r !== "충").length + (stemHapDay(m.s) ? 1 : 0);
    const ilCh = R.some(r => r.col === "일" && r.r === "충"), otherCh = R.filter(r => r.col !== "일" && r.r === "충").length, gm = gong.includes(m.b);
    const ilHap = R.some(r => r.col === "일" && r.r !== "충") || stemHapDay(m.s);
    const score = 2 * (eS === yong) + 2 * (eB === yong) + (eS === yong2) + (eB === yong2) + hap - 2 * ilCh - otherCh - gm - (tS === "겁재"), rest = ilCh || score <= -1; // 쉬어 갈 달은 큰돈·계약을 권하지 않는다(3쪽 요약과 같은 말)
    const n = set => [tS, tB].filter(x => set.includes(x)).length, lv = c => c >= 2 ? "◎" : c === 1 ? "○" : "△";
    const mk = {
      계약: ilCh ? "미룸" : rest ? "△" : lv(n(["정인", "편인", "정재", "편재", "정관"])),
      이사: ilCh ? "미룸" : ilHap ? "◎" : otherCh ? "△" : "○",
      공부: lv(n(["정인", "편인", "정관"])),
      만남: ilCh ? "미룸" : lv(n(loveTg) + (ilHap ? 1 : 0)),
      지출: (rest || tS === "겁재" || tB === "겁재" || gm) ? "미룸" : lv(n(["정재", "편재"])),
      검진: (ilCh || otherCh) ? "△" : lv((eS === yong) + (eB === yong) + (eS === yong2 || eB === yong2 ? 1 : 0)),
    };
    months.push({ mon: MON[i], termName: null, start: E.sjKst(jd), startMd: (t.getUTCMonth() + 1) + "/" + t.getUTCDate(), startHm: String(t.getUTCHours()).padStart(2, "0") + ":" + String(t.getUTCMinutes()).padStart(2, "0"), startY: t.getUTCFullYear(),
      ...gz(m), tgS: tS, tgB: tB, elS: eS, elB: eB, rel: R, stemHapDay: stemHapDay(m.s), gong: gm, ilCh, score, mk, _end: null, _jd: jd });
  }
  const TERMS = ["입춘", "경칩", "청명", "입하", "망종", "소서", "입추", "백로", "한로", "입동", "대설", "소한"];
  months.forEach((m, i) => { m.termName = TERMS[i]; delete m._end; });
  // 좋은 날 — 점수는 오늘의 운세(tfScore)와 같고, 한 달 세 날의 쓰임이 되도록 겹치지 않게 고른다. 한 해에 많이 나온 쓰임은 조금씩 뒤로 미룬다.
  // 2월만은 사이트 무료 결과(hub.html gdCard)가 "PDF와 같은 날"로 먼저 보여 준 sjGoodDays 날짜를 그대로 쓴다
  const seen = {}, day = t => new Date(t).toISOString().slice(0, 10), OFF = new Set(HOLI);
  const USE = { "문서·공부·부탁": "문서·부탁", "사람·발표·만남": "사람·만남", "일·평가": "일·역할", "발표·표현": "솜씨·표현" };
  months.forEach((m, i) => {
    if (!i) { m.goodDays = E.sjGoodDays(ds, db, st.yong, gong, 2027)[0].map(x => ({ ...x, use: USE[x.use] || x.use })); m.goodDays.forEach(x => { seen[x.use] = (seen[x.use] || 0) + 1; }); delete m._jd; return; }
    const a = Date.parse(day(kstDate(m._jd).getTime())) + 864e5, z = Date.parse(day(kstDate(E.sjTermJd(i >= 10 ? 2028 : 2027, (345 + 30 * i) % 360)).getTime())), c = [];
    for (let t = a; t < z; t += 864e5) {
      const dd = new Date(t), w = dd.getUTCDay(), td = E.sjPillars(dd.getUTCFullYear(), dd.getUTCMonth() + 1, dd.getUTCDate(), null, 0, false);
      if (Math.abs(db - td.d.b) === 6 || gong.includes(td.d.b)) continue;
      const r = E.tfScore(ds, db, st.yong, td), t10 = tg(td.d.s), use = r.art === "육합" ? "관계·약속" : r.art === "삼합" ? "사람·만남" : { 인성: "문서·부탁", 재성: "돈·정산", 관성: "일·역할", 식상: "솜씨·표현", 비겁: "함께하는 일" }[GM[t10]];
      if (r.score < 75 || (use === "돈·정산" && m.mk.지출 === "미룸") || (/문서|정산|역할/.test(use) && (w % 6 === 0 || OFF.has(day(t))))) continue; // 관공서·은행 쉬는 날에는 서류·돈·일을 두지 않는다
      c.push({ t, md: (dd.getUTCMonth() + 1) + "/" + dd.getUTCDate(), w: "일월화수목금토"[w], ko: S[td.d.s] + B[td.d.b], tg: t10, sc: r.score, use });
    }
    const got = [];
    while (got.length < 3) {
      const v = x => x.sc - 2 * (seen[x.use] || 0), free = c.filter(x => !got.some(g => g.use === x.use || Math.abs(g.t - x.t) < 3 * 864e5)), rest = free.length ? free : c.filter(x => !got.includes(x));
      if (!rest.length) break;
      const b = rest.sort((x, y) => v(y) - v(x) || x.t - y.t)[0]; got.push(b); seen[b.use] = (seen[b.use] || 0) + 1;
    }
    m.goodDays = got.sort((x, y) => x.t - y.t).map(({ t, ...x }) => x); delete m._jd;
  });
  const byScore = months.slice().sort((a, b) => b.score - a.score || MON.indexOf(a.mon) - MON.indexOf(b.mon));
  const pick = {
    best: byScore.filter(m => m.score >= 2 && !m.ilCh).slice(0, 3).map(m => m.mon),
    rest: months.filter(m => m.ilCh || m.score <= -1).map(m => m.mon),
    love: months.filter(m => m.mk.만남 === "◎").map(m => m.mon),
    spendHold: months.filter(m => m.mk.지출 === "미룸").map(m => m.mon),
    busy: months.filter(m => [m.tgS, m.tgB].some(t => t === "편관" || t === "정관")).map(m => m.mon),
  };
  const pct = { 비겁: E.sjPct(0, grp.비겁, hasT), 식상: E.sjPct(1, grp.식상, hasT), 재성: E.sjPct(2, grp.재성, hasT), 관성: E.sjPct(3, grp.관성, hasT), 인성: E.sjPct(4, grp.인성, hasT) };
  return {
    input: { ...inp, male, hasTime: hasT, corrMin: corr, age2027: 2027 - y },
    pillars: cols.map(([k, x]) => ({ k, ...gz(x), elS: EL[E.SJ_ES[x.s]], elB: EL[E.SJ_EB[x.b]], tgS: k === "일" ? "나" : tg(x.s), tgB: tgb(x.b), hidden: (E.SJ_JJG[x.b] || []).map(z => S[z[0]] + "(" + tg(z[0]) + ")") })),
    ilju: { ko: S[ds] + B[db], han: SH[ds] + BH[db], stemEl: EL[E.SJ_ES[ds]], branchAnimal: ANIMAL[db] },
    natalChung: cols.flatMap(([a, x], i) => cols.slice(i + 1).filter(([, y]) => (x.b - y.b + 12) % 12 === 6).map(([b, y]) => ({ a, aAnimal: ANIMAL[x.b], b, bAnimal: ANIMAL[y.b] }))),
    ohaeng: cnt, groups: grp, pct, hiddenLove: hidden.filter(x => x.grp === loveG && cols.find(c => c[0] === x.col)),
    strength: { ratio: Math.round(st.ratio * 1000) / 10, strong: st.strong, yong, yong2, yongKo: ELKO[yong], yong2Ko: ELKO[yong2] },
    gyeok: E.SJ_GYEOK[tgb(p.m.b)], sinsal: E.sjSinsal(p), gong: gong.map(b => ({ ko: B[b], animal: ANIMAL[b] })),
    loveStar: loveG, daeun, daeunNow: curI, daeunYearNo2027: 2027 - daeun[curI].fromY + 1,
    daeunTop: Object.fromEntries(["all", "money", "love", "health", "work"].map(k => { const mx = Math.max(...daeun.map(x => x[k])); return [k, { max: mx, at: daeun.filter(x => x[k] === mx).map(x => x.ko) }]; })), daeunChange: chI >= 0 ? { i: chI, date: daeun[chI].from } : null,
    y2027, months, pick, lucky: LUCK[yong],
    y2026: (() => { const Z = E.sjPillars(2026, 6, 1, 12, 0, 0).y; return { ...gz(Z), tgS: tg(Z.s), tgB: tgb(Z.b), rel: relList(Z.b) }; })(),
    y2028: (() => { const Z = E.sjPillars(2028, 6, 1, 12, 0, 0).y; return { ...gz(Z), tgS: tg(Z.s), tgB: tgb(Z.b), gong: gong.includes(Z.b) }; })(),
  };
}
module.exports = { compute, ELKO, ANIMAL };
if (require.main === module) { const [date, time = "", g = "m", region = "서울"] = process.argv.slice(2); console.log(JSON.stringify(compute({ date, time, g, region, name: "시험" }), null, 1)); }
