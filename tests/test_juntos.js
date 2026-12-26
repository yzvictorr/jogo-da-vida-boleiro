// os arquivos gerados (site e servidor) juntam tudo num script só: confere se abrem sem erro, como nome repetido
const fs = require("fs"), vm = require("vm"), path = require("path"), D = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(D, "docs/index.html"), "utf8"); let n = 0;
for (const m of html.matchAll(/<script(?![^>]*src=)([^>]*)>([\s\S]*?)<\/script>/g)) { if (/json/.test(m[1])) continue; new vm.Script(m[2], { filename: "docs/index.html" }); n++; }
if (!n) throw new Error("nenhum script no site");
const r = require("child_process").spawnSync(process.execPath, ["--input-type=module", "--check"], { input: fs.readFileSync(path.join(D, "server/worker.js"), "utf8") });
if (r.status) throw new Error("server/worker.js: " + r.stderr);
console.log("ok: site e servidor abrem sem erro");
