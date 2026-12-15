// 2027 PDF 구매 후기 관리(2026-12-15). /admin 은 ADMIN_PASS 가 없어 닫혀 있어서 여기서 본다.
//   node tools/review.js            확인 전(new) 후기 — 이메일·추가 1권 정보 포함
//   node tools/review.js all        전부
//   node tools/review.js ok <id>    공개(리틀리 주문 이메일과 대조한 뒤)
//   node tools/review.js hide <id>  비공개(욕설·개인정보·구매 확인 안 됨)
// 추가 1권: extra 의 date·g·time 으로 node tools/pdf2027/make.js --name <n> --date <date> [--time] --g <g>
const { execFileSync } = require("child_process");
const [cmd = "new", id] = process.argv.slice(2);
// 윈도에서 wrangler 가 결과 JSON 을 찍은 뒤 종료할 때 libuv 단언으로 죽는 일이 있어, 실패해도 stdout 을 읽는다
const run = q => { const args = ["wrangler@4", "d1", "execute", "dongnebosal-stats", "--remote", "--json", "--command", JSON.stringify(q)];
  try { return execFileSync("npx", args, { encoding: "utf8", shell: true, stdio: ["ignore", "pipe", "ignore"] }); } catch (e) { return e.stdout || ""; } };
const sql = q => { const out = run(q), i = out.indexOf("["); if (i < 0) throw new Error("wrangler 결과를 못 읽었습니다"); return JSON.parse(out.slice(i))[0].results; };
if (cmd === "ok" || cmd === "hide") {
  if (!/^[a-z2-9]{8}$/.test(id || "")) throw new Error("id 가 이상합니다: " + id);
  sql(`UPDATE reviews SET status = '${cmd}' WHERE id = '${id}'`);
  console.log(id, "→", cmd);
} else {
  const rows = sql(`SELECT id, day, status, stars, name, email, extra, body FROM reviews ${cmd === "all" ? "" : "WHERE status = 'new'"} ORDER BY day DESC`);
  if (!rows.length) console.log("없음");
  for (const r of rows) console.log(`\n[${r.id}] ${r.day} ${r.status} ★${r.stars} ${r.name} <${r.email}>\n  ${r.body}${r.extra ? "\n  추가 1권: " + r.extra : ""}`);
}
