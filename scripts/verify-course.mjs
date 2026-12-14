import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { allChallenges, seedSql } from "../lib/course-labs.ts";
import { transpileTsql, validateTsql2019 } from "../lib/sql-engine.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const wasmScript = fs.readFileSync(path.join(root, "public", "sql-wasm.js"), "utf8");
const moduleBox = { exports: {} };
const sandbox = {
  module: moduleBox,
  exports: moduleBox.exports,
  require,
  process,
  console,
  __dirname: path.join(root, "public"),
  __filename: path.join(root, "public", "sql-wasm.js"),
  TextDecoder,
  TextEncoder,
  WebAssembly,
  URL,
  setTimeout,
  clearTimeout,
};
vm.runInNewContext(wasmScript, sandbox, { filename: "sql-wasm.js" });
const initSqlJs = moduleBox.exports;
const SQL = await initSqlJs({ locateFile: () => path.join(root, "public", "sql-wasm.wasm") });

let checked = 0;
for (const challenge of allChallenges) {
  const sqliteOnly = challenge.solution.match(/\b(?:LIMIT|strftime|IFNULL)\b/i);
  if (sqliteOnly) {
    throw new Error(`${challenge.id} 的参考答案含 SQLite 专用写法：${sqliteOnly[0]}`);
  }
  const compatibilityError = validateTsql2019(challenge.solution);
  if (compatibilityError) throw new Error(`${challenge.id} 未通过 T-SQL 2019 检查：${compatibilityError}`);
  if (challenge.mode === "structure") {
    const normalized = challenge.solution.replace(/\s+/g, " ");
    for (const requirement of challenge.requirements ?? []) {
      if (!new RegExp(requirement.pattern, "i").test(normalized)) {
        throw new Error(`${challenge.id} 的标准答案未满足：${requirement.label}`);
      }
    }
  } else {
    const db = new SQL.Database();
    try {
      db.run(seedSql);
      db.exec(transpileTsql(challenge.solution));
    } catch (error) {
      throw new Error(`${challenge.id} 的标准答案执行失败：${error.message}`);
    } finally {
      db.close();
    }
  }
  checked += 1;
}

for (const invalid of [
  "SELECT * FROM Goods LIMIT 1;",
  "SELECT strftime('%Y-%m', HappenTime) FROM SaleBill;",
  "SELECT IFNULL(Number, 0) FROM Goods;",
  "CREATE VIEW V AS SELECT * FROM Goods; SELECT * FROM V;",
]) {
  if (!validateTsql2019(invalid)) throw new Error(`兼容层未拒绝非 T-SQL 写法：${invalid}`);
}
if (validateTsql2019("SELECT TOP (1) * FROM Goods ORDER BY GoodsNO;")) {
  throw new Error("兼容层错误拒绝了合法 TOP 语句");
}

if (checked !== 49) throw new Error(`关卡数量应为 49，当前为 ${checked}`);
console.log(`Course verification passed: ${checked} challenges.`);
