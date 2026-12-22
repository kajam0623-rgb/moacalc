/* 2027 신년 책 만들기 — 계산 → 풀이(claude -p 또는 --prose 파일) → 검사 → HTML → 넘침 검사 → PDF.
   node tools/pdf2027/make.js --name 김지은 --date 1995-07-20 [--time 14:00] [--sj 미시] [--lunar 1995-06-23] --g f [--region 부산] [--prose 풀이.json] [--sample]
   결과: tools/pdf2027/out/<날짜-이름>/ (data.json, prompt.txt, prose.json, book-web.html, book.html, book.pdf, report.txt)
   --prose 가 없으면 claude -p 로 풀이를 받는다(최대 3번, 검사에 걸린 것을 알려 주며 다시). --prompt-only 는 prompt.txt 까지만. */
const fs = require("fs"), path = require("path"), { execFileSync, spawnSync } = require("child_process");
const { compute } = require("./lib.js"), { render } = require("./template.js"), { check, LIM } = require("./check.js");
const A = {}; process.argv.slice(2).forEach((x, i, a) => { if (x.startsWith("--")) A[x.slice(2)] = a[i + 1] && !a[i + 1].startsWith("--") ? a[i + 1] : true; });
if (!A.date || !A.name) { console.log("사용: --name 이름 --date YYYY-MM-DD [--time HH:MM] --g m|f [--region 서울]"); process.exit(1); }
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const D = compute({ date: A.date, time: A.time === true ? "" : (A.time || ""), g: A.g || "m", region: A.region || "서울", name: A.name, ...(A.sj ? { sj: A.sj } : {}) }); if (A.lunar) D.input.lunar = A.lunar; // 손님이 적은 음력 생일(윤달은 끝에 "윤")
const dir = path.join(__dirname, "out", A.date + "-" + A.name.replace(/[^\w가-힣]/g, "")); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "data.json"), JSON.stringify(D, null, 1));
const log = []; const say = m => { console.log(m); log.push(m); };
// 일주 그림·원고
const ILG = ["gap", "eul", "byeong", "jeong", "mu", "gi", "gyeong", "sin", "im", "gye"], ROM = require("../../content_ilju.js").JIJU.map(x => x.rom);
const pd = D.pillars.find(x => x.k === "일"), slug = ILG[pd.s] + ROM[pd.b], ilju = (require("../../content_ilju60.js")[slug]) || {};
// 풀이 받기
const prompt = fixes => fs.readFileSync(path.join(__dirname, "prompt.md"), "utf8")
  .replace("{한도}", Object.entries(LIM).map(([k, v]) => `${k}: ${v}자`).join("\n"))
  .replace("{모범}", fs.readFileSync(path.join(__dirname, "hong.prose.json"), "utf8"))
  .replace("{일주}", JSON.stringify({ tag: ilju.tag, core: ilju.core, scene: ilju.scene, [D.input.male ? "man" : "woman"]: ilju[D.input.male ? "man" : "woman"] }))
  .replace("{계산값}", JSON.stringify(D)).replace(/\{이름\}/g, A.name)
  .replace("{고칠것}", fixes && fixes.length ? "\n## 지난번 답에서 걸린 것(모두 고쳐서 다시 전체 JSON을 출력)\n" + fixes.map(x => "- " + x).join("\n") : "");
fs.writeFileSync(path.join(dir, "prompt.txt"), prompt());
if (A["prompt-only"]) { say("prompt.txt 만들었음: " + dir); process.exit(0); }
const parse = s => { const a = s.indexOf("{"), b = s.lastIndexOf("}"); return JSON.parse(s.slice(a, b + 1)); };
let P, errs = [];
if (A.prose) { P = JSON.parse(fs.readFileSync(A.prose, "utf8")); errs = check(P, D); }
else {
  for (let t = 1; t <= 3; t++) {
    say(`풀이 쓰기 ${t}번째 (claude -p)…`);
    const r = spawnSync("claude", ["-p", "--model", A.model || "opus", "--tools", '""'], { input: prompt(errs), encoding: "utf8", maxBuffer: 1 << 26, timeout: 15 * 60000, shell: true });
    fs.writeFileSync(path.join(dir, `raw${t}.txt`), (r.stdout || "") + "\n--- stderr ---\n" + (r.stderr || ""));
    if (r.status !== 0 || /Failed to authenticate/.test(r.stdout)) { say("claude 실패: " + (r.stderr || r.stdout).slice(0, 300)); process.exit(2); }
    try { P = parse(r.stdout); } catch (x) { errs = ["JSON 으로 읽히지 않음: " + x.message]; say(errs[0]); continue; }
    errs = check(P, D); say(`검사 ${errs.length}건`); if (!errs.length) break;
  }
}
fs.writeFileSync(path.join(dir, "prose.json"), JSON.stringify(P, null, 1));
if (errs.length) { say("검사에 걸려 멈춤:\n" + errs.map(x => " - " + x).join("\n")); fs.writeFileSync(path.join(dir, "report.txt"), log.join("\n")); process.exit(3); }
// HTML → 넘침 검사 → PDF
const asset = "file:///" + path.join(__dirname, "../../img").replace(/\\/g, "/");
const MEASURE = `<script>document.fonts.ready.then(()=>{const o=[...document.querySelectorAll('.page')].map(p=>{const f=p.querySelector('.foot');const lim=f?f.getBoundingClientRect().top:p.getBoundingClientRect().bottom;let v=0;p.querySelectorAll('*').forEach(e=>{if(e.closest('.foot')||e.closest('.run')||e.classList.contains('art'))return;const q=e.getBoundingClientRect();if(q.height&&q.bottom>lim+1)v=Math.max(v,Math.round(q.bottom-lim))});return v});document.body.setAttribute('data-over',o.join(','));document.body.setAttribute('data-img',[...document.images].filter(i=>!i.naturalWidth).length)})</script>`;
// 손님께 주소로 보내는 반응형 HTML(book-web.html). 그림은 동네보살 사이트 것을 쓴다
const WASSET = "https://dongnebosal.com/img", web = render(D, P, { asset: WASSET, iljuSlug: slug, sample: !!A.sample, web: true });
const badRef = [...web.matchAll(/href="#([^"]+)"/g)].map(x => x[1]).filter(x => !web.includes(`id="${x}"`)), noImg = [...web.matchAll(/<img[^>]+src="([^"]+)"/g)].map(x => x[1]).filter(x => !fs.existsSync(path.join(__dirname, "../../img", x.slice(WASSET.length))));
if (badRef.length || noImg.length) { say("웹 판 문제: 갈 곳 없는 링크 " + badRef + " · 없는 그림 " + noImg); process.exit(5); }
fs.writeFileSync(path.join(dir, "book-web.html"), web); say(`웹 판: ${path.join(dir, "book-web.html")} (${Math.round(Buffer.byteLength(web) / 1024)}KB)`);
// 인쇄용 A4 판(book.pdf)
const html = render(D, P, { asset, iljuSlug: slug, sample: !!A.sample }), hf = path.join(dir, "book.html"); fs.writeFileSync(hf, html.replace("</body>", MEASURE + "</body>"));
const url = "file:///" + hf.replace(/\\/g, "/");
const dom = execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=20000", "--window-size=900,1200", "--dump-dom", url], { encoding: "utf8", maxBuffer: 1 << 26 });
const over = ((dom.match(/data-over="([^"]*)"/) || [])[1] || "").split(",").map(Number), broken = +((dom.match(/data-img="(\d+)"/) || [])[1] || -1);
const bad = over.map((v, i) => v > 0 ? `${i + 1}쪽 ${v}px 넘침` : "").filter(Boolean);
say(`A4 판 쪽 ${over.length} · 넘침 ${bad.length ? bad.join(", ") : 0} · 깨진 그림 ${broken}`);
fs.writeFileSync(hf, html);
if (over.length < 17 || bad.length || broken !== 0) { say("넘침·그림 문제로 PDF 만들지 않음"); fs.writeFileSync(path.join(dir, "report.txt"), log.join("\n")); process.exit(4); }
const pdf = path.join(dir, "book.pdf");
execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--no-pdf-header-footer", "--virtual-time-budget=20000", "--run-all-compositor-stages-before-draw", "--print-to-pdf=" + pdf, url], { stdio: "ignore" });
say("PDF: " + pdf + " (" + Math.round(fs.statSync(pdf).size / 1024) + "KB)");
say(execFileSync("py", ["-W", "ignore", path.join(__dirname, "files.py"), dir], { encoding: "utf8", env: { ...process.env, PYTHONUTF8: "1" } }).trim());
fs.writeFileSync(path.join(dir, "report.txt"), log.join("\n"));
