/* 2027 책 웹 판을 주소로 열 수 있게 올리기. make.js 로 만든 뒤에 쓴다.
   node tools/pdf2027/publish.js <out 폴더> [--until 2028-02-29]   올리고 주소를 찍는다(같은 책을 다시 올리면 주소는 그대로)
   node tools/pdf2027/publish.js <out 폴더> --del                  지운다
   --local <폴더> 는 인터넷에 올리지 않고 그 폴더의 시험용 DB 에만 넣는다 */
const fs = require("fs"), path = require("path"), os = require("os"), zlib = require("zlib"), crypto = require("crypto"), { spawnSync, spawn } = require("child_process"), BK = "dongnebosal-books";
// 저장용 파일을 여섯 개씩 나란히 올리거나 지운다
const r2 = async (op, id, files, local) => { const q = files.slice(), one = f => new Promise((ok, no) => { let o = "";
  const c = spawn("npx", ["-y", "wrangler@4", "r2", "object", op, `${BK}/${id}/${path.basename(f)}`, ...(op === "put" ? ["--file", `"${f}"`, "--content-type", f.endsWith(".pdf") ? "application/pdf" : "image/jpeg"] : []), ...(local ? ["--local", "--persist-to", `"${local}"`] : ["--remote"])], { cwd: path.join(__dirname, "../.."), shell: true });
  c.stdout.on("data", x => o += x); c.stderr.on("data", x => o += x); c.on("close", k => k ? no(new Error("R2 실패 " + path.basename(f) + ": " + o.slice(-400))) : ok()); });
  await Promise.all(Array.from({ length: local ? 1 : 6 }, async () => { while (q.length) await one(q.shift()); })); };
const d1 = (sql, local) => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "book-")), "q.sql"); fs.writeFileSync(f, sql);
  const r = spawnSync("npx", ["-y", "wrangler@4", "d1", "execute", "dongnebosal-stats", ...(local ? ["--local", "--persist-to", `"${local}"`] : ["--remote"]), "--yes", "--file", `"${f}"`], { cwd: path.join(__dirname, "../.."), encoding: "utf8", shell: true });
  fs.rmSync(path.dirname(f), { recursive: true }); if (r.status !== 0) throw new Error("D1 실패: " + (r.stderr || r.stdout).slice(-600)); };
async function publish(dir, { until = "2028-02-29", local, del } = {}) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) throw new Error("기한이 이상합니다: " + until);
  const kf = path.join(dir, local ? "key-local.txt" : "key.txt"), id = fs.existsSync(kf) ? fs.readFileSync(kf, "utf8").trim() : crypto.randomBytes(16).toString("base64url");
  if (!/^[A-Za-z0-9_-]{22}$/.test(id)) throw new Error("열쇠가 이상합니다: " + kf);
  const sd = path.join(dir, "save"), files = fs.existsSync(sd) ? fs.readdirSync(sd).map(f => path.join(sd, f)) : [];
  if (del) { await r2("delete", id, files, local); d1(`DELETE FROM books WHERE id = '${id}';`, local); return null; }
  const html = fs.readFileSync(path.join(dir, "book-web.html"), "utf8"), n = (html.match(/<section class="page/g) || []).length;
  if (files.length !== n + 1) throw new Error(`저장용 파일이 모자랍니다(장 ${n}, 파일 ${files.length}). make.js 를 다시 돌리세요`);
  const gz = zlib.gzipSync(html, { level: 9 }).toString("base64");
  const sql = `INSERT OR REPLACE INTO books (id, gz, until) VALUES ('${id}', '${gz}', '${until}');`;
  if (sql.length > 99000) throw new Error("책이 너무 큽니다(D1 한 문장 100KB): " + sql.length);
  fs.writeFileSync(kf, id); await r2("put", id, files, local); d1(sql, local);
  return "https://dongnebosal.com/book/" + id;
}
module.exports = { publish };
if (require.main === module) { const a = process.argv.slice(2), v = k => { const i = a.indexOf(k); return i < 0 ? undefined : a[i + 1]; };
  if (!a[0] || a[0].startsWith("--")) { console.log("사용: node publish.js <out 폴더> [--until 날짜] [--del]"); process.exit(1); }
  publish(a[0], { ...(v("--until") ? { until: v("--until") } : {}), local: v("--local"), del: a.includes("--del") }).then(u => console.log(u || "지움"), e => { console.error(e.message); process.exit(1); }); }
