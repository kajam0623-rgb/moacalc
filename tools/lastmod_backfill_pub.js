// lastmod.json 의 쪽마다 p(처음 올린 날)를 채운다. git 에서 site/<쪽>.html 이 처음 더해진 날, 없으면 d. 한 번 돌리면 이후는 빌드가 이어 간다
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const ROOT = path.join(__dirname, ".."), F = path.join(ROOT, "lastmod.json"), lm = JSON.parse(fs.readFileSync(F, "utf8"));
const log = execSync('git log --diff-filter=A --format=@%as --name-only -- site/', { cwd: ROOT, maxBuffer: 1 << 28 }).toString().split("\n");
const first = {}; let d;
for (const l of log) { if (l[0] === "@") d = l.slice(1); else if (/^site\/[^/]+\.html$/.test(l)) first[l.slice(5)] = d; } // 새것→옛것 순이라 마지막 값이 처음 날
let n = 0; for (const [f, v] of Object.entries(lm)) { if (v.p) continue; v.p = first[f] && first[f] <= v.d ? first[f] : v.d; n++; }
fs.writeFileSync(F, JSON.stringify(lm, null, 1) + "\n"); console.log("p 채움", n, "/", Object.keys(lm).length);
