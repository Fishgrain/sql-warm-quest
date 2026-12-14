import { seedSql, type Challenge, type Requirement } from "./course-labs.ts";

type ExecResult = { columns: string[]; values: unknown[][] };
type Database = {
  run: (sql: string) => void;
  exec: (sql: string) => ExecResult[];
  close: () => void;
};
type SqlJsStatic = { Database: new () => Database };

declare global {
  interface Window {
    initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

export type QueryResult = {
  columns: string[];
  values: Array<Array<string | number | null>>;
};

export type RunOutcome = {
  ok: boolean;
  passed?: boolean;
  result?: QueryResult;
  message: string;
  detail?: string;
  missing?: string[];
  simulation?: string[];
};

let sqlPromise: Promise<SqlJsStatic> | null = null;

function publicAsset(file: string) {
  return new URL(file, document.baseURI).toString();
}

export const TSQL_COMPATIBILITY = {
  target: "SQL Server 2019",
  runtime: "SQLite/WASM",
  executed: [
    "SELECT / JOIN / 子查询 / 集合与聚合",
    "INSERT / UPDATE / DELETE",
    "CREATE TABLE / CREATE VIEW 的教学子集",
    "TOP、N 字符串、ISNULL、LEN、CONVERT 日期格式等常用 T-SQL 写法",
  ],
  structural: [
    "CREATE DATABASE 文件参数",
    "聚集/非聚集索引的物理属性",
    "变量与流程控制",
    "存储过程、函数、游标和复杂触发器",
  ],
} as const;

export function validateTsql2019(source: string) {
  const sqliteOnly: Array<[RegExp, string, string]> = [
    [/\bLIMIT\b/i, "LIMIT", "请改用 SELECT TOP (数量)"],
    [/\bstrftime\s*\(/i, "strftime", "请改用 CONVERT、YEAR、MONTH 或 DAY"],
    [/\bIFNULL\s*\(/i, "IFNULL", "请改用 ISNULL"],
    [/\bAUTOINCREMENT\b/i, "AUTOINCREMENT", "SQL Server 自增列请使用 IDENTITY"],
    [/\|\|/, "||", "SQL Server 字符串拼接使用 + 或 CONCAT"],
  ];
  for (const [pattern, token, suggestion] of sqliteOnly) {
    if (pattern.test(source)) return `检测到 SQLite 专用写法 ${token}；${suggestion}。`;
  }

  const viewMatch = /\bCREATE\s+(?:OR\s+ALTER\s+)?VIEW\b/i.exec(source);
  if (viewMatch?.index !== undefined) {
    const beforeView = source.slice(0, viewMatch.index).trim();
    if (beforeView && !/^GO\s*;?$/im.test(beforeView.split(/\r?\n/).at(-1) ?? "")) {
      return "SQL Server 要求 CREATE VIEW 位于批处理开头；请在它前面使用单独一行 GO。";
    }
    const viewBatch = source.slice(viewMatch.index);
    const semicolon = viewBatch.indexOf(";");
    if (semicolon >= 0) {
      const trailing = viewBatch.slice(semicolon + 1).trim();
      if (trailing && !/^GO\b/im.test(trailing)) {
        return "CREATE VIEW 后还有其他语句时，SQL Server 需要用单独一行 GO 分隔批处理。";
      }
    }
  }
  return null;
}

export function loadSql() {
  if (!sqlPromise) {
    sqlPromise = new Promise<SqlJsStatic>((resolve, reject) => {
      const start = () => {
        if (!window.initSqlJs) return reject(new Error("SQL 引擎脚本未正确加载。"));
        window.initSqlJs({ locateFile: () => publicAsset("sql-wasm.wasm") }).then(resolve, reject);
      };
      if (window.initSqlJs) return start();
      const script = document.createElement("script");
      script.src = publicAsset("sql-wasm.js");
      script.async = true;
      script.onload = start;
      script.onerror = () => reject(new Error("无法加载本地 SQL 引擎。"));
      document.head.appendChild(script);
    });
  }
  return sqlPromise;
}

function makeDb(SQL: SqlJsStatic) {
  const db = new SQL.Database();
  db.run(seedSql);
  return db;
}

function rewriteTop(statement: string) {
  const pattern = /\bSELECT\s+(DISTINCT\s+)?TOP\s*\(?\s*(\d+)\s*\)?\s+/i;
  const match = pattern.exec(statement);
  if (!match || match.index === undefined) return statement;

  const selectIndex = match.index;
  let depth = 0;
  let quoted = false;
  let nearestOpen = -1;
  for (let index = 0; index < selectIndex; index += 1) {
    const char = statement[index];
    if (char === "'" && statement[index - 1] !== "\\") quoted = !quoted;
    if (quoted) continue;
    if (char === "(") { depth += 1; nearestOpen = index; }
    if (char === ")") depth -= 1;
  }

  const distinct = match[1] ?? "";
  let rewritten = `${statement.slice(0, selectIndex)}SELECT ${distinct}${statement.slice(selectIndex + match[0].length)}`;
  const insertionStart = selectIndex + `SELECT ${distinct}`.length;

  if (depth > 0 && nearestOpen >= 0) {
    let currentDepth = depth;
    let innerQuoted = false;
    for (let index = insertionStart; index < rewritten.length; index += 1) {
      const char = rewritten[index];
      if (char === "'" && rewritten[index - 1] !== "\\") innerQuoted = !innerQuoted;
      if (innerQuoted) continue;
      if (char === "(") currentDepth += 1;
      if (char === ")") {
        currentDepth -= 1;
        if (currentDepth < depth) {
          return `${rewritten.slice(0, index).trimEnd()} LIMIT ${match[2]}${rewritten.slice(index)}`;
        }
      }
    }
  }

  return `${rewritten.trimEnd()} LIMIT ${match[2]}`;
}

export function transpileTsql(source: string) {
  let sql = source
    .replace(/^\s*GO\s*;?\s*$/gim, ";")
    .replace(/N'([^']*)'/gi, "'$1'")
    .replace(/\bISNULL\s*\(/gi, "IFNULL(")
    .replace(/\bLEN\s*\(/gi, "LENGTH(")
    .replace(/\bGETDATE\s*\(\s*\)/gi, "CURRENT_TIMESTAMP")
    .replace(/\bCONVERT\s*\(\s*(?:VAR)?CHAR\s*\(\s*7\s*\)\s*,\s*([A-Za-z_][\w.]*)\s*,\s*120\s*\)/gi, "strftime('%Y-%m', $1)")
    .replace(/\bCONVERT\s*\(\s*(?:VAR)?CHAR\s*\(\s*10\s*\)\s*,\s*([A-Za-z_][\w.]*)\s*,\s*120\s*\)/gi, "strftime('%Y-%m-%d', $1)")
    .replace(/\bYEAR\s*\(\s*([A-Za-z_][\w.]*)\s*\)/gi, "CAST(strftime('%Y', $1) AS INTEGER)")
    .replace(/\bMONTH\s*\(\s*([A-Za-z_][\w.]*)\s*\)/gi, "CAST(strftime('%m', $1) AS INTEGER)")
    .replace(/\bDAY\s*\(\s*([A-Za-z_][\w.]*)\s*\)/gi, "CAST(strftime('%d', $1) AS INTEGER)")
    .replace(/DATEADD\s*\(\s*MONTH\s*,\s*([A-Za-z_][\w.]*)\s*,\s*([A-Za-z_][\w.]*)\s*\)/gi, "date($2, '+' || $1 || ' months')")
    .replace(/DATEADD\s*\(\s*DAY\s*,\s*(-?\d+)\s*,\s*('[^']*')\s*\)/gi, "date($2, '$1 days')")
    .replace(/\bNONCLUSTERED\s+/gi, "");

  sql = sql
    .split(";")
    .map(rewriteTop)
    .join(";");

  return sql;
}

function lastResult(db: Database, sql: string): QueryResult {
  const results = db.exec(transpileTsql(sql));
  const last = results.at(-1);
  if (!last) return { columns: [], values: [] };
  return {
    columns: last.columns,
    values: last.values as Array<Array<string | number | null>>,
  };
}

function snapshot(db: Database, table: string) {
  return lastResult(db, `SELECT * FROM ${table};`);
}

function normalizedValue(value: string | number | null) {
  if (typeof value === "number") return Number(value.toFixed(6));
  return value;
}

function normalizedRows(result: QueryResult, ordered: boolean) {
  const rows = result.values.map((row) => JSON.stringify(row.map(normalizedValue)));
  return ordered ? rows : rows.sort();
}

function compareResults(actual: QueryResult, expected: QueryResult, ordered = false) {
  const actualColumns = actual.columns.map((column) => column.toLowerCase());
  const expectedColumns = expected.columns.map((column) => column.toLowerCase());
  if (JSON.stringify(actualColumns) !== JSON.stringify(expectedColumns)) {
    return {
      passed: false,
      message: "结果列还不一致",
      detail: `期望列：${expected.columns.join("、") || "无"}；当前列：${actual.columns.join("、") || "无"}`,
    };
  }

  const actualRows = normalizedRows(actual, ordered);
  const expectedRows = normalizedRows(expected, ordered);
  if (JSON.stringify(actualRows) !== JSON.stringify(expectedRows)) {
    return {
      passed: false,
      message: "列对了，但数据行还需要调整",
      detail: `期望 ${expectedRows.length} 行，当前得到 ${actualRows.length} 行。检查筛选、连接或分组条件。`,
    };
  }

  return { passed: true, message: "答案正确，数据和列都吻合。", detail: "" };
}

function requirementMatches(source: string, requirement: Requirement) {
  return new RegExp(requirement.pattern, "i").test(source.replace(/\s+/g, " "));
}

export function inspectStructure(challenge: Challenge, source: string): RunOutcome {
  const requirements = challenge.requirements ?? [];
  const missing = requirements.filter((requirement) => !requirementMatches(source, requirement));
  if (missing.length) {
    return {
      ok: true,
      passed: false,
      message: `还差 ${missing.length} 个结构要点`,
      detail: missing.map((item) => item.label).join("；"),
      missing: missing.map((item) => item.label),
      simulation: challenge.simulation,
    };
  }
  return {
    ok: true,
    passed: true,
    message: "结构检查通过",
    detail: "关键对象、参数、条件和流程均已识别。",
    simulation: challenge.simulation,
  };
}

export async function runChallenge(challenge: Challenge, source: string, judge = false): Promise<RunOutcome> {
  if (!source.trim()) return { ok: false, message: "先写一点 SQL，再来运行吧。" };

  const compatibilityError = validateTsql2019(source);
  if (compatibilityError) {
    return {
      ok: false,
      passed: false,
      message: "这不是 SQL Server 2019 写法",
      detail: compatibilityError,
    };
  }

  if (challenge.mode === "structure") {
    return inspectStructure(challenge, source);
  }

  const SQL = await loadSql();
  const userDb = makeDb(SQL);
  try {
    const result = lastResult(userDb, source);
    const actual = challenge.resultKind === "mutation" && challenge.mutationTable
      ? snapshot(userDb, challenge.mutationTable)
      : result;

    if (!judge) {
      return {
        ok: true,
        result: actual,
        message: actual.columns.length ? `运行成功，得到 ${actual.values.length} 行。` : "语句运行成功。",
      };
    }

    const expectedDb = makeDb(SQL);
    try {
      const expectedResult = lastResult(expectedDb, challenge.solution);
      const expected = challenge.resultKind === "mutation" && challenge.mutationTable
        ? snapshot(expectedDb, challenge.mutationTable)
        : expectedResult;
      const comparison = compareResults(actual, expected, challenge.orderMatters);
      return { ok: true, result: actual, ...comparison };
    } finally {
      expectedDb.close();
    }
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      passed: false,
      message: "SQL 暂时没有跑起来",
      detail: translateError(raw),
    };
  } finally {
    userDb.close();
  }
}

export async function getTablePreview(table: string, limit = 8): Promise<QueryResult> {
  const SQL = await loadSql();
  const db = makeDb(SQL);
  try {
    return lastResult(db, `SELECT * FROM ${table} LIMIT ${limit};`);
  } finally {
    db.close();
  }
}

function translateError(raw: string) {
  const replacements: Array<[RegExp, string]> = [
    [/near "(.+?)": syntax error/i, "在“$1”附近有语法问题，检查关键字、逗号和括号。"],
    [/no such table: (.+)/i, "找不到表 $1，请核对表名。"],
    [/no such column: (.+)/i, "找不到字段 $1，请核对列名或表别名。"],
    [/UNIQUE constraint failed: (.+)/i, "$1 违反唯一约束，可能插入了重复编号。"],
    [/NOT NULL constraint failed: (.+)/i, "$1 不能为空。"],
  ];
  for (const [pattern, text] of replacements) {
    if (pattern.test(raw)) return raw.replace(pattern, text);
  }
  return raw;
}
