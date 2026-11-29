// 달 점수·일마다 좋은 달 표시를 규칙으로 계산(견본과 실제 책이 같은 규칙을 쓰게). node tools/pdf2027/marks.js
const E = require("../../engine/saju.js"), J = require("./sample.json");
const EL = E.SJ_EL, ES = E.SJ_ES, EB = E.SJ_EB, B = E.SJ_B;
const p = E.sjPillars(1990, 3, 15, 8, 30, -32), yong = J.strength.yong, yong2 = J.strength.yong2;
const roots = [["시", p.h.b], ["일", p.d.b], ["월", p.m.b], ["연", p.y.b]], gong = E.sjGongmang(p.d.s, p.d.b).empty;
const rel = (a, b) => Math.abs(a - b) === 6 ? "충" : E.sjYukhap(a) === b ? "합" : (a % 4 === b % 4 && a !== b) ? "합" : "";
const rows = [];
for (let i = 0; i < 12; i++) {
  const deg = (315 + 30 * i) % 360, jd = E.sjTermJd(i === 11 ? 2028 : 2027, deg), t = new Date(Math.round((jd - 2440587.5) * 86400000) + 9 * 3600000 + 3 * 86400000);
  const m = E.sjPillars(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), 12, 0, 0).m;
  const tS = E.sjTenGod(p.d.s, m.s), tB = E.sjTenGod(p.d.s, E.SJ_BMAIN[m.b]), eS = EL[ES[m.s]], eB = EL[EB[m.b]];
  const R = roots.map(([k, b]) => [k, rel(b, m.b)]), hap = R.filter(r => r[1] === "합").length + (E.sjTenGod(p.d.s, m.s) && ((m.s + 5) % 10 === p.d.s) ? 1 : 0);
  const ilCh = R.some(r => r[0] === "일" && r[1] === "충"), otherCh = R.filter(r => r[0] !== "일" && r[1] === "충").length, gm = gong.includes(m.b);
  const ilHap = R.some(r => r[0] === "일" && r[1] === "합") || (m.s + 5) % 10 === p.d.s;
  const score = 2 * (eS === yong) + 2 * (eB === yong) + (eS === yong2) + (eB === yong2) + hap - 2 * ilCh - otherCh - gm - (tS === "겁재");
  const n = (set) => [tS, tB].filter(x => set.includes(x)).length, lv = c => c >= 2 ? "◎" : c === 1 ? "○" : "△";
  const mk = {
    계약: ilCh ? "미룸" : lv(n(["정인", "편인", "정재", "편재", "정관"])),
    이사: ilCh ? "미룸" : ilHap ? "◎" : otherCh ? "△" : "○",
    공부: lv(n(["정인", "편인", "정관"])),
    만남: ilCh ? "미룸" : lv(n(["정재", "편재"]) + (ilHap ? 1 : 0)),
    지출: (tS === "겁재" || tB === "겁재" || gm) ? "미룸" : lv(n(["정재", "편재"])),
    검진: (ilCh || otherCh) ? "△" : lv((eS === yong) + (eB === yong) + (eS === yong2 || eB === yong2 ? 1 : 0)),
  };
  rows.push({ mon: [2,3,4,5,6,7,8,9,10,11,12,1][i], gz: E.SJ_SH[m.s] + E.SJ_BH[m.b], tS, tB, score, ilCh, gm, mk });
}
rows.forEach(r => console.log(r.mon + "월", r.gz, r.tS, r.tB, "점수", r.score, JSON.stringify(r.mk)));
console.log("대운", JSON.stringify(J.daeun.list.map(d => [d.gz, d.all, d.love])));
if (process.argv[2] === "--html") {
  const C = { "◎": "mk2", "○": "mk1", "△": "mk0", "미룸": "mkx" }, L = [["계약", "계약 · 문서"], ["이사", "이사 · 이동"], ["공부", "시험 · 공부"], ["만남", "만남 · 고백"], ["지출", "큰 지출"], ["검진", "건강검진"]];
  const html = L.map(([k, t]) => `   <tr><td>${t}</td>${rows.map(r => `<td class="${C[r.mk[k]]}">${r.mk[k]}</td>`).join("")}</tr>`).join("\n");
  const fs = require("fs"), f = __dirname + "/sample.html"; let s = fs.readFileSync(f, "utf8");
  const a = s.indexOf('<table class="mark">'), b = s.indexOf("<tbody>", a) + 7, c = s.indexOf("  </tbody>", b);
  s = s.slice(0, b) + "\n" + html + "\n" + s.slice(c); fs.writeFileSync(f, s); console.log("표 넣음");
}
