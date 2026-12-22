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
.days { table-layout: fixed; } .days th:first-child { width: 2.6rem !important; } .days td { font-size: .92rem; padding: .55rem .15rem; } .days .small { font-size: .78rem; display: block; } .days td br { display: none; }
textarea { width: 100%; font: inherit; line-height: 1.6; color: var(--ink); background: #fff; border: 1px solid #aab0bf; border-radius: 0; padding: .5rem .6rem; resize: vertical; }
.ck { display: flex; gap: .6rem; align-items: flex-start; padding: .5rem 0; line-height: 1.6; } .ck input { flex: none; width: 1.3rem; height: 1.3rem; margin: .15rem 0 0; accent-color: var(--navy); }
a:focus-visible, button:focus-visible, textarea:focus-visible, input:focus-visible { outline: 3px solid var(--gold); outline-offset: 2px; }
.cover { max-width: none; padding: 0; background: #1f2958; color: #fff; } .cover .in { position: relative; max-width: 46rem; margin: 0 auto; padding: 2.2rem 1.4rem 1.8rem; overflow: hidden; }
.cover .top { font-size: .82rem; letter-spacing: .16em; color: #d9c48f; } .cover h1 { font-size: clamp(2.3rem, 11vw, 4rem); line-height: 1.22; margin: 1.6rem 0 1rem; letter-spacing: -.03em; } .cover .ln { display: block; } .cover h1 em { font-style: normal; color: #e2c477; }
.cover .sub { color: #d7dbec; max-width: 26rem; } .cover .yr { position: absolute; right: 1.2rem; top: 1.8rem; font: 900 3.4rem/1 "Noto Serif KR", serif; writing-mode: vertical-rl; color: rgba(226,196,119,.22); }
.cover .art { height: min(23rem, 88vw); margin: 1.2rem 0 1rem auto; } .cover .who2 { color: #d7dbec; font-size: .92rem; } .cover .who2 b { display: block; color: #fff; font-size: 1.25rem; }
@media (max-width: 599px) { svg text[y="190"], svg text[y="131"] { transform: translateY(6px); } svg [y="216"], svg line[y1="211"] { transform: translateY(16px); } svg [font-size="15"] { font-size: 23px; } svg [font-size="14"] { font-size: 20px; } svg { margin-bottom: 1.6rem; } }
@media (min-width: 760px) { .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 2.2rem; } .side { float: right; margin: .3rem 0 1rem 1.8rem; width: 16rem !important; } .cover .in { min-height: 40rem; padding-top: 3.4rem; } .cover .art { position: absolute; right: 1rem; bottom: 1.5rem; height: 27rem; margin: 0; } .cover .who2 { position: absolute; left: 1.4rem; bottom: 2rem; } .toc { columns: 2; column-gap: 2.2rem; } .toc a { break-inside: avoid; } th[style*="width"] { width: 7.4rem !important; } }
#sd { width: min(30rem, calc(100vw - 2rem)); max-height: 86vh; overflow: auto; border: 0; padding: 1.4rem 1.2rem; color: var(--ink); } #sd::backdrop { background: rgba(28,34,54,.6); }
.btn { display: block; width: 100%; font: inherit; font-weight: 700; text-align: center; text-decoration: none; color: #fff; background: var(--navy); border: 1px solid var(--navy); padding: .8rem; margin: .4rem 0 .5rem; cursor: pointer; } .btn[disabled] { opacity: .6; } .btn.ln2 { color: var(--navy); background: #fff; margin-top: 1rem; }
#sl a { display: flex; justify-content: space-between; gap: 1rem; padding: .7rem 0; border-bottom: 1px solid var(--rule); color: var(--navy); font-weight: 700; text-decoration: none; } #sl a span { flex: none; color: var(--gold); }
/* 움직임: JS 가 html 에 mo 를 붙였을 때만. 움직임 줄이기를 켠 기기, 인쇄, 스크립트가 막힌 곳에서는 전부 그대로 보인다 */
.bar::after { content: ""; position: absolute; left: 0; bottom: -1px; width: 100%; height: 3px; background: var(--gold); transform-origin: 0 0; transform: scaleX(var(--p, 0)); }
.mo .rv { opacity: 0; transform: translateY(22px); transition: opacity .6s ease-out, transform .7s cubic-bezier(.2,.8,.3,1); transition-delay: calc(var(--i, 0) * 60ms); } .mo .rv.on { opacity: 1; transform: none; }
.mo .sec.rv { transform: translateX(-26px); } .mo .side.rv { transform: scale(.88) rotate(-3deg); } .mo .sec.rv.on, .mo .side.rv.on { transform: none; }
.mo svg.ch { clip-path: inset(-20% 100% -25% -5%); transition: clip-path 1.9s cubic-bezier(.4,0,.3,1) .15s; } .mo svg.ch.on { clip-path: inset(-20% -5% -25% -5%); }
.mo svg.bars rect { transform-box: fill-box; transform-origin: 0 50%; transform: scaleX(0); transition: transform 1s cubic-bezier(.2,.8,.3,1); } .mo svg.bars.on rect { transform: none; } .mo svg.bars rect:nth-of-type(2) { transition-delay: .15s; } .mo svg.bars rect:nth-of-type(3) { transition-delay: .3s; } .mo svg.bars rect:nth-of-type(4) { transition-delay: .45s; } .mo svg.bars rect:nth-of-type(5) { transition-delay: .6s; }
.mo .saju .g { opacity: 0; transform: perspective(300px) rotateY(90deg); transition: opacity .3s, transform .7s cubic-bezier(.2,.9,.3,1.3); transition-delay: calc(var(--g, 0) * 160ms + .3s); } .mo .saju.on .g { opacity: 1; transform: none; }
.mo .deco, .mo .hop { animation: sway 3.4s ease-in-out infinite; transform-origin: 50% 100%; } @keyframes sway { 0%, 100% { rotate: -3deg; } 50% { rotate: 3deg; } }
.mo .cover .top, .mo .cover .ln, .mo .cover .sub, .mo .cover .who2 { animation: up .9s cubic-bezier(.2,.8,.3,1) both; } .mo .cover .ln { display: block; } .mo .cover .ln:nth-of-type(1) { animation-delay: .2s; } .mo .cover .ln:nth-of-type(2) { animation-delay: .4s; } .mo .cover .ln:nth-of-type(3) { animation-delay: .6s; } .mo .cover .sub { animation-delay: .85s; } .mo .cover .who2 { animation-delay: 1.3s; } @keyframes up { from { opacity: 0; transform: translateY(26px); } }
.mo .cover .yr { animation: ink 2.6s ease-out .3s both; } @keyframes ink { from { clip-path: inset(0 0 100% 0); color: rgba(226,196,119,.75); } to { clip-path: inset(0); } }
.mo .cover .art { animation: pop 1.1s cubic-bezier(.2,.9,.3,1.25) .7s both, float 4.2s ease-in-out 1.9s infinite; } @keyframes pop { from { opacity: 0; transform: translateY(70px) scale(.86); } } @keyframes float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -12px; } }
.spark { position: absolute; width: 6px; height: 6px; border-radius: 50%; background: #f1cf7a; box-shadow: 0 0 10px 3px rgba(241,207,122,.55); opacity: 0; pointer-events: none; animation: fly var(--d) ease-in-out var(--w) infinite; } @keyframes fly { 0% { opacity: 0; translate: 0 0; } 25% { opacity: .95; } 60% { opacity: .5; } 100% { opacity: 0; translate: var(--x) -190px; } }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
@media print { .bar, .spark, #sd { display: none; } .mo * { transition: none !important; animation: none !important; } .mo .rv, .mo .saju .g { opacity: 1; transform: none; } .mo svg.ch { clip-path: none; } .mo svg.bars rect { transform: none; } .page { break-before: page; } tr, .panel, .box { break-inside: avoid; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
`;
// 글자 크기와 계획표에 적은 것을 보는 사람의 기기에만 둔다. 저장이 막힌 브라우저에서도 책은 그대로 읽힌다
const JS = `(() => { const K = "book2027:" + location.pathname + ":", get = k => { try { return localStorage.getItem(K + k); } catch { return null; } }, set = (k, v) => { try { localStorage.setItem(K + k, v); } catch {} };
const h = document.documentElement; h.dataset.fs = get("fs") || 0; document.getElementById("fs").onclick = () => { h.dataset.fs = (+h.dataset.fs + 1) % 3; set("fs", h.dataset.fs); };
document.querySelectorAll("textarea,.ck input").forEach((e, i) => { const c = e.type === "checkbox", v = get("w" + i); if (v !== null) c ? e.checked = v === "1" : e.value = v; e.addEventListener("input", () => set("w" + i, c ? +e.checked : e.value)); });
// 저장: 파일은 publish.js 가 올려 둔 것(/book/열쇠/book.pdf, 01.jpg…). 책 주소로 열었을 때만 단추를 보인다
if (/^\\/book\\/[\\w-]{22}$/.test(location.pathname)) { const el = i => document.getElementById(i), U = location.pathname + "/", d = el("sd"), msg = t => { el("smsg").textContent = t; }, nm = i => "2027-신년사주책-" + String(i + 1).padStart(2, "0") + ".jpg", ap = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); let fl = null;
el("sv").hidden = false; el("sv").onclick = () => d.showModal(); el("sx").onclick = () => d.close(); d.onclick = e => { if (e.target === d) d.close(); }; el("spdf").href = U + "book.pdf";
el("simg").onclick = async () => { const b = el("simg"), ti = [...document.querySelectorAll(".page")].map(p => (p.querySelector("h1,h2") || p).textContent.trim());
  if (!fl) { b.disabled = true; el("sl").innerHTML = ""; ti.forEach((t, i) => { const a = document.createElement("a"), s = document.createElement("span"); a.href = U + String(i + 1).padStart(2, "0") + ".jpg?dl"; a.textContent = (i ? t : "표지"); s.textContent = "저장"; a.append(s); el("sl").append(a); });
    try { const r = []; for (let i = 0; i < ti.length; i++) { msg("이미지를 준비하고 있어요. " + (i + 1) + " / " + ti.length); const x = await fetch(U + String(i + 1).padStart(2, "0") + ".jpg"); if (!x.ok) throw 0; r.push(new File([await x.blob()], nm(i), { type: "image/jpeg" })); } fl = r; b.textContent = "이미지 " + r.length + "장 한꺼번에 저장"; msg("준비됐어요. 위 단추를 한 번 더 누르세요. 필요한 장만 아래에서 고르셔도 돼요."); } catch { msg("한꺼번에 준비하지 못했어요. 아래에서 한 장씩 저장해 주세요."); }
    b.disabled = false; return; }
  if (ap && navigator.canShare && navigator.canShare({ files: fl })) { try { await navigator.share({ files: fl }); msg("‘이미지 저장’을 누르셨다면 사진첩에 들어 있어요."); } catch (e) { if (e.name !== "AbortError") msg("한꺼번에 저장하지 못했어요. 아래에서 한 장씩 저장해 주세요."); } return; }
  b.disabled = true; for (const f of fl) { const a = document.createElement("a"), o = URL.createObjectURL(f); a.href = o; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(o), 60000); await new Promise(r => setTimeout(r, 350)); }
  b.disabled = false; msg("저장을 시작했어요. 여러 파일을 받겠냐고 물으면 ‘허용’을 눌러 주세요. 안 들어왔다면 아래에서 한 장씩 저장하시면 돼요."); }; }
const bar = document.querySelector(".bar"); let q = 0; const prog = () => { q = 0; bar.style.setProperty("--p", Math.min(1, scrollY / Math.max(1, h.scrollHeight - innerHeight))); }; addEventListener("scroll", () => { q = q || requestAnimationFrame(prog); }, { passive: true }); prog();
if (!h.classList.contains("mo")) return;
const $ = s => [...document.querySelectorAll(s)], cin = document.querySelector(".cover .in");
document.querySelectorAll(".page:not(.cover) svg").forEach(s => s.classList.add(s.querySelector("rect[height='16']") ? "bars" : "ch")); $(".saju tr").forEach((r, k) => r.querySelectorAll(".g").forEach((e, i) => e.style.setProperty("--g", (k > 2 ? 4 : 0) + i)));
$(".page img:not(.art):not(.side)").forEach(e => e.classList.add("hop"));
$(".sec,h2,h3,h4,p,.bigq,tr,.panel,.box,.toc a,.side,.ck,textarea").filter(e => !e.closest(".cover,.saju") && !e.parentElement.closest(".panel,.box,tr")).forEach(e => e.classList.add("rv"));
for (let i = 0; i < 12; i++) { const s = document.createElement("i"); s.className = "spark"; s.style.cssText = "left:" + (6 + i * 37 % 88) + "%;top:" + (38 + i * 23 % 55) + "%;--x:" + (i % 2 ? 1 : -1) * (14 + i * 7 % 34) + "px;--d:" + (4.5 + i % 5) + "s;--w:" + (i * .55 + .8) + "s"; cin.append(s); }
const io = new IntersectionObserver(es => { let i = 0; es.forEach(x => { if (!x.isIntersecting && x.boundingClientRect.top > 0) return; const e = x.target; e.style.setProperty("--i", x.isIntersecting ? Math.min(i++, 4) : 0); e.classList.add("on"); io.unobserve(e); }); }, { rootMargin: "0px 0px -8% 0px" });
$(".rv,.ch,.bars,.saju").forEach(e => io.observe(e)); })();`;
const HEAD = `if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("mo");`; // 첫 화면이 보였다 사라지지 않게 맨 앞에서 켠다
module.exports = { CSS, JS, HEAD };
