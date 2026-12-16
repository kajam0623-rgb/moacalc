// 2027 PDF 주문 정보 보기(2026-12-16). /order/ 에서 받은 생년월일·시를 리틀리 주문의 요청사항(주문 번호)과 맞춘다.
//   node tools/order.js              확인 전(new) 주문 — 사람마다 make.js 명령까지 찍는다
//   node tools/order.js all          전부
//   node tools/order.js find <번호>  번호 하나
//   node tools/order.js done <번호>  PDF 보낸 뒤: 이메일·생년월일 지우고 done
const { execFileSync } = require("child_process");
const [cmd = "new", arg] = process.argv.slice(2);
const run = q => { const args = ["wrangler@4", "d1", "execute", "dongnebosal-stats", "--remote", "--json", "--command", JSON.stringify(q)];
  try { return execFileSync("npx", args, { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return e.stdout || ""; } };
const sql = q => { const out = run(q), i = out.indexOf("["); if (i < 0) throw new Error("wrangler 결과를 못 읽었습니다"); return JSON.parse(out.slice(i))[0].results; };
const code = () => { const c = (arg || "").toUpperCase(); if (!/^[A-Z2-9]{6}$/.test(c)) throw new Error("주문 번호가 이상합니다: " + arg); return c; };
if (cmd === "done") {
  sql(`UPDATE orders SET status = 'done', email = '', data = '' WHERE code = '${code()}'`);
  console.log(code(), "→ done (개인정보 지움)");
} else {
  const where = cmd === "all" ? "" : cmd === "find" ? `WHERE code = '${code()}'` : "WHERE status = 'new'";
  const rows = sql(`SELECT code, day, product, email, data, status FROM orders ${where} ORDER BY day DESC`);
  if (!rows.length) console.log("없음");
  for (const r of rows) {
    console.log(`\n[${r.code}] ${r.day} ${r.status} ${r.product} <${r.email}>`);
    for (const p of r.data ? JSON.parse(r.data) : []) {
      console.log(`  ${p.nm} ${p.cal === "lunar" ? `음력 ${p.date}${p.leap ? "(윤)" : ""} → 양력 ${p.solar}` : p.solar} ${p.time || "시각 모름"} ${p.g} ${p.place}`);
      console.log(`  node tools/pdf2027/make.js --name ${p.nm} --date ${p.solar}${p.time ? " --time " + p.time : ""} --g ${p.g} --region ${/^(해외|모름)/.test(p.place) ? "unknown" : p.place}`);
    }
  }
}
