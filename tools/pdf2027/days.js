// 달마다 고르면 좋은 날 3일 — 사이트 '오늘의 운세'와 같은 점수(tfScore). 일지와 충인 날 제외. node tools/pdf2027/days.js
const E = require("../../engine/saju.js");
const me = E.sjPillars(1990, 3, 15, 8, 30, -32), st = E.sjStrength(me), gong = E.sjGongmang(me.d.s, me.d.b).empty, W = "일월화수목금토";
const ends = [];
for (let i = 0; i <= 12; i++) { const jd = E.sjTermJd(i === 11 || i === 12 ? 2028 : 2027, (315 + 30 * i) % 360); const t = new Date(Math.round((jd - 2440587.5) * 86400000) + 9 * 3600000); ends.push(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate())); }
const out = [];
for (let i = 0; i < 12; i++) {
  const days = [];
  for (let t = ends[i] + 86400000; t < ends[i + 1]; t += 86400000) {   // 절입 다음 날부터 다음 절입 전날까지
    const d = new Date(t), today = E.sjPillars(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), null, 0, false), r = E.tfScore(me.d.s, me.d.b, st.yong, today);
    if (Math.abs(me.d.b - today.d.b) === 6 || gong.includes(today.d.b)) continue;   // 일지 충·공망 날 제외
    days.push({ md: (d.getUTCMonth() + 1) + "/" + d.getUTCDate(), w: W[d.getUTCDay()], gz: E.SJ_S[today.d.s] + E.SJ_B[today.d.b], tg: E.sjTenGod(me.d.s, today.d.s), sc: r.score, art: r.art, yh: r.yongHit });
  }
  days.sort((a, b) => b.sc - a.sc || 0);
  out.push(days.slice(0, 3));
}
console.log(JSON.stringify(out));
