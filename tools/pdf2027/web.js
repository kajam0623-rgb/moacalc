/* 2027 책 반응형 HTML 판의 모양과 움직임. 뼈대는 template.js 가 A4 판과 같이 쓴다(render 의 opt.web). */
const CSS = `
:root { --ink:#1c2236; --navy:#26326e; --gold:#8f6c1f; --red:#b03a2e; --mu:#5d6476; --rule:#d7dae2; --panel:#f2f3f6; }
* { box-sizing: border-box; }
html { font-size: 17px; scroll-behavior: smooth; -webkit-text-size-adjust: 100%; } html[data-fs="1"] { font-size: 19.5px; } html[data-fs="2"] { font-size: 22px; }
body { margin: 0; background: #fff; color: var(--ink); font-family: "Noto Sans KR", sans-serif; line-height: 1.75; }
.bar { position: sticky; top: 0; z-index: 9; background: #fff; border-bottom: 1px solid var(--rule); }
.bar > div { max-width: 46rem; margin: 0 auto; padding: 0 1.2rem; display: flex; align-items: center; justify-content: space-between; min-height: 52px; font-size: 16px; }
.bar a, .bar button { font: inherit; font-weight: 700; color: var(--navy); background: none; border: 0; padding: 10px 4px; min-height: 44px; text-decoration: none; cursor: pointer; }
.page { max-width: 46rem; margin: 0 auto; padding: 3rem 1.2rem 1.6rem; scroll-margin-top: 40px; overflow: hidden; }
.page + .page { border-top: 1px solid var(--rule); }
h1, h2, h3, h4, th, td, .bigq, .cover .sub { word-break: keep-all; overflow-wrap: anywhere; }
h1, h2, .bigq, .han, .saju .g, .mon .m, .mon .gz { font-family: "Noto Serif KR", serif; font-weight: 900; }
h2 { font-size: 1.6rem; line-height: 1.35; margin: 0 0 .8rem; color: var(--navy); letter-spacing: -.02em; }
h3 { font-size: 1.15rem; margin: 1.8rem 0 .5rem !important; line-height: 1.5; } h4 { font-size: 1.02rem; margin: 1.3rem 0 .3rem; color: var(--navy); }
.sec { font-size: .8rem; font-weight: 700; color: var(--gold); letter-spacing: .1em; margin-bottom: .3rem; }
p { margin: 0 0 .8rem; text-align: justify; word-break: break-all; text-justify: inter-character; line-break: strict; }
.lead { color: #333a4f; } b { color: var(--navy); } .small { font-size: .88rem; color: var(--mu); }
.bigq { font-size: 1.3rem; line-height: 1.55; color: var(--navy); margin: 0 0 1rem; }
.rule { border-top: 1px solid var(--rule); margin: 1.6rem 0; }
.box { border-left: 3px solid var(--navy); padding: .2rem 0 .2rem 1rem; margin: 1.4rem 0 !important; } .box.g { border-color: var(--gold); }
.panel { background: var(--panel); padding: 1rem 1.1rem; margin: 1.4rem 0 !important; }
.tag { display: inline-block; font-size: .74rem; line-height: 1.5; font-weight: 700; padding: 0 .4rem; border: 1px solid; color: var(--navy); margin-right: .25rem; } .tag.g { color: var(--gold); } .tag.r { color: var(--red); }
table { border-collapse: collapse; width: 100%; } th, td { border-bottom: 1px solid var(--rule); padding: .55rem .3rem; vertical-align: top; text-align: left; font-size: .96rem; line-height: 1.6; } th { font-weight: 700; color: var(--navy); padding-left: 0; }
th[style*="width"] { width: 5.4rem !important; } thead th { border-bottom: 2px solid var(--navy); }
img { display: block; max-width: 100%; } .side { width: 13rem !important; margin: .4rem auto 1.2rem; } .deco { position: static !important; height: 8.5rem !important; margin: 1rem 0 0 auto; }
svg { display: block; margin: .6rem 0 1rem; overflow: visible; }
.toc a { display: flex; gap: .8rem; padding: .75rem 0; border-bottom: 1px solid var(--rule); color: var(--navy); font-weight: 700; text-decoration: none; line-height: 1.5; }
.toc a span { flex: 0 0 1.5rem; color: var(--gold); } .page p a { color: var(--navy); font-weight: 700; }
.saju { table-layout: fixed; border: 1.5px solid var(--navy); } .saju td, .saju th { text-align: center; border: 1px solid var(--rule); padding: .45rem .1rem; font-size: .8rem; line-height: 1.5; } .saju th { background: var(--panel); } .saju th:first-child { width: 16% !important; } .saju .g { font-size: 1.9rem; line-height: 1.25; } .saju .me { background: #eef0f8; }
.mon td:first-child { width: 5.4rem; } .mon .m { font-size: 1.35rem; line-height: 1.3; color: var(--navy); } .mon .gz { font-size: 1.1rem; } .mon td { padding: 1rem .2rem 1rem 0; }
.days { table-layout: fixed; } .days th:first-child { width: 2.6rem !important; } .days td { font-size: .92rem; padding: .55rem .15rem; } .days .small { font-size: .78rem; }
textarea { width: 100%; font: inherit; line-height: 1.6; color: var(--ink); background: #fff; border: 1px solid #aab0bf; border-radius: 0; padding: .5rem .6rem; resize: vertical; }
.ck { display: flex; gap: .6rem; align-items: flex-start; padding: .5rem 0; line-height: 1.6; } .ck input { flex: none; width: 1.3rem; height: 1.3rem; margin: .15rem 0 0; accent-color: var(--navy); }
a:focus-visible, button:focus-visible, textarea:focus-visible, input:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
.cover { max-width: none; padding: 0; background: #1f2958; color: #fff; } .cover .in { position: relative; max-width: 46rem; margin: 0 auto; padding: 2.2rem 1.4rem 1.8rem; overflow: hidden; }
.cover .top { font-size: .82rem; letter-spacing: .16em; color: #d9c48f; } .cover h1 { font-size: clamp(2.3rem, 11vw, 4rem); line-height: 1.22; margin: 1.6rem 0 1rem; letter-spacing: -.03em; } .cover h1 em { font-style: normal; color: #e2c477; }
.cover .sub { color: #d7dbec; max-width: 26rem; } .cover .yr { position: absolute; right: 1.2rem; top: 1.8rem; font: 900 3.4rem/1 "Noto Serif KR", serif; writing-mode: vertical-rl; color: rgba(226,196,119,.22); }
.cover .art { height: min(23rem, 88vw); margin: 1.2rem 0 1rem auto; } .cover .who2 { color: #d7dbec; font-size: .92rem; } .cover .who2 b { display: block; color: #fff; font-size: 1.25rem; }
@media (max-width: 599px) { svg text[y="190"], svg text[y="131"] { transform: translateY(6px); } svg [y="216"], svg line[y1="211"] { transform: translateY(16px); } svg [font-size="15"] { font-size: 23px; } svg [font-size="14"] { font-size: 20px; } svg { margin-bottom: 1.6rem; } }
@media (min-width: 760px) { .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 2.2rem; } .side { float: right; margin: .3rem 0 1rem 1.8rem; width: 16rem !important; } .cover .in { min-height: 40rem; padding-top: 3.4rem; } .cover .art { position: absolute; right: 1rem; bottom: 1.5rem; height: 27rem; margin: 0; } .cover .who2 { position: absolute; left: 1.4rem; bottom: 2rem; } .toc { columns: 2; column-gap: 2.2rem; } .toc a { break-inside: avoid; } th[style*="width"] { width: 7.4rem !important; } }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
@media print { .bar { display: none; } .page { break-before: page; } tr, .panel, .box { break-inside: avoid; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
`;
// 글자 크기와 계획표에 적은 것을 보는 사람의 기기에만 둔다. 저장이 막힌 브라우저에서도 책은 그대로 읽힌다
const JS = `(() => { const K = "book2027:" + location.pathname + ":", get = k => { try { return localStorage.getItem(K + k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(K + k, v); } catch {} };
const h = document.documentElement; h.dataset.fs = get("fs") || 0; document.getElementById("fs").onclick = () => { h.dataset.fs = (+h.dataset.fs + 1) % 3; set("fs", h.dataset.fs); };
document.querySelectorAll("textarea,.ck input").forEach((e, i) => { const c = e.type === "checkbox", v = get("w" + i); if (v !== null) c ? e.checked = v === "1" : e.value = v; e.addEventListener("input", () => set("w" + i, c ? +e.checked : e.value)); }); })();`;
module.exports = { CSS, JS };
