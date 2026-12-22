/* 2027 책 웹 판을 주소로 열 수 있게 올리기. make.js 로 만든 뒤에 쓴다.
   node tools/pdf2027/publish.js <out 폴더> [--until 2028-02-29]   올리고 주소를 찍는다(같은 책을 다시 올리면 주소는 그대로)
   node tools/pdf2027/publish.js <out 폴더> --del                  지운다
   --local <폴더> 는 인터넷에 올리지 않고 그 폴더의 시험용 DB 에만 넣는다 */
const fs = require("fs"), path = require("path"), os = require("os"), zlib = require("zlib"), crypto = require("crypto"), { spawnSync } = require("child_process");
const d1 = (sql, local) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "book-")), "q.sql"); fs.writeFileSync(f, sql);
  const r = spawnSync("npx", ["-y", "wrangler@4", "d1", "execute", "dongnebosal-stats", ...(local ? ["--local", "--persist-to", `"${local}"`] : ["--remote"]), "--yes", "--file", `"${f}"`], { cwd: path.join(__dirname, "../.."), encoding: "utf8", shell: true });
  fs.rmSync(path.dirname(f), { recursive: true }); if (r.status !== 0) throw new Error("D1 실패: " + (r.stderr || r.stdout).slice(-600)); };
function publish(dir, { until = "2028-02-29", local, del } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error("기한이 이상합니다: " + until);
  const kf = path.join(dir, local ? "key-local.txt" : "key.txt"), id = fs.existsSync(kf) ? fs.readFileSync(kf, "utf8").trim() : crypto.randomBytes(16).toString("base64url");
  if (!/^[A-Za-z0-9_-]{22}$/.test(id)) throw new Error("열쇠가 이상합니다: " + kf);
  if (del) { d1(`DELETE FROM books WHERE id = '${id}';`, local); return null; }
  const gz = zlib.gzipSync(fs.readFileSync(path.join(dir, "book-web.html")), { level: 9 }).toString("base64");
  const sql = `INSERT OR REPLACE INTO books (id, gz, until) VALUES ('${id}', '${gz}', '${until}');`;
  if (sql.length > 99000) throw new Error("책이 너무 큽니다(D1 한 문장 100KB): " + sql.length);
  fs.writeFileSync(kf, id); d1(sql, local);
  return "https://dongnebosal.com/book/" + id;
}
module.exports = { publish };
if (require.main === module) { const a = process.argv.slice(2), v = k => { const i = a.indexOf(k); return i < 0 ? undefined : a[i + 1]; };
  if (!a[0] || a[0].startsWith("--")) { console.log("사용: node publish.js <out 폴더> [--until 날짜] [--del]"); process.exit(1); }
  console.log(publish(a[0], { ...(v("--until") ? { until: v("--until") } : {}), local: v("--local"), del: a.includes("--del") }) || "지움"); }
