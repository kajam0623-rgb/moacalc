// 2027 신년 책 HTML — 계산값(lib.js compute) + 풀이 글(prose JSON)을 17쪽 이상으로 짠다(넘치면 이어지는 쪽으로 나눔). 글은 escape 하되 <b>…</b> 만 살린다.
const fs = require("fs"), path = require("path"), WEB = require("./web.js");
const CSS = fs.readFileSync(path.join(__dirname, "sample.html"), "utf8").match(/<style>([\s\S]*?)<\/style>/)[1] + `
/* 2026-12-19 손님 책: 휴대폰·어르신용으로 글자를 키움(견본 sample.html 위에 덮어씀) */
body { font-size: 12.5pt; line-height: 1.7; }
.run, .foot { font-size: 9pt; } .sec { font-size: 10pt; } .lead { font-size: 13.5pt; } h3 { font-size: 14.5pt; } h4 { font-size: 13pt; }
.small { font-size: 11pt; } .tag { font-size: 10pt; } th, td { font-size: 12pt; } thead th { font-size: 11pt; }
.saju td, .saju th { font-size: 11pt; } .mon td { font-size: 12pt; } .mon td:first-child { width: 25mm; } .mon .m { font-size: 17pt; } .mon .gz { font-size: 14pt; }
.mark td, .mark th { font-size: 11.5pt; padding: 2.6mm .3mm; } .mark td:first-child, .mark th:first-child { width: 27mm; } .mk0 { color: #8a90a0; } .bigq { font-size: 19pt; }
.cover .top { font-size: 11pt; } .cover .sub { font-size: 14pt; } .cover .who2 { font-size: 12.5pt; } .cover .who2 b { font-size: 18pt; }
.nb { white-space: nowrap; } tr, .panel, .box { break-inside: avoid; }
`;
const PAGINATE = String.raw`<script>/* 넘치는 쪽을 이어지는 쪽으로 나누고 쪽 번호·차례를 다시 매긴다 */
document.fonts.ready.then(() => {
  const bot = e => e.getBoundingClientRect().bottom, kids = p => [...p.children].filter(e => !e.matches(".run,.foot,.deco"));
  const q = [...document.querySelectorAll(".page")].filter(p => p.querySelector(".foot"));
  // 조금만 넘치는 쪽은 12%까지 줄여 한 쪽에 담는다(본문 11pt 아래로는 안 줄임). 그래도 넘치면 나눈다
  q.forEach(p => { const lim = p.querySelector(".foot").getBoundingClientRect().top - 4, over = () => kids(p).some(e => bot(e) > lim);
    for (const z of [.97, .94, .91, .88, ""]) { if (!over()) break; kids(p).forEach(e => { e.style.zoom = z; }); } });
  for (let g = 0; q.length && g < 300; g++) {
    const p = q.shift(), foot = p.querySelector(".foot"), lim = foot.getBoundingClientRect().top - 4, ks = kids(p);
    const i = ks.findIndex(e => bot(e) > lim); if (i < 0) continue;
    const k = ks[i];
    if (k.matches(".cols")) { const inner = [...k.children].flatMap(c => [...c.children]); inner.forEach(e => { if (/^H[34]$/.test(e.tagName)) e.style.marginTop = ""; }); k.replaceWith(...inner); q.unshift(p); continue; }
    const n = p.cloneNode(false), deco = p.querySelector(".deco"), move = ks.slice(i + 1);
    let cut = i;
    if (k.tagName === "TABLE") {
      const rows = [...k.tBodies[0].rows], r = rows.findIndex(x => bot(x) > lim);
      if (r > 0) { const t = k.cloneNode(false); if (k.tHead) t.append(k.tHead.cloneNode(true)); const b = document.createElement("tbody"); b.append(...rows.slice(r)); t.append(b); move.unshift(t); cut = -1; }
    }
    if (cut >= 0) { while (cut > 1 && ks[cut - 1].matches("h2,h3,h4,.rule")) cut--; if (cut < 1) continue; move.unshift(...ks.slice(cut, i + 1)); }
    while (move[0] && move[0].matches(".rule")) move.shift().remove();
    n.append(p.querySelector(".run").cloneNode(true), ...move); if (deco) n.append(deco); n.append(foot.cloneNode(true));
    p.after(n); q.unshift(n);
  }
  const at = {}; [...document.querySelectorAll(".page")].forEach((p, i) => { const f = p.querySelector(".foot"); if (!f) return; f.lastElementChild.textContent = i + 1; const r = p.querySelector(".run").lastElementChild.textContent; at[r] = at[r] || i + 1; });
  document.querySelectorAll("[data-r]").forEach(e => { e.textContent = at[e.dataset.r] || "?"; });
  document.querySelectorAll(".deco").forEach(d => { const top = d.getBoundingClientRect().top; if (kids(d.parentNode).some(e => bot(e) > top - 6)) d.remove(); });
});</script>`;
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&lt;b&gt;/g, "<b>").replace(/&lt;\/b&gt;/g, "</b>");
const ELKO = { 목: "나무", 화: "불", 토: "흙", 금: "쇠", 수: "물" }, ELH = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" }, ELC = { 목: "#3f7d5a", 화: "#b03a2e", 토: "#a8822f", 금: "#8a8f9c", 수: "#26326e" };
const MON = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1];
const tagC = t => /충|겁재|공망/.test(t) ? "tag r" : /합/.test(t) ? "tag g" : "tag";
const tags = a => a.map(t => `<span class="${tagC(t)}">${esc(t)}</span>`).join("");
const list = a => a.map(m => m + "월").join(" · ");

function render(D, P, opt = {}) {
  const name = esc(D.input.name), asset = opt.asset || "../../img";
  // 웹 판은 쪽 번호가 없어서 "N쪽" 대신 그 장으로 가는 링크를 단다
  const web = !!opt.web, ref = r => `<span data-r="${r}"></span>`, at = (...rs) => web ? rs.map(r => `<a href="#${r.replace(/[ ,]+/g, "-")}">${r}</a>`).join("·") : rs.map(ref).join("·") + "쪽";
  const run = r => `<div class="run"><span>${name} 님의 2027 정미년</span><span>${r}</span></div>`;
  let pg = 1; const foot = (x = "dongnebosal.com") => `<div class="foot"><span>${x}</span><span>${++pg}</span></div>`;
  const birth = `${D.input.date.replace(/-0?/g, (m, i) => i === 4 ? "년 " : "월 ").replace(/^(\d+)년 (\d+)월 (\d+)$/, "$1년 $2월 $3일")}`;
  const lm = /^\d+-(\d+)-(\d+)(윤?)$/.exec(D.input.lunar || ""), lunar = lm ? `(음력 ${lm[3] ? "윤" : ""}${+lm[1]}월 ${+lm[2]}일)` : ""; const [yy, mm, dd] = D.input.date.split("-").map(Number), bstr = `${yy}년 ${mm}월 ${dd}일${lunar}` + (D.input.sj ? ` ${esc(D.input.sj)}` : D.input.hasTime ? ` ${D.input.time.replace(":", "시 ")}분` : " (태어난 시각 모름)") + ` · ${D.input.male ? "남" : "여"} · ${esc(D.input.region)}`;
  const pil = k => D.pillars.find(x => x.k === k);
  const gzline = ["연", "월", "일", "시"].map(k => pil(k) && pil(k).ko + ({ 연: "년", 월: "월", 일: "일", 시: "시" })[k]).filter(Boolean).join(" ");
  const M = mon => D.months.find(m => m.mon === mon);
  const monTags = m => [m.tgS, m.tgB, ...(m.stemHapDay ? ["천간합"] : []), ...[...new Set(m.rel.map(r => r.r))], ...(m.gong ? ["공망"] : [])];
  // 3쪽 그래프
  const xs = i => 45 + i * 55, ys = s => Math.max(8, Math.min(92, 70 - s * 8));
  const pts = D.months.map((m, i) => `${xs(i)},${ys(m.score)}`).join(" ");
  const dot = (m, i) => `<circle cx="${xs(i)}" cy="${ys(m.score)}" r="${D.pick.best.includes(m.mon) || D.pick.rest.includes(m.mon) ? 5 : 4}" fill="${D.pick.best.includes(m.mon) ? "#a8822f" : D.pick.rest.includes(m.mon) ? "#b03a2e" : "#26326e"}"/>`;
  const graph = `<svg viewBox="0 -10 700 146" width="100%" style="display:block"><g font-family="Noto Sans KR" font-size="15">
   <line x1="20" y1="70" x2="680" y2="70" stroke="#d7dae2" stroke-width="1.5" stroke-dasharray="3 3"/>
   <polyline fill="none" stroke="#26326e" stroke-width="2.5" points="${pts}"/>${D.months.map(dot).join("")}
   <g fill="#6a7183" text-anchor="middle">${D.months.map((m, i) => `<text x="${xs(i)}" y="112">${m.mon}월</text>`).join("")}</g>
   ${D.months.map((m, i) => D.pick.best.includes(m.mon) ? `<text x="${xs(i)}" y="${ys(m.score) - 10}" fill="#a8822f" font-weight="700" text-anchor="middle">힘</text>` : D.pick.rest.includes(m.mon) ? `<text x="${xs(i)}" y="131" fill="#b03a2e" font-weight="700" text-anchor="middle">쉼</text>` : "").join("")}
  </g></svg>`;
  // 오행 막대
  const oh = Object.entries(D.ohaeng);
  const bars = `<svg viewBox="0 0 300 150" width="100%"><g font-family="Noto Sans KR" font-size="14.5">${oh.map(([e, c], i) => `<text x="0" y="${22 + i * 28}" fill="#1c2236">${ELKO[e]} ${ELH[e]}</text><rect x="62" y="${10 + i * 28}" width="${Math.max(3, c * 40)}" height="16" fill="${ELC[e]}"/><text x="${70 + Math.max(3, c * 40)}" y="${23 + i * 28}" fill="#6a7183">${c}${e === D.strength.yong ? " · 가장 반가운 기운" : ""}</text>`).join("")}</g></svg>`;
  // 대운 차트
  const dx = i => 60 + i * 80, dy = v => 170 - 1.4 * v, hi = D.daeunChange ? D.daeunChange.i : D.daeunNow;
  const dchart = `<svg viewBox="0 -4 700 228" width="100%"><g font-family="Noto Sans KR" font-size="15">
   <line x1="30" y1="150" x2="680" y2="150" stroke="#d7dae2"/>
   <rect x="${dx(hi) - 32}" y="20" width="64" height="134" fill="#a8822f" opacity=".12"/>
   <g fill="none" stroke-width="2.5"><polyline stroke="#26326e" points="${D.daeun.map((x, i) => dx(i) + "," + dy(x.all)).join(" ")}"/><polyline stroke="#b03a2e" stroke-dasharray="4 3" points="${D.daeun.map((x, i) => dx(i) + "," + dy(x.love)).join(" ")}"/></g>
   <g text-anchor="middle">${D.daeun.map((x, i) => `<text x="${dx(i)}" y="172" fill="${i === hi ? "#a8822f" : "#1c2236"}" font-weight="${i === hi ? 900 : 400}">${x.han}</text><text x="${dx(i)}" y="190" fill="${i === hi ? "#a8822f" : "#6a7183"}" font-size="14">${x.fromY}~</text>`).join("")}</g>
   <text x="${dx(hi)}" y="14" text-anchor="middle" fill="#a8822f" font-weight="700">${D.daeunChange ? "새로 열리는 10년" : "지금의 10년"}</text>
   <g font-size="14"><line x1="490" y1="211" x2="512" y2="211" stroke="#26326e" stroke-width="2.5"/><text x="518" y="216">종합</text><line x1="570" y1="211" x2="592" y2="211" stroke="#b03a2e" stroke-width="2.5" stroke-dasharray="4 3"/><text x="598" y="216">사람·인연</text></g></g></svg>`;
  const dA = D.daeunChange ? D.daeun[D.daeunChange.i - 1] : D.daeun[D.daeunNow], dB = D.daeunChange ? D.daeun[D.daeunChange.i] : D.daeun[D.daeunNow + 1];
  // 돈·인연 달
  const moneyM = D.months.filter(m => [m.tgS, m.tgB].some(t => t === "정재" || t === "편재") || m.mk.지출 === "미룸");
  const loveTg = D.input.male ? ["정재", "편재"] : ["정관", "편관"];
  const loveM = D.months.filter(m => [m.tgS, m.tgB].some(t => loveTg.includes(t)) || m.rel.some(r => r.col === "일") || m.stemHapDay);
  const mrow = (m, txt, tg) => `<tr><th style="width:14mm">${m.mon}월</th><td>${tags(tg)} ${esc(txt)}</td></tr>`;
  const moneyTags = m => [m.tgS, m.tgB].filter(t => /재|겁재/.test(t)).concat(m.gong ? ["공망"] : []);
  const loveTags = m => [...[m.tgS, m.tgB].filter(t => loveTg.includes(t)), ...m.rel.filter(r => r.col === "일").map(r => r.r), ...(m.stemHapDay ? ["천간합"] : [])];
  const T = (h, rows) => `<table><tbody>${rows.map(([a, b]) => `<tr><th style="width:30mm">${esc(a)}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table>`;
  const page = (cls, inner) => { let id = "";
    if (web) inner = inner.replace(/<div class="run"><span>.*?<\/span><span>(.*?)<\/span><\/div>/, (_, r) => { id = ` id="${r.replace(/[ ,]+/g, "-")}"`; return ""; }).replace(/<div class="foot">.*?<\/div>/, "");
    return `<section class="page${cls ? " " + cls : ""}"${id}>${inner}</section>`; };
  const bosal = (f, st) => `<img src="${asset}/bosal/${f}.webp" alt="" style="${st}">`;
  const deco = (f, st) => bosal(f, st).replace("<img ", `<img class="art deco" `);
  const iljuImg = (() => { const f = path.join(__dirname, "../../img/ilju", (opt.iljuSlug || "") + "-1.webp"); return opt.iljuSlug && fs.existsSync(f) ? `<img class="side" src="${asset}/ilju/${opt.iljuSlug}-1.webp" alt="" style="width:56mm">` : ""; })();
  const out = [], old = D.input.age2027 >= 60;
  // 1 표지
  out.push(page("cover", `<div class="in"><div class="top">동네보살 · 2027 신년 사주 책</div><h1>${web ? `<span class="ln">${name} 님의</span><span class="ln"><em>정미년</em>,</span><span class="ln">열두 달 지도</span>` : `${name} 님의<br><em>정미년</em>,<br>열두 달 지도`}</h1><div class="sub">${esc(P.cover.sub)}</div><div class="yr">丁未</div>
   <img class="art" src="${asset}/bosal/newyear.webp" alt=""><div class="who2"><b>${name} 님</b>${bstr}<br>${gzline}</div>${opt.sample ? `<div class="note">상품 견본입니다. 예시 인물의 가상 정보로 만들었습니다.</div>` : ""}</div>`));
  // 2 차례
  const toc = [["한 장 요약", "한 장 요약", "올해를 한 문장으로, 힘이 실리는 달과 쉬어 갈 달"], ["나라는 사람", "나라는 사람", P.who.title], ["이럴 때 나는", "이럴 때 나는", "생활 속 네 장면과 바로 해 볼 것"], ["여덟 글자 지도", "여덟 글자 지도", "사주 원국, 오행, 숨어 있는 글자까지"], ["2027년이 나에게 오는 방식", "2027년이 나에게 오는 방식", "정미년과 내 사주가 만나는 곳"], ["올해 실천표", "올해 실천표", "작년과 달라지는 점, 미룰 일, 철마다 할 일"],
    ["10년 흐름", D.daeunChange ? "10년 흐름이 바뀝니다" : "지금의 10년 흐름", `${dA.ko} 대운${D.daeunChange ? "에서 " + dB.ko + " 대운으로" : ""}`], ["돈", "돈", old ? "받는 일, 내 일, 모아 둔 돈으로 나눠서" : "회사원·내 일 하는 사람·모으는 사람으로 나눠서"], ["일과 자리", "일과 자리", old ? "이어 가는 일, 쉬는 때, 새로 배우는 일" : "이직, 승진, 새로 시작하는 일"], ["연애와 결혼", "연애와 결혼", "혼자일 때, 만나는 사람이 있을 때, 결혼했을 때"],
    ...(D.input.hasTime ? [["자녀와 말년", "자녀와 말년", "태어난 시로 보는 자녀 사이와 늦은 나이"]] : []), ["가족과 사람, 몸의 리듬", "가족과 사람, 몸의 리듬", ""], ["열두 달 풀이 ①", "열두 달 풀이", "2월부터 7월까지"], ["열두 달 풀이 ②", "열두 달 풀이", "8월부터 2028년 1월까지"], ["일마다 좋은 달", "일마다 좋은 달", "계약, 이사, 공부, 만남, 큰 지출, 건강검진"], ["달마다 고르면 좋은 날", "달마다 고르면 좋은 날", "약속·계약·면접을 잡을 날 36일"], ["나의 2027 계획표", "나의 2027 계획표", "직접 적어 넣는 쪽"], ["곁에 두면 좋은 것", "곁에 두면 좋은 것, 그리고 2028년", ""]];
  out.push(page("", `${run("차례")}<div class="sec">CONTENTS</div><h2>이 책의 차례</h2><p class="lead">처음부터 읽어도 되고, 궁금한 ${web ? "곳부터 눌러" : "쪽부터 펴"}도 됩니다. ${web ? at("한 장 요약") : at("한 장 요약") + " 한 장 요약"}만 먼저 보셔도 한 해의 줄기는 잡혀요.</p>
   ${web ? `<nav class="toc">${toc.map(([n, a], i) => `<a href="#${n.replace(/[ ,]+/g, "-")}"><span>${i + 1}</span>${a}${/[①②]/.test(n) ? " " + n.slice(-1) : ""}</a>`).join("")}</nav>` : `<table class="gd toc"><tbody>${toc.map(([n, a, b]) => `<tr><th style="width:14mm">${ref(n)}</th><td style="width:62mm"><b>${a}</b></td><td class="small">${esc(b)}</td></tr>`).join("")}</tbody></table>`}
   <div class="panel" style="margin-top:5mm"><h4 style="margin-top:0">이 책의 기준</h4><p class="small" style="margin:0">사주의 한 해는 1월 1일이 아니라 <b>입춘</b>에 바뀝니다. 2027 정미년은 <b>${D.y2027.ipchun.replace(/^2027년 /, "2027년 ")}</b>부터 2028년 입춘 전까지예요. 그래서 이 책의 열두 달도 2월에서 시작해 이듬해 1월에 끝납니다. 달이 바뀌는 시각도 절기(태양이 하늘에서 지나는 자리)로 계산했어요.${D.input.hasTime ? "" : " 태어난 시각을 모르셔서 여섯 글자(연·월·일)로 풀었습니다."}</p></div>${foot()}`));
  // 3 요약
  const sumRows = [["힘이 실리는 달", D.pick.best, "필요한 기운이 들고 합이 걸리는 달"], ["인연이 진한 달", D.pick.love, "만남과 관계가 한 걸음 나아가는 달"], ["바쁜 달", D.pick.busy.slice(0, 4), "일과 책임이 몰리는 달, 범위를 먼저 정하기"], ["쉬어 갈 달", D.pick.rest, "큰 결정은 한 달 미루면 편한 달"], ["큰 지출 미룰 달", D.pick.spendHold, "목돈은 돈 기운이 진한 달로"]].filter(r => r[1].length);
  out.push(page("", `${run("한 장 요약")}<div class="sec">AT A GLANCE</div><h2>한 장 요약</h2><div class="bigq">${esc(P.summary.quote)}</div>
   <div class="cols"><div><h3 style="margin-top:0">올해의 세 가지 열쇠</h3>${P.summary.keys.map((k, i) => `<p><b>${i + 1}. ${esc(k.b)}</b> ${esc(k.p)}</p>`).join("")}</div>
   <div><h3 style="margin-top:0">달로 보면</h3><table><tbody>${sumRows.map(([a, ms, s]) => `<tr><th style="width:23mm">${a}</th><td><b>${list(ms)}</b><br><span class="small">${s}</span></td></tr>`).join("")}</tbody></table></div></div>
   <div class="rule"></div><h3>계절로 그린 2027년</h3>${graph}
   <p class="small" style="margin-top:1mm">선의 높이는 정해진 규칙으로 계산한 값이에요. 그 달 글자가 필요한 기운(${ELKO[D.strength.yong]}·${ELKO[D.strength.yong2]})이면 더하고, 여덟 글자와 합이 걸리면 더하고, 태어난 날 글자와 부딪히거나(충) 비어 있는 자리(공망)면 뺐습니다. 점선이 보통의 달이고, 돈과 인연은 ${at("돈", "연애와 결혼")}에서 따로 봤어요.</p>
   ${T("", [["올해 해 볼 것", P.summary.todo], ["올해 아낄 것", P.summary.save], ["곁에 둘 것", `${D.lucky.color.split(", ").slice(0, 2).join("·")}, ${D.lucky.dir}, 숫자 ${D.lucky.num}`]])}${foot()}`));
  // 4 나라는 사람
  out.push(page("", `${run("나라는 사람")}<div class="sec">WHO YOU ARE</div><h2>${esc(P.who.title)}</h2>${iljuImg}<p class="lead">${esc(P.who.lead)}</p>
   ${P.who.secs.map(s => `<h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>`).join("")}
   <div class="panel"><h4 style="margin-top:0">숫자로 본 ${name} 님</h4><p class="small" style="margin:0;color:var(--ink)">${esc(P.who.box)}</p></div>${foot()}`));
  // 이럴 때 나는
  out.push(page("", `${run("이럴 때 나는")}<div class="sec">EVERYDAY ME</div><h2>이럴 때 나는</h2><p class="lead">${esc(P.me.lead)}</p>
   ${P.me.scenes.map(s => `<h3>${esc(s.h)}</h3><p>${esc(s.p)}</p><div class="panel"><p style="margin:0"><b>이렇게 해 보세요.</b> ${esc(s.do)}</p></div>`).join("")}${foot()}`));
  // 5 여덟 글자
  const cols = ["시", "일", "월", "연"].map(pil);
  const cell = (x, f) => x ? f(x) : `<td>모름</td>`;
  out.push(page("", `${run("여덟 글자 지도")}<div class="sec">FOUR PILLARS</div><h2>여덟 글자 지도</h2><p class="lead">${bstr.replace(/ · .*/, "")}, ${esc(D.input.region)}. ${D.input.hasTime ? `태어난 곳의 경도와 당시 시계에 맞춰 ${Math.round(Math.abs(D.input.corrMin))}분을 ${D.input.corrMin < 0 ? "당겨" : "늦춰"} 계산했어요.` : "태어난 시각을 몰라 시주는 비워 두고 풀었어요."}</p>
   <table class="saju"><thead><tr><th style="width:22%"></th><th>시 (늦은 나이·결과)</th><th class="me">날 (나)</th><th>달 (사회·일터)</th><th>해 (뿌리·집안)</th></tr></thead><tbody>
    <tr><th>하늘 글자</th>${cols.map((x, i) => cell(x, x => `<td${i === 1 ? ' class="me"' : ""}><div class="g">${x.han[0]}</div>${x.ko[0]} · ${ELKO[x.elS]}</td>`)).join("")}</tr>
    <tr><th>그 뜻</th>${cols.map((x, i) => cell(x, x => `<td${i === 1 ? ' class="me"' : ""}>${x.tgS}</td>`)).join("")}</tr>
    <tr><th>땅 글자</th>${cols.map((x, i) => cell(x, x => `<td${i === 1 ? ' class="me"' : ""}><div class="g">${x.han[1]}</div>${x.ko[1]} · ${ELKO[x.elB]}</td>`)).join("")}</tr>
    <tr><th>그 뜻</th>${cols.map((x, i) => cell(x, x => `<td${i === 1 ? ' class="me"' : ""}>${x.tgB}</td>`)).join("")}</tr>
    <tr><th>속에 든 글자</th>${cols.map((x, i) => cell(x, x => `<td${i === 1 ? ' class="me"' : ""}>${x.hidden.join(" · ")}</td>`)).join("")}</tr>
   </tbody></table>
   <div class="cols" style="margin-top:5mm"><div><h3 style="margin-top:0">다섯 기운의 비율</h3>${bars}</div><div><h3 style="margin-top:0">한눈에 읽기</h3>${P.eight.read.map(r => `<p><b>${esc(r.b)}</b> ${esc(r.p)}</p>`).join("")}</div></div>
   <div class="rule"></div><div class="cols"><div><h4>필요한 기운</h4><p class="small" style="color:var(--ink)">첫째 <b>${ELKO[D.strength.yong]}(${ELH[D.strength.yong]})</b>, 둘째 <b>${ELKO[D.strength.yong2]}(${ELH[D.strength.yong2]})</b>. ${esc(P.eight.need)}</p></div>
   <div><h4>비어 있는 자리(공망)</h4><p class="small" style="color:var(--ink)">${D.gong.map(g => `${g.animal}(${g.ko})`).join("와 ")}. ${esc(P.eight.gong)}</p></div></div>
   <p class="small">절기는 태양의 위치로 직접 계산했어요. 입춘이나 절기 당일에 태어나도 해와 달의 글자가 어긋나지 않습니다.</p>${foot()}`));
  // 6 2027
  out.push(page("", `${run("2027년이 나에게 오는 방식")}<div class="sec">THE YEAR 2027</div><h2>2027년이 나에게 오는 방식</h2><p class="lead">${esc(P.year.lead)}</p>
   <div class="cols"><div><h3 style="margin-top:0"><span class="han" style="color:var(--red)">丁</span> ${esc(P.year.stemTitle)} <span class="tag">${D.y2027.tgS}</span></h3>${P.year.stem.map(p => `<p>${esc(p)}</p>`).join("")}</div>
   <div><h3 style="margin-top:0"><span class="han" style="color:var(--gold)">未</span> ${esc(P.year.branchTitle)} <span class="tag">${D.y2027.tgB}</span></h3>${P.year.branch.map(p => `<p>${esc(p)}</p>`).join("")}
   ${D.y2027.rel.map((r, i) => `<p><span class="${tagC(r.r)}">${r.r}</span> ${esc((P.year.rels || [])[i] || "")}</p>`).join("")}</div></div>
   <div class="rule"></div><h3>그래서 2027년은 이런 해예요</h3>${T("", [["잘 풀리는 쪽", P.year.good], ["마음 쓸 쪽", P.year.care], ["한 문장으로", P.year.one]])}
   <div class="panel" style="margin-top:5mm"><h4 style="margin-top:0">달력으로 보면</h4><p class="small" style="margin:0;color:var(--ink)">입춘 <b>${D.y2027.ipchun.replace(/^2027년 /, "")}</b>에 정미년이 열리고, 설날은 2월 7일입니다. 2027년 1월은 아직 2026 병오년의 끝자락이라, 새해 계획은 입춘 무렵에 세우면 이 책의 흐름과 맞아요.</p></div>
   ${deco("lantern", "position:absolute;right:16mm;bottom:16mm;height:42mm")}${foot()}`));
  // 올해 실천표
  out.push(page("", `${run("올해 실천표")}<div class="sec">TO DO</div><h2>올해 실천표</h2><h3>2026년과 달라지는 점</h3><p>${esc(P.act.last)}</p>
   <h3>미루면 좋은 일 세 가지</h3>${P.act.hold.map((x, i) => `<p><b>${i + 1}. ${esc(x.b)}</b> ${esc(x.p)}</p>`).join("")}
   <div class="rule"></div><h3>철마다 할 일</h3>${T("", ["봄 (2~4월)", "여름 (5~7월)", "가을 (8~10월)", "겨울 (11~1월)"].map((s, i) => [s, P.act.quarters[i]]))}<p class="small" style="margin-top:2mm">날짜는 ${at("달마다 고르면 좋은 날")}에서 그 일과 맞는 날로 골랐어요. 그날이 어려우면 앞뒤로 옮기셔도 됩니다.</p>${foot()}`));
  // 7 대운
  const dRow = (k, l) => `<tr><td>${l}</td><td>${dA[k]}</td><td><b>${dB[k]}</b></td></tr>`;
  out.push(page("", `${run("10년 흐름")}<div class="sec">THE TEN-YEAR FLOW</div><h2>${D.daeunChange ? `${D.daeunChange.date.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1년 $2월 $3일")},<br>10년 흐름이 바뀝니다` : "지금의 10년,<br>그리고 다음 10년"}</h2><p class="lead">${esc(P.daeun.lead)}</p>${dchart}
   <div class="cols" style="margin-top:2mm"><div><h3 style="margin-top:0">${D.daeunChange ? "지나가는 10년" : "지금의 10년"}: ${dA.ko}(${dA.han})</h3><p>${esc(P.daeun.a)}</p><h3>${D.daeunChange ? "새로 오는 10년" : "다음 10년"}: ${dB.ko}(${dB.han}) · ${dB.fromY}년부터</h3><p>${esc(P.daeun.b)}</p></div>
   <div><h3 style="margin-top:0">10년을 네 갈래로 보면</h3><table><thead><tr><th>갈래</th><th>${dA.ko}</th><th>${dB.ko}</th></tr></thead><tbody>${dRow("love", "사람·인연")}${dRow("money", "돈")}${dRow("health", "건강")}${dRow("work", "일·공부")}</tbody></table><p class="small" style="margin-top:2mm">${esc(P.daeun.note)}</p></div></div>
   <div class="box g"><h4 style="margin-top:0">${esc(P.daeun.boxH)}</h4><p style="margin:0">${esc(P.daeun.box)}</p></div>${foot()}`));
  // 8 돈
  out.push(page("", `${run("돈")}<div class="sec">MONEY</div><h2>${esc(P.money.title)}</h2><p class="lead">${esc(P.money.lead)}</p>
   <div class="cols"><div><h3 style="margin-top:0">돈이 들어오는 길</h3>${P.money.ins.map(r => `<p><b>${esc(r.b)}</b> ${esc(r.p)}</p>`).join("")}</div>
   <div><h3 style="margin-top:0">2027년 돈의 달</h3><table><tbody>${moneyM.map(m => mrow(m, (P.money.months || {})[m.mon] || "", moneyTags(m))).join("")}</tbody></table></div></div>
   <div class="rule"></div><h3>내 상황에 맞춰 읽기</h3>${T("", [[old ? "받는 일이 있다면" : "회사에 다닌다면", P.money.cases[0]], ["내 일을 한다면", P.money.cases[1]], [old ? "모아 둔 돈을 지킨다면" : "모으고 불린다면", P.money.cases[2]]])}
   <div class="panel"><h4 style="margin-top:0">올해의 돈 습관 하나</h4><p style="margin:0">${esc(P.money.habit)}</p></div>${foot()}`));
  // 9 일
  out.push(page("", `${run("일과 자리")}<div class="sec">WORK</div><h2>${esc(P.work.title)}</h2><p class="lead">${esc(P.work.lead)}</p><h3>일의 흐름</h3>
   <table><tbody>${P.work.flow.map(f => `<tr><th style="width:24mm">${esc(f.m)}</th><td>${esc(f.p)}</td></tr>`).join("")}</tbody></table>
   <div class="rule"></div><h3>내 상황에 맞춰 읽기</h3>${T("", [[old ? "일을 이어 간다면" : "옮길까 고민 중이라면", P.work.cases[0]], [old ? "쉬고 있다면" : "지금 자리에서 오르고 싶다면", P.work.cases[1]], [old ? "새로 배우거나 시작한다면" : "새로 시작한다면", P.work.cases[2]]])}
   <div class="panel"><h4 style="margin-top:0">잘 맞는 일의 모양</h4><p style="margin:0">${esc(P.work.fit)}</p></div>${foot()}`));
  // 10 연애
  out.push(page("", `${run("연애와 결혼")}<div class="sec">LOVE</div><h2>${esc(P.love.title)}</h2><p class="lead">${esc(P.love.lead)}</p>
   <div class="cols"><div><h3 style="margin-top:0">인연이 움직이는 달</h3><table><tbody>${loveM.map(m => mrow(m, (P.love.months || {})[m.mon] || "", m.ilCh ? ["충"] : loveTags(m))).join("")}</tbody></table></div>
   <div><h3 style="margin-top:0">${name} 님의 연애 결</h3>${P.love.style.map(p => `<p>${esc(p)}</p>`).join("")}</div></div>
   <div class="rule"></div><h3>내 상황에 맞춰 읽기</h3>${T("", [["혼자라면", P.love.cases[0]], ["만나는 사람이 있다면", P.love.cases[1]], ["결혼했다면", P.love.cases[2]]])}
   ${deco("heart", "position:absolute;right:15mm;bottom:15mm;height:32mm")}${foot()}`));
  // 자녀와 말년(태어난 시를 알 때만)
  if (D.input.hasTime) { const h = pil("시"), hm = D.months.map(m => [m, m.rel.filter(r => r.col === "시").map(r => r.r)]).filter(x => x[1].length);
    out.push(page("", `${run("자녀와 말년")}<div class="sec">CHILDREN &amp; LATER YEARS</div><h2>${esc(P.late.title)}</h2><p class="lead">${esc(P.late.lead)}</p>
   <h3>자녀와 나</h3>${P.late.child.map(p => `<p>${esc(p)}</p>`).join("")}<h3>${old ? "앞으로의 나날" : "나의 말년"}</h3>${P.late.later.map(p => `<p>${esc(p)}</p>`).join("")}
   ${hm.length ? `<h3>2027년, 자녀·후배와의 달</h3><table><tbody>${hm.map(([m, r]) => mrow(m, r.includes("충") ? "태어난 시의 " + m.rel.find(x => x.col === "시").animal + "와 부딪히는 달. 일정과 말을 넉넉하게" : "태어난 시와 손잡는 달. 이야기 나누기 좋은 달", r)).join("")}</tbody></table>` : ""}
   <div class="panel" style="margin-top:5mm"><h4 style="margin-top:0">이렇게 해 보세요</h4><p style="margin:0">${esc(P.late.tip)}</p></div>${foot()}`)); }
  // 11 사람·몸
  out.push(page("", `${run("가족과 사람, 몸의 리듬")}<div class="sec">PEOPLE &amp; BODY</div><h2>가족과 사람</h2><p>${esc(P.people.intro)}</p>
   <div class="cols"><div><h4>사람 사이가 부드러운 달</h4><p class="small" style="color:var(--ink)">${esc(P.people.soft)}</p></div><div><h4>말을 아끼면 좋은 달</h4><p class="small" style="color:var(--ink)">${esc(P.people.careful)}</p></div></div>
   <div class="rule"></div><h2 style="margin-top:2mm">몸의 리듬</h2><p>사주로 몸을 보는 것은 <b>먼저 챙기면 좋은 생활 습관을 고르는 참고</b>예요. 병을 알려 주지는 않습니다. 몸이 불편하면 병원이 먼저입니다.</p>
   <div class="cols"><div>${P.body.secs.map(s => `<h4>${esc(s.h)}</h4><p class="small" style="color:var(--ink)">${esc(s.p)}</p>`).join("")}</div>
   <div><h4>2027년 컨디션 달력</h4><table><tbody>${P.body.cal.map(c => `<tr><th style="width:16mm">${esc(c.m)}</th><td class="small" style="color:var(--ink)">${esc(c.p)}</td></tr>`).join("")}</tbody></table>
   <p class="small" style="margin-top:2mm">건강검진은 ${list(D.months.filter(m => m.mk.검진 === "◎").map(m => m.mon)) || list(D.months.filter(m => m.mk.검진 === "○").slice(0, 2).map(m => m.mon))}에 잡으면 편해요.</p></div></div>${foot()}`));
  // 12·13 열두 달
  const monRow = m => { const t = (P.months || {})[m.mon] || {}; return `<tr><td><div class="m">${m.mon}월</div><span class="small">${m.startY === 2028 ? "2028<br>" : ""}${m.startMd} ${m.startHm}<br>${m.termName}</span></td><td><span class="gz">${m.han}</span> ${tags(monTags(m))}<br><b>${esc(t.head)}</b> ${esc(t.body)}<br><span class="small">고르면 좋은 날 <b>${m.goodDays.map(g => g.md).join(" · ")}</b></span></td></tr>`; };
  out.push(page("", `${run("열두 달 풀이 ①")}<div class="sec">MONTH BY MONTH</div><h2>열두 달 풀이 · 2월부터 7월까지</h2><div class="panel"><h4 style="margin-top:0">네모 안 말, 이렇게 읽으세요</h4><p class="small" style="margin:0;color:var(--ink)"><b>비견·겁재</b> 나와 같은 편, 나누는 일 · <b>식신·상관</b> 솜씨와 말 · <b>편재·정재</b> 돈 · <b>편관·정관</b> 일과 책임 · <b>편인·정인</b> 배움과 도움 · <b>육합·반합·천간합</b> 손잡는 짝 · <b>충</b> 부딪힘 · <b>공망</b> 비어 있는 자리</p></div><p class="small">사주의 달은 절기에 바뀌어요. 달 이름 아래 시각이 그 달이 시작되는 순간(한국 표준시)입니다.</p><table class="mon"><tbody>${D.months.slice(0, 6).map(monRow).join("")}</tbody></table>${foot()}`));
  out.push(page("", `${run("열두 달 풀이 ②")}<div class="sec">MONTH BY MONTH</div><h2>열두 달 풀이 · 8월부터 2028년 1월까지</h2><table class="mon"><tbody>${D.months.slice(6).map(monRow).join("")}</tbody></table>
   <div class="panel" style="margin-top:4mm"><h4 style="margin-top:0">달마다 무엇을 봤나</h4><p class="small" style="margin:0;color:var(--ink)">그 달의 하늘·땅 글자가 ${name} 님에게 어떤 뜻(십성)인지, 필요한 기운인지, 여덟 글자의 땅 글자와 합·충이 걸리는지, 비어 있는 자리(공망)인지를 함께 봤어요. 같은 달이라도 사주가 다르면 풀이가 달라집니다.</p></div>${foot()}`));
  // 14 일마다 좋은 달
  const C = { "◎": "mk2", "○": "mk1", "△": "mk0", "미룸": "mkx" }, L = [["계약", "계약 · 문서"], ["이사", "이사 · 이동"], ["공부", old ? "배움 · 공부" : "시험 · 공부"], ["만남", old ? "만남 · 모임" : "만남 · 고백"], ["지출", "큰 지출"], ["검진", "건강검진"]];
  out.push(page("", `${run("일마다 좋은 달")}<div class="sec">PLANNER</div><h2>일마다 좋은 달</h2><p class="lead">급한 일은 언제든 해야 하지요. ${web ? "여기는" : "이 표는"} <b>날을 고를 수 있는 일</b>의 순서를 정할 때 쓰세요.${web ? "" : " 냉장고나 책상 앞에 붙여 두면 좋아요."}</p>
   ${web ? L.map(([k, t]) => `<h4>${t}</h4>` + T("", [["◎", "특히 좋음"], ["○", "좋음"], ["미룸", "미룸"]].map(([v, a]) => [a, list(D.months.filter(m => m.mk[k] === v).map(m => m.mon))]).filter(r => r[1]))).join("") + `<p class="small">적히지 않은 달은 무난한 달이에요.</p>` : `<table class="mark"><thead><tr><th>일</th>${MON.map(m => `<th>${m}</th>`).join("")}</tr></thead><tbody>${L.map(([k, t]) => `<tr><td>${t}</td>${D.months.map(m => `<td class="${C[m.mk[k]]}">${m.mk[k]}</td>`).join("")}</tr>`).join("")}</tbody></table>
   <p class="small" style="margin-top:2mm">◎ 특히 좋은 달 · ○ 좋은 달 · △ 무난한 달 · 미룸 날을 고를 수 있으면 미뤄 두면 좋은 달</p>`}<div class="rule"></div>
   <div class="cols"><div><h3 style="margin-top:0">이렇게 골랐어요</h3><p class="small" style="color:var(--ink)">그 달의 하늘 글자와 땅 글자 두 개를 보고, 해당하는 글자가 둘이면 ◎, 하나면 ○, 없으면 △예요.<br><b>계약·문서</b>: 배움(정인·편인), 돈(정재·편재), 자리(정관)의 글자.<br><b>이사·이동</b>: 태어난 날 글자와 합이면 ◎(합을 먼저 봐요), 다른 자리와 부딪히면 △.<br><b>${old ? "배움·공부" : "시험·공부"}</b>: 정인·편인·정관의 글자.<br><b>${old ? "만남·모임" : "만남·고백"}</b>: ${D.input.male ? "남자" : "여자"} 사주의 인연 글자(${loveTg.join("·")})와 태어난 날 글자(하늘·땅)와의 합.<br><b>큰 지출</b>: 돈의 글자. 겁재가 들거나 비어 있는 자리(공망)면 미룸.<br><b>건강검진</b>: 필요한 기운이 드는 정도.<br>태어난 날 글자와 부딪히는(충) 달은 계약·이사·만남을 미룸으로 뒀어요. 쉬어 갈 달은 큰 지출도 미룸입니다.</p></div>
   <div><h3 style="margin-top:0">${esc(P.plan.prepH)}</h3>${P.plan.prep.map(x => web ? `<label class="ck"><input type="checkbox">${esc(x)}</label>` : `<p><span class="chk"></span>${esc(x)}</p>`).join("")}${bosal("scroll", "height:38mm;margin:4mm 0 0 auto")}</div></div>${foot()}`));
  // 15 좋은 날
  out.push(page("", `${run("달마다 고르면 좋은 날")}<div class="sec">GOOD DAYS</div><h2>달마다 고르면 좋은 날</h2><p class="lead">${old ? "약속, 서류, 모임, 부탁" : "중요한 약속, 계약, 면접, 고백"}처럼 날을 고를 수 있는 일이 있다면 이 날들 가운데서 골라 보세요. 그 달에 ${name} 님과 잘 맞는 날 셋을 쓰임이 되도록 겹치지 않게 뽑았어요.</p>
   <p class="small">사주의 달은 절기에 바뀌어서, 예를 들어 3월은 3월 6일 경칩부터 4월 4일까지예요. 그래서 3월 칸에 4월 초 날짜가 들기도 합니다. 3월부터 서류·돈·일의 날은 평일로만 골랐어요.</p>
   <table class="gd days"><thead><tr><th style="width:16mm">달</th><th colspan="3">고른 날 (날짜 순)</th></tr></thead><tbody>${D.months.map(m => `<tr><th>${m.mon}월</th>${m.goodDays.map(g => `<td><b>${g.md}</b> (${g.w}) <span class="small">${g.ko}일</span><br><span class="small">${g.use}</span></td>`).join("")}</tr>`).join("")}</tbody></table>
   <div class="cols" style="margin-top:4mm"><div><h4>어떻게 뽑았나</h4><p class="small" style="color:var(--ink)">날마다 바뀌는 그날의 글자(일진)가 ${name} 님에게 어떤 뜻인지, 필요한 기운이 드는지, 태어난 날 글자와 합이 걸리는지로 점수를 매겼어요. 태어난 날 글자와 부딪히는 날, 비어 있는 자리(공망)의 날은 뺐습니다. 점수는 동네보살 <b>오늘의 운세</b>와 같은 계산이에요.</p></div>
   <div><h4>날 이름 읽는 법</h4><p class="small" style="color:var(--ink)"><b>문서·부탁</b>: 도움의 기운이 드는 날. <b>사람·만남</b>, <b>관계·약속</b>: 태어난 날 글자와 묶이거나 짝이 맞는 날. <b>돈·정산</b>: 받을 돈을 챙길 날. <b>일·역할</b>: 맡은 일을 이야기할 날. <b>솜씨·표현</b>: 만든 것을 내보일 날. <b>함께하는 일</b>: 친구와 손을 모을 날.</p></div></div>${foot()}`));
  // 16 계획표
  out.push(page("", `${run("나의 2027 계획표")}<div class="sec">MY 2027</div><h2>나의 2027 계획표</h2><p class="lead">책에서 읽은 것을 내 말로 옮겨 적는 ${web ? "곳" : "쪽"}이에요. ${web ? "칸을 눌러 적으시면 보고 계신 기기에만 저장되고, 저희에게는 보이지 않아요." : "인쇄해서 펜으로 채워 보세요."}</p>
   <div class="cols">${[P.plan.fields.slice(0, 3), P.plan.fields.slice(3, 6)].map(c => `<div>${c.map((f, i) => `<h4>${esc(f)}</h4>${web ? `<textarea rows="2" aria-label="${esc(f)}"></textarea>` : `<div class="write"></div>`}${!web && i < 2 ? '<div class="write"></div>' : ""}`).join("")}</div>`).join("")}</div>
   <div class="rule" style="margin-top:6mm"></div><h3>계절마다 한 줄</h3><table><tbody>${[["봄 (2~4월)"], ["여름 (5~7월)"], ["가을 (8~10월)"], ["겨울 (11~1월)"]].map(([s], i) => `<tr><th style="width:30mm">${s}<br><span class="small">${esc(P.plan.seasons[i])}</span></th><td>${web ? `<textarea rows="2" aria-label="${s}"></textarea>` : `<div class="write"></div>`}</td></tr>`).join("")}</tbody></table>
   <div class="panel" style="margin-top:5mm"><h4 style="margin-top:0">2028년 1월, 이 책을 다시 펴고 물어볼 세 가지</h4><p style="margin:0">${P.plan.qs.map((q, i) => `${i + 1}. ${esc(q)}`).join("<br>")}</p></div>${foot()}`));
  // 17 마무리
  out.push(page("", `${run("곁에 두면 좋은 것")}<div class="sec">KEEP CLOSE</div><h2>곁에 두면 좋은 것</h2><p class="lead">${name} 님 사주에 가장 반가운 기운은 ${ELKO[D.strength.yong]}(${ELH[D.strength.yong]}), 그다음은 ${ELKO[D.strength.yong2]}(${ELH[D.strength.yong2]})이에요. 전통 명리에서 그 기운과 이어 보는 것들을 생활 속에 두면, 하루하루 마음을 다잡는 표시가 됩니다.</p>
   ${T("", [["색", D.lucky.color + ". 지갑이나 휴대폰 케이스처럼 매일 손에 닿는 곳에"], ["방향", D.lucky.dir + ". 책상이나 자리를 고를 수 있다면 그쪽으로"], ["숫자", D.lucky.num + ". 목표 숫자나 날짜를 정할 때"], ["계절", D.lucky.season], ["어울리는 일", P.close.fit]])}
   <div class="rule"></div><h3>미리 보는 2028 무신년(戊申)</h3><p>${esc(P.close.y2028)}</p>
   <div class="box" style="margin-top:6mm"><p style="margin:0">사주는 정해진 운명표가 아니에요. 같은 여덟 글자로 태어나도 무엇을 하느냐에 따라 전혀 다른 해가 됩니다. 이 책은 <span class="nb">2027년</span>의 결을 미리 읽어, 순서를 정하는 데 쓰라고 만든 지도입니다. 어느 길로 갈지는 ${name} 님이 정하시면 돼요.</p></div>
   ${opt.sample ? bosal("bow", "height:40mm;margin:4mm auto 0") : `<div class="panel" style="margin-top:5mm"><h4 style="margin-top:0">후기 남기고 한 분 더 받기</h4><p class="small" style="margin:0;color:var(--ink)">${web ? `<a href="https://dongnebosal.com/review/">dongnebosal.com/review</a>` : "dongnebosal.com/review"} 에 후기를 남겨 주시면 별점이나 내용과 상관없이 가족·친구 한 분의 책을 무료로 만들어 드려요.</p></div>`}<div class="rule"></div><h4>계산과 풀이의 근거</h4><p class="small">사주 여덟 글자, 대운, 달마다 글자는 동네보살 만세력으로 계산했습니다. 절기는 천문 계산으로 태양의 위치를 구해 분 단위까지 정하고, 태어난 곳의 경도와 당시 한국 표준시·서머타임을 반영했어요. 십성, 합·충, 공망은 전통 명리의 일반적인 표를 따랐습니다. 같은 생년월일시면 언제 계산해도 같은 값이 나옵니다. 운세는 참고용이며 돈·건강·관계에 관한 판단은 본인에게 있습니다.</p>${foot("dongnebosal.com" + (opt.sample ? " · 상품 견본(예시 인물)" : ""))}`));
  if (web) return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${name} 님의 2027 정미년 · 동네보살</title>
<meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><meta property="og:title" content="2027 신년 사주 책이 도착했어요"><meta property="og:description" content="동네보살이 만든 한 분만을 위한 책이에요."><meta property="og:image" content="https://dongnebosal.com/img/og.jpg">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&family=Noto+Serif+KR:wght@900&display=swap" rel="stylesheet"><style>${WEB.CSS}</style><script>${WEB.HEAD}</script></head><body><header class="bar"><div><a href="#차례">차례</a><button type="button" id="fs">글자 크기</button><button type="button" id="sv" hidden>저장</button></div></header><dialog id="sd" aria-labelledby="sdt"><h2 id="sdt">이 책 저장하기</h2><a class="btn" id="spdf">PDF 한 권으로 저장</a><p class="small">종이로 뽑거나 컴퓨터에서 볼 때 좋아요. 받은 파일은 휴대폰의 ‘내 파일’이나 ‘파일’ 앱, 다운로드 폴더에 있어요.</p><button type="button" class="btn" id="simg">이미지로 저장</button><p class="small" id="smsg" role="status">사진첩에 넣어 두고 볼 때 좋아요. 장마다 한 장씩이에요.</p><div id="sl"></div><button type="button" class="btn ln2" id="sx">닫기</button></dialog>${out.join("\n")}<script>${WEB.JS}</script></body></html>`;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${name} 님의 2027 정미년 · 동네보살 신년 사주 책</title>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Serif+KR:wght@500;700;900&display=block" rel="stylesheet"><style>${CSS}</style></head><body>${out.join("\n")}${PAGINATE}</body></html>`;
}
module.exports = { render, esc };
