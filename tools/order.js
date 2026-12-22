// 2027 PDF 주문 정보 보기(2026-12-16). /order/ 에서 받은 생년월일·시를 리틀리 주문의 요청사항(주문 번호)과 맞춘다.
//   node tools/order.js              확인 전(new) 주문 — 사람마다 make.js 명령까지 찍는다
//   node tools/order.js all          전부
//   node tools/order.js find <번호>  번호 하나
//   node tools/order.js done <번호>  PDF 보낸 뒤: 이메일·생년월일 지우고 done
//   node tools/order.js send <번호> [--dry]  결제 확인 뒤: 책 만들기 → 주소 올리기 → 메일 보내기 → done (--dry 는 만들기까지만)
//   node tools/order.js link <번호>  책 만들기 → 주소만 찍기(카톡·문자로 직접 보낼 때. 보낸 뒤 done)
//   이미 만든 책이 있으면 그 글(prose.json)을 그대로 쓴다. 새로 쓰려면 out 폴더의 prose.json 을 지운다
const { execFileSync, spawnSync } = require("child_process"), path = require("path"), fs = require("fs");
const [cmd = "new", arg] = process.argv.slice(2);
const run = q => { const args = ["wrangler@4", "d1", "execute", "dongnebosal-stats", "--remote", "--json", "--command", JSON.stringify(q)];
  try { return execFileSync("npx", args, { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return e.stdout || ""; } };
const sql = q => { const out = run(q), i = out.indexOf("["); if (i < 0) throw new Error("wrangler 결과를 못 읽었습니다"); return JSON.parse(out.slice(i))[0].results; };
const code = () => { const c = (arg || "").toUpperCase(); if (!/^[A-Z2-9]{6}$/.test(c)) throw new Error("주문 번호가 이상합니다: " + arg); return c; };
// 시진만 고른 주문: 그날·그 지역 시계로 그 시진 한가운데 시각을 찾는다(옛 표준시·서머타임 반영)
const SJ = ["자시","축시","인시","묘시","진시","사시","오시","미시","신시","유시","술시","해시"];
const sjTime = (p, region) => { const { compute } = require("./pdf2027/lib.js"), b = SJ.indexOf(p.sj), hit = [];
  for (let m = 0; m < 1440; m += 5) { const t = String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    if (compute({ date: p.solar, time: t, g: p.g, region, name: "x" }).pillars[0].b === b) hit.push(t); else if (hit.length) break; }
  return hit[hit.length >> 1]; };
const region = p => /^(해외|모름)/.test(p.place) ? "unknown" : p.place;
if (cmd === "send" || cmd === "link") {
  const r = sql(`SELECT code, email, data, status FROM orders WHERE code = '${code()}'`)[0];
  if (!r || !r.data) throw new Error("주문이 없거나 이미 지워졌습니다: " + code());
  const dry = process.argv.includes("--dry"), pdfs = [], names = [], links = [];
  for (const p of JSON.parse(r.data)) {
    const time = p.time || (p.sj ? sjTime(p, region(p)) : "");
    console.log(`${p.nm} ${p.solar} ${time || "시각 모름"}${p.sj ? " (" + p.sj + ")" : ""} ${p.g} ${p.place}`);
    const a = ["pdf2027/make.js", "--name", p.nm, "--date", p.solar, "--g", p.g, "--region", region(p)]; if (time) a.push("--time", time); if (p.sj) a.push("--sj", p.sj); if (p.cal === "lunar") a.push("--lunar", p.date + (p.leap ? "윤" : ""));
    const dir = path.join(__dirname, "pdf2027/out", p.solar + "-" + p.nm.replace(/[^\w가-힣]/g, "")), pf = path.join(dir, "prose.json"); if (fs.existsSync(pf)) a.push("--prose", pf);
    if (spawnSync("node", a, { cwd: __dirname, stdio: "inherit" }).status !== 0) throw new Error(p.nm + " PDF 만들기 실패 — 메일 안 보냄");
    pdfs.push(path.join(dir, "book.pdf")); names.push(p.nm);
    const url = dry ? "https://dongnebosal.com/book/(시험이라 안 올림)" : (() => { const u = spawnSync("node", [path.join(__dirname, "pdf2027/publish.js"), dir], { encoding: "utf8" }); if (u.status !== 0) throw new Error(p.nm + " 책 올리기 실패 — 메일 안 보냄\n" + u.stderr); return u.stdout.trim(); })(); links.push("--link", `${p.nm} 님 책: ${url}`); console.log(url);
  }
  if (cmd === "link") process.exit(0);
  const s = spawnSync("python", [path.join(__dirname, "pdf2027/send.py"), "--to", r.email, "--names", names.join("·"), ...links, ...(dry ? ["--dry"] : []), ...pdfs], { stdio: "inherit" });
  if (s.status !== 0) throw new Error("메일 보내기 실패 — done 처리 안 함");
  if (!dry) { sql(`UPDATE orders SET status = 'done', email = '', data = '' WHERE code = '${code()}'`); console.log(code(), "→ 보냄·done (개인정보 지움)"); }
} else if (cmd === "done") {
  sql(`UPDATE orders SET status = 'done', email = '', data = '' WHERE code = '${code()}'`);
  console.log(code(), "→ done (개인정보 지움)");
} else {
  const where = cmd === "all" ? "" : cmd === "find" ? `WHERE code = '${code()}'` : "WHERE status = 'new'";
  const rows = sql(`SELECT code, day, product, email, data, status FROM orders ${where} ORDER BY day DESC`);
  if (!rows.length) console.log("없음");
  for (const r of rows) {
    console.log(`\n[${r.code}] ${r.day} ${r.status} ${r.product} <${r.email}>`);
    for (const p of r.data ? JSON.parse(r.data) : []) {
      const time = p.time || (p.sj ? sjTime(p, region(p)) : "");
      console.log(`  ${p.nm} ${p.cal === "lunar" ? `음력 ${p.date}${p.leap ? "(윤)" : ""} → 양력 ${p.solar}` : p.solar} ${time || "시각 모름"}${p.sj ? " (" + p.sj + ")" : ""} ${p.g} ${p.place}`);
    }
    if (r.data) console.log(`  결제 확인 뒤: node tools/order.js send ${r.code}`);
  }
}
