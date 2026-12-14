export type JudgeMode = "execute" | "structure";
export type ResultKind = "query" | "mutation";

export type Requirement = {
  label: string;
  pattern: string;
};

export type Challenge = {
  id: string;
  moduleId: string;
  title: string;
  eyebrow: string;
  mode: JudgeMode;
  resultKind?: ResultKind;
  mutationTable?: string;
  concept: string;
  lesson: string;
  syntax: string;
  task: string;
  starter: string;
  solution: string;
  explanation: string[];
  hints: [string, string, string];
  tables: string[];
  orderMatters?: boolean;
  requirements?: Requirement[];
  simulation?: string[];
};

export type CourseModule = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  icon: string;
  challenges: Challenge[];
};

const structure = (
  id: string,
  moduleId: string,
  title: string,
  eyebrow: string,
  concept: string,
  lesson: string,
  syntax: string,
  task: string,
  starter: string,
  solution: string,
  requirements: Requirement[],
  explanation: string[],
  hints: [string, string, string],
  tables: string[],
  simulation: string[],
): Challenge => ({
  id,
  moduleId,
  title,
  eyebrow: eyebrow.replace("真实执行", "T-SQL 兼容执行"),
  mode: "structure",
  concept,
  lesson,
  syntax,
  task,
  starter,
  solution,
  requirements,
  explanation,
  hints,
  tables,
  simulation,
});

const execute = (
  id: string,
  moduleId: string,
  title: string,
  eyebrow: string,
  concept: string,
  lesson: string,
  syntax: string,
  task: string,
  starter: string,
  solution: string,
  explanation: string[],
  hints: [string, string, string],
  tables: string[],
  options: Partial<Challenge> = {},
): Challenge => ({
  id,
  moduleId,
  title,
  eyebrow,
  mode: "execute",
  resultKind: "query",
  concept,
  lesson,
  syntax,
  task,
  starter,
  solution,
  explanation,
  hints,
  tables,
  ...options,
});

export const modules: CourseModule[] = [
  {
    id: "foundation",
    number: "01",
    title: "数据库与表",
    subtitle: "先认识数据的房间与抽屉",
    icon: "◌",
    challenges: [
      execute(
        "f-01", "foundation", "第一眼看懂数据表", "真实执行 · SELECT", "表、行与列",
        "关系数据库把同一类事物放在一张表中。列描述属性，行代表一条具体记录。先用星号查看 Category 表的全部字段。",
        "SELECT * FROM 表名;", "查询 Category 表中的全部数据。", "SELECT  FROM Category;",
        "SELECT * FROM Category;",
        ["SELECT 指定要取出的列；星号表示全部列。", "FROM 指明数据来自 Category 表。"],
        ["查询从 SELECT 开始。", "想看全部列，可以使用 *。", "完整语句是 SELECT * FROM Category;"], ["Category"],
      ),
      structure(
        "f-02", "foundation", "创建分类表", "结构判定 · CREATE TABLE", "字段类型与非空约束",
        "建表时要同时写清字段名、数据类型和必要约束。分类编号固定为 5 个字符，分类名不能为空。",
        "CREATE TABLE 表名 (字段 类型 约束, ...);", "创建 CategoryPractice 表，包含 CategoryNO CHAR(5) 和不能为空的 CategoryName VARCHAR(20)。",
        "CREATE TABLE CategoryPractice (\n  \n);",
        "CREATE TABLE CategoryPractice (\n  CategoryNO CHAR(5),\n  CategoryName VARCHAR(20) NOT NULL\n);",
        [
          { label: "创建 CategoryPractice 表", pattern: "CREATE\\s+TABLE\\s+CategoryPractice" },
          { label: "定义 CategoryNO 为 CHAR(5)", pattern: "CategoryNO\\s+CHAR\\s*\\(\\s*5\\s*\\)" },
          { label: "定义 CategoryName", pattern: "CategoryName\\s+VARCHAR\\s*\\(\\s*20\\s*\\)" },
          { label: "分类名不能为空", pattern: "CategoryName[\\s\\S]*NOT\\s+NULL" },
        ],
        ["CREATE TABLE 后写新表名。", "括号中用逗号分隔字段定义。", "NOT NULL 会拒绝缺少分类名的记录。"],
        ["先补全两个字段。", "CategoryName 后需要 NOT NULL。", "参考语法卡逐项写出字段名、类型与约束。"], ["Category"],
        ["解析表名 CategoryPractice", "登记两个字段及其类型", "应用 CategoryName 非空约束", "结构检查完成"],
      ),
      structure(
        "f-03", "foundation", "给编号一把唯一钥匙", "结构判定 · PRIMARY KEY", "主键",
        "主键用于唯一识别每一行，不能重复，也不能为 NULL。一张表通常只有一个主键。",
        "字段 类型 PRIMARY KEY", "创建 SupplierPractice 表，并把 SupplierNO CHAR(6) 设为主键。",
        "CREATE TABLE SupplierPractice (\n  SupplierNO CHAR(6),\n  SupplierName VARCHAR(60)\n);",
        "CREATE TABLE SupplierPractice (\n  SupplierNO CHAR(6) PRIMARY KEY,\n  SupplierName VARCHAR(60)\n);",
        [
          { label: "创建 SupplierPractice 表", pattern: "CREATE\\s+TABLE\\s+SupplierPractice" },
          { label: "定义 SupplierNO", pattern: "SupplierNO\\s+CHAR\\s*\\(\\s*6\\s*\\)" },
          { label: "设置主键", pattern: "PRIMARY\\s+KEY" },
        ],
        ["SupplierNO 是供应商的稳定标识。", "PRIMARY KEY 自动保证唯一和非空。"],
        ["主键约束的英文是 PRIMARY KEY。", "可以直接写在 SupplierNO 字段后。", "在 CHAR(6) 后补上 PRIMARY KEY。"], ["Supplier"],
        ["读取 SupplierNO 字段", "建立唯一索引", "启用非空规则", "主键结构有效"],
      ),
      structure(
        "f-04", "foundation", "把商品连到分类", "结构判定 · FOREIGN KEY", "外键与参照完整性",
        "外键让两张表形成可靠联系。Goods.CategoryNO 的值应当来自 Category.CategoryNO，避免出现不存在的分类。",
        "FOREIGN KEY (字段) REFERENCES 主表(主键)", "为 GoodsPractice 的 CategoryNO 添加外键，引用 Category(CategoryNO)。",
        "CREATE TABLE GoodsPractice (\n  GoodsNO CHAR(6) PRIMARY KEY,\n  CategoryNO CHAR(5)\n);",
        "CREATE TABLE GoodsPractice (\n  GoodsNO CHAR(6) PRIMARY KEY,\n  CategoryNO CHAR(5),\n  FOREIGN KEY (CategoryNO) REFERENCES Category(CategoryNO)\n);",
        [
          { label: "创建 GoodsPractice 表", pattern: "CREATE\\s+TABLE\\s+GoodsPractice" },
          { label: "声明外键字段", pattern: "FOREIGN\\s+KEY\\s*\\(\\s*CategoryNO\\s*\\)" },
          { label: "引用 Category 主表", pattern: "REFERENCES\\s+Category\\s*\\(\\s*CategoryNO\\s*\\)" },
        ],
        ["FOREIGN KEY 指定本表字段。", "REFERENCES 指定被引用的表和键。"],
        ["需要 FOREIGN KEY 和 REFERENCES 两部分。", "本表字段与主表字段都叫 CategoryNO。", "写成 FOREIGN KEY (CategoryNO) REFERENCES Category(CategoryNO)。"], ["Goods", "Category"],
        ["定位从表 GoodsPractice", "读取外键 CategoryNO", "连接到 Category.CategoryNO", "参照关系成立"],
      ),
      structure(
        "f-05", "foundation", "创建 SupperMarket", "结构判定 · SQL Server", "数据库文件",
        "SQL Server 可分别设置数据文件与日志文件。实验使用的数据库名按指导书保留为 SupperMarket。浏览器不会真的创建磁盘文件，本关检查语句结构。",
        "CREATE DATABASE 名称 ON PRIMARY (...) LOG ON (...);", "创建 SupperMarket：数据文件初始 6MB、增量 1MB、最大 100MB；日志初始 3MB、增量 10%、最大 80MB。",
        "CREATE DATABASE SupperMarket\nON PRIMARY (\n  NAME = , SIZE = \n)\nLOG ON (\n  NAME = , SIZE = \n);",
        "CREATE DATABASE SupperMarket\nON PRIMARY (NAME = SupperMarket_data, FILENAME = 'SupperMarket.mdf', SIZE = 6MB, FILEGROWTH = 1MB, MAXSIZE = 100MB)\nLOG ON (NAME = SupperMarket_log, FILENAME = 'SupperMarket.ldf', SIZE = 3MB, FILEGROWTH = 10%, MAXSIZE = 80MB);",
        [
          { label: "创建 SupperMarket", pattern: "CREATE\\s+DATABASE\\s+SupperMarket" },
          { label: "数据文件初始 6MB", pattern: "SIZE\\s*=\\s*6MB" },
          { label: "数据文件增量 1MB", pattern: "FILEGROWTH\\s*=\\s*1MB" },
          { label: "包含 100MB 上限", pattern: "MAXSIZE\\s*=\\s*100MB" },
          { label: "声明日志文件", pattern: "LOG\\s+ON" },
          { label: "日志文件初始 3MB", pattern: "SIZE\\s*=\\s*3MB" },
          { label: "包含 10% 增量", pattern: "FILEGROWTH\\s*=\\s*10%" },
          { label: "包含 80MB 上限", pattern: "MAXSIZE\\s*=\\s*80MB" },
        ],
        ["ON PRIMARY 描述主数据文件。", "LOG ON 描述日志文件。", "SIZE、FILEGROWTH、MAXSIZE 分别控制初始大小、增量和上限。"],
        ["先写 CREATE DATABASE SupperMarket。", "数据文件和日志文件要分别描述。", "逐项核对 6/1/100 与 3/10%/80。"], ["Category", "Goods", "Supplier", "SaleBill", "Student"],
        ["规划主数据文件", "应用容量与增长规则", "规划事务日志文件", "数据库定义通过结构检查"],
      ),
    ],
  },
  {
    id: "query",
    number: "02",
    title: "数据查询",
    subtitle: "从问题出发，找到刚好的答案",
    icon: "⌁",
    challenges: [
      execute("q-01", "query", "查询商品分类", "真实执行 · 投影", "选择需要的列", "只取需要的字段，结果会更清楚，也能减少无用数据。", "SELECT 列1, 列2 FROM 表;", "查询所有商品分类编号和分类名。", "SELECT\nFROM Category;", "SELECT CategoryNO, CategoryName FROM Category;", ["SELECT 后列出要展示的两列。", "FROM Category 指定分类表。"], ["需要两列。", "列名是 CategoryNO 与 CategoryName。", "SELECT CategoryNO, CategoryName FROM Category;"], ["Category"]),
      execute("q-02", "query", "找到 IT 专业同学", "真实执行 · WHERE", "条件筛选", "WHERE 只保留满足条件的行。文本值要放在单引号中。", "SELECT * FROM 表 WHERE 列 = '值';", "查询 IT 专业的全部学生信息。", "SELECT * FROM Student\nWHERE ;", "SELECT * FROM Student WHERE Major = 'IT';", ["WHERE 在逐行检查 Major。", "字符串 IT 用单引号包住。"], ["专业字段是 Major。", "文本条件使用 = 'IT'。", "WHERE Major = 'IT'。"], ["Student"]),
      execute("q-03", "query", "MIS 学生与列别名", "真实执行 · 表达式", "计算列与别名", "表里只有出生年份，可用固定教学年份 2024 计算年龄；AS 可以给结果列换一个易懂的名字。", "表达式 AS 别名", "查询 MIS 专业且年龄小于 25 岁的学生；将 Major 显示为“信息管理系统”，并输出学号、姓名、年龄。", "SELECT SNO, SName\nFROM Student\nWHERE Major = 'MIS';", "SELECT SNO, SName, 2024 - BirthYear AS Age, '信息管理系统' AS MajorName FROM Student WHERE Major = 'MIS' AND 2024 - BirthYear < 25;", ["2024 - BirthYear 得到教学用年龄。", "常量字符串也能作为结果列。", "AND 连接两个同时成立的条件。"], ["还需要计算 Age。", "条件需要 Major 与年龄两部分。", "用 2024 - BirthYear < 25，并增加 '信息管理系统' AS MajorName。"], ["Student"]),
      execute("q-04", "query", "筛出高利润商品", "真实执行 · 算术", "数值表达式", "利润率可写为（售价－进价）÷进价。乘以 1.0 能避免某些数据库中的整数除法。", "(SalePrice - InPrice) * 1.0 / InPrice", "查询利润率大于 30% 的商品编号和商品名。", "SELECT GoodsNO, GoodsName\nFROM Goods\nWHERE ;", "SELECT GoodsNO, GoodsName FROM Goods WHERE (SalePrice - InPrice) * 1.0 / InPrice > 0.30;", ["售价减进价得到单位利润。", "再除以进价得到利润率。", "30% 写成 0.30。"], ["会用到 SalePrice 和 InPrice。", "先写出利润率表达式。", "WHERE (SalePrice - InPrice) * 1.0 / InPrice > 0.30。"], ["Goods"]),
      execute("q-05", "query", "跨表找到佛山商品", "真实执行 · JOIN", "多表连接", "商品只存供应商编号，地址在 Supplier 表。用共同的 SupplierNO 把两表拼起来。", "A JOIN B ON A.键 = B.键", "查询产地为“广州佛山”的商品编号、商品名和供应商名。", "SELECT g.GoodsNO, g.GoodsName, s.SupplierName\nFROM Goods g\nJOIN Supplier s ON\nWHERE ;", "SELECT g.GoodsNO, g.GoodsName, s.SupplierName FROM Goods g JOIN Supplier s ON g.SupplierNO = s.SupplierNO WHERE s.Address = '广州佛山';", ["JOIN 先建立商品与供应商的对应关系。", "WHERE 再根据 Address 筛选。"], ["连接键是 SupplierNO。", "地址字段在 Supplier 表。", "ON g.SupplierNO = s.SupplierNO，WHERE s.Address = '广州佛山'。"], ["Goods", "Supplier"]),
      execute("q-06", "query", "买过咖啡的 MIS 学生", "真实执行 · 多表连接", "四表路径", "从学生到分类要经过 SaleBill、Goods 和 Category。先画出连接路径，再写 SQL。", "Student → SaleBill → Goods → Category", "查询购买过咖啡类商品的 MIS 专业学生学号和姓名，结果去重。", "SELECT DISTINCT s.SNO, s.SName\nFROM Student s\nJOIN SaleBill b ON\nJOIN Goods g ON\nJOIN Category c ON\nWHERE ;", "SELECT DISTINCT s.SNO, s.SName FROM Student s JOIN SaleBill b ON s.SNO = b.SNO JOIN Goods g ON b.GoodsNO = g.GoodsNO JOIN Category c ON g.CategoryNO = c.CategoryNO WHERE s.Major = 'MIS' AND c.CategoryName = '咖啡';", ["DISTINCT 避免同一学生买多次时重复。", "三个 JOIN 依次连起四张表。", "最后同时筛选专业和分类。"], ["先补全三个 ON。", "筛选条件来自 Student 和 Category。", "WHERE s.Major='MIS' AND c.CategoryName='咖啡'。"], ["Student", "SaleBill", "Goods", "Category"]),
      execute("q-07", "query", "各专业咖啡购买人数", "真实执行 · GROUP BY", "分组计数", "COUNT(DISTINCT ...) 可以统计每组不重复的学生数。SELECT 中未聚合的列要出现在 GROUP BY 中。", "GROUP BY 分组列", "统计购买过咖啡类商品的各专业学生人数，输出 Major 和 StudentCount。", "SELECT s.Major, COUNT() AS StudentCount\nFROM Student s\nJOIN SaleBill b ON s.SNO = b.SNO\nJOIN Goods g ON b.GoodsNO = g.GoodsNO\nWHERE\nGROUP BY ;", "SELECT s.Major, COUNT(DISTINCT s.SNO) AS StudentCount FROM Student s JOIN SaleBill b ON s.SNO = b.SNO JOIN Goods g ON b.GoodsNO = g.GoodsNO WHERE g.CategoryNO = 'CN001' GROUP BY s.Major;", ["按 Major 分组。", "每组统计不重复的 SNO。", "CN001 是咖啡分类。"], ["COUNT 中放学生编号。", "同一学生可能有多次购买，要 DISTINCT。", "COUNT(DISTINCT s.SNO)，GROUP BY s.Major。"], ["Student", "SaleBill", "Goods"]),
      execute("q-08", "query", "分类 × 专业矩阵", "真实执行 · 组合分组", "多列分组", "同时按两个维度分组，可以得到“每种分类、每个专业”的统计矩阵。", "GROUP BY 列1, 列2", "统计购买各商品分类的各专业学生人数，输出 CategoryName、Major、StudentCount。", "SELECT c.CategoryName, s.Major, COUNT(DISTINCT s.SNO) AS StudentCount\nFROM Student s\nJOIN SaleBill b ON s.SNO = b.SNO\nJOIN Goods g ON b.GoodsNO = g.GoodsNO\nJOIN Category c ON g.CategoryNO = c.CategoryNO\nGROUP BY ;", "SELECT c.CategoryName, s.Major, COUNT(DISTINCT s.SNO) AS StudentCount FROM Student s JOIN SaleBill b ON s.SNO = b.SNO JOIN Goods g ON b.GoodsNO = g.GoodsNO JOIN Category c ON g.CategoryNO = c.CategoryNO GROUP BY c.CategoryName, s.Major;", ["连接路径与上一关相似。", "GROUP BY 同时写分类名与专业。", "计数仍对学生编号去重。"], ["分组列不止一列。", "SELECT 中的两个普通列都需参与分组。", "GROUP BY c.CategoryName, s.Major。"], ["Student", "SaleBill", "Goods", "Category"]),
      execute("q-09", "query", "从未购物的学生", "真实执行 · NOT EXISTS", "相关子查询", "NOT EXISTS 适合表达“不存在与当前行匹配的记录”。子查询会引用外层学生的 SNO。", "WHERE NOT EXISTS (SELECT 1 FROM ... WHERE ...)", "查询从未购买过商品的学生学号和姓名。", "SELECT s.SNO, s.SName\nFROM Student s\nWHERE NOT EXISTS (\n  SELECT 1 FROM SaleBill b WHERE\n);", "SELECT s.SNO, s.SName FROM Student s WHERE NOT EXISTS (SELECT 1 FROM SaleBill b WHERE b.SNO = s.SNO);", ["外层逐个查看学生。", "子查询寻找该学生的销售记录。", "找不到时 NOT EXISTS 为真。"], ["子查询需要把内外层 SNO 对上。", "只需 SELECT 1，因为我们只关心是否存在。", "WHERE b.SNO = s.SNO。"], ["Student", "SaleBill"]),
      execute("q-10", "query", "与 GN0005 同产地", "真实执行 · 标量子查询", "单值子查询", "先通过 GN0005 找到供应商地址，再用这个地址筛出其他商品。子查询只返回一个值。", "WHERE 列 = (SELECT 单列 FROM ...)", "查询与商品 GN0005 产地相同的商品编号和商品名。", "SELECT g.GoodsNO, g.GoodsName\nFROM Goods g JOIN Supplier s ON g.SupplierNO = s.SupplierNO\nWHERE s.Address = (\n);", "SELECT g.GoodsNO, g.GoodsName FROM Goods g JOIN Supplier s ON g.SupplierNO = s.SupplierNO WHERE s.Address = (SELECT s2.Address FROM Goods g2 JOIN Supplier s2 ON g2.SupplierNO = s2.SupplierNO WHERE g2.GoodsNO = 'GN0005');", ["内层查询先得到 GN0005 的地址。", "外层用相等比较寻找同地址商品。"], ["子查询也要连接 Goods 和 Supplier。", "内层条件是 g2.GoodsNO='GN0005'。", "子查询只 SELECT s2.Address。"], ["Goods", "Supplier"]),
      execute("q-11", "query", "供应商库存汇总", "真实执行 · 派生表", "FROM 中的子查询", "子查询的结果也能当作临时表使用。给它一个别名，外层再连接供应商名称。", "FROM (SELECT ... GROUP BY ...) AS 别名", "使用派生表统计各供应商的库存总量，输出 SupplierName 和 TotalStock。", "SELECT s.SupplierName, x.TotalStock\nFROM Supplier s\nJOIN (\n  SELECT SupplierNO, SUM(Number) AS TotalStock\n  FROM Goods\n  GROUP BY SupplierNO\n) x ON ;", "SELECT s.SupplierName, x.TotalStock FROM Supplier s JOIN (SELECT SupplierNO, SUM(Number) AS TotalStock FROM Goods GROUP BY SupplierNO) x ON s.SupplierNO = x.SupplierNO;", ["内层按供应商汇总 Number。", "外层连接 Supplier 取得名称。"], ["内层结果已有 SupplierNO。", "外层 ON 比较两个 SupplierNO。", "ON s.SupplierNO = x.SupplierNO。"], ["Supplier", "Goods"]),
      execute("q-12", "query", "高于分类平均售价", "真实执行 · 相关聚合", "相关聚合子查询", "比较对象应是“同一分类”的平均售价，因此子查询要引用外层商品的 CategoryNO。", "WHERE 外层值 > (SELECT AVG(...) WHERE 内层分类 = 外层分类)", "查询售价高于本分类平均售价的商品编号和商品名。", "SELECT g.GoodsNO, g.GoodsName\nFROM Goods g\nWHERE g.SalePrice > (\n  SELECT AVG(g2.SalePrice) FROM Goods g2 WHERE\n);", "SELECT g.GoodsNO, g.GoodsName FROM Goods g WHERE g.SalePrice > (SELECT AVG(g2.SalePrice) FROM Goods g2 WHERE g2.CategoryNO = g.CategoryNO);", ["内层只聚合同分类商品。", "外层逐行比较当前售价与该平均值。"], ["相关条件连接内外两个 Goods 别名。", "比较字段是 CategoryNO。", "WHERE g2.CategoryNO = g.CategoryNO。"], ["Goods"]),
    ],
  },
  {
    id: "view",
    number: "03",
    title: "索引与视图",
    subtitle: "为查询铺路，为复杂逻辑命名",
    icon: "◇",
    challenges: [
      structure("v-01", "view", "供应商名称唯一索引", "结构判定 · INDEX", "非聚集唯一索引", "唯一索引既可加速查找，也能阻止重复值。SQL Server 用 NONCLUSTERED 表示数据行本身不按该索引重排。", "CREATE UNIQUE NONCLUSTERED INDEX 名称 ON 表(列);", "在 Supplier.SupplierName 上创建名为 IX_Supplier_Name 的非聚集唯一索引。", "CREATE INDEX IX_Supplier_Name\nON Supplier();", "CREATE UNIQUE NONCLUSTERED INDEX IX_Supplier_Name ON Supplier(SupplierName);", [{label:"索引名称",pattern:"CREATE\\s+UNIQUE\\s+NONCLUSTERED\\s+INDEX\\s+IX_Supplier_Name"},{label:"目标表与字段",pattern:"ON\\s+Supplier\\s*\\(\\s*SupplierName\\s*\\)"}], ["UNIQUE 保证供应商名不重复。", "NONCLUSTERED 表示非聚集索引。"], ["需要同时补上 UNIQUE 与 NONCLUSTERED。", "索引目标是 SupplierName。", "CREATE UNIQUE NONCLUSTERED INDEX IX_Supplier_Name ON Supplier(SupplierName)。"], ["Supplier"], ["解析索引选项", "定位 SupplierName", "模拟唯一性检查", "索引定义有效"]),
      execute("v-02", "view", "学生消费视图", "真实执行 · VIEW", "创建并查询视图", "视图保存的是查询定义，不重复存储结果。SQL Server 要求 CREATE VIEW 位于批处理开头，因此用 GO 分隔创建与查询；浏览器兼容层会按批次执行。", "CREATE VIEW 名称 AS SELECT ...;\nGO\nSELECT * FROM 名称;", "创建 StudentSpend 视图，统计每名学生的消费金额，再查询全部视图数据。", "CREATE VIEW StudentSpend AS\nSELECT\nFROM Student;\nGO\nSELECT * FROM StudentSpend;", "CREATE VIEW StudentSpend AS SELECT s.SNO, s.SName, ISNULL(SUM(b.Number * g.SalePrice), 0) AS TotalSpend FROM Student s LEFT JOIN SaleBill b ON s.SNO = b.SNO LEFT JOIN Goods g ON b.GoodsNO = g.GoodsNO GROUP BY s.SNO, s.SName;\nGO\nSELECT * FROM StudentSpend;", ["LEFT JOIN 保留没有消费记录的学生。", "销售数量乘售价得到每笔金额。", "GO 把创建视图与查询分成两个 SQL Server 批次。"], ["需要连接 SaleBill 和 Goods。", "总金额是 SUM(b.Number * g.SalePrice)。", "按 s.SNO, s.SName 分组，用 GO 后再查询视图。"], ["Student", "SaleBill", "Goods"]),
      execute("v-03", "view", "各分类销售视图", "真实执行 · 聚合视图", "把统计逻辑封装起来", "经常使用的多表统计可以封装成视图。参考 SQL Server 2019，用 GO 分隔 CREATE VIEW 与后续查询。", "CREATE VIEW ... AS SELECT ... GROUP BY ...;\nGO\nSELECT * FROM ...;", "创建 CategorySales 视图，输出 CategoryName、SaleCount（销售数量总和）和 AvgPrice（平均售价），然后查询它。", "CREATE VIEW CategorySales AS\nSELECT\nFROM Category c\nJOIN Goods g ON\nLEFT JOIN SaleBill b ON\nGROUP BY ;\nGO\nSELECT * FROM CategorySales;", "CREATE VIEW CategorySales AS SELECT c.CategoryName, ISNULL(SUM(b.Number), 0) AS SaleCount, AVG(g.SalePrice) AS AvgPrice FROM Category c JOIN Goods g ON c.CategoryNO = g.CategoryNO LEFT JOIN SaleBill b ON g.GoodsNO = b.GoodsNO GROUP BY c.CategoryName;\nGO\nSELECT * FROM CategorySales;", ["Category 与 Goods 提供分类和售价。", "LEFT JOIN SaleBill 保留暂无销售记录的分类。", "GO 后再查询已创建的视图。"], ["先补全两个连接条件。", "销售数量来自 b.Number。", "SELECT ISNULL(SUM(b.Number),0)、AVG(g.SalePrice)，GROUP BY c.CategoryName。"], ["Category", "Goods", "SaleBill"]),
      structure("v-04", "view", "只允许 Sup001", "结构判定 · CHECK OPTION", "可更新视图的边界", "WITH CHECK OPTION 会保证通过视图插入或修改后的行仍满足视图条件。", "CREATE VIEW ... AS SELECT ... WHERE ... WITH CHECK OPTION;", "创建 Sup001Goods 视图，只包含 SupplierNO='Sup001' 的商品，并限制通过视图写入的数据仍满足条件。", "CREATE VIEW Sup001Goods AS\nSELECT * FROM Goods\nWHERE ;", "CREATE VIEW Sup001Goods AS SELECT * FROM Goods WHERE SupplierNO = 'Sup001' WITH CHECK OPTION;", [{label:"创建视图",pattern:"CREATE\\s+VIEW\\s+Sup001Goods"},{label:"筛选 Sup001",pattern:"WHERE\\s+SupplierNO\\s*=\\s*'Sup001'"},{label:"限制视图更新",pattern:"WITH\\s+CHECK\\s+OPTION"}], ["WHERE 决定视图看见哪些行。", "WITH CHECK OPTION 也约束通过视图进行的写入。"], ["条件字段是 SupplierNO。", "还需一个用于保护视图边界的子句。", "在语句末尾加入 WITH CHECK OPTION。"], ["Goods"], ["保存视图查询", "建立 Sup001 过滤条件", "启用写入边界检查", "视图规则有效"]),
    ],
  },
  {
    id: "update",
    number: "04",
    title: "数据更新",
    subtitle: "每次改动，都要知道影响了谁",
    icon: "↻",
    challenges: [
      execute("u-01", "update", "添加新品", "真实执行 · INSERT", "插入完整记录", "INSERT 的字段顺序必须与 VALUES 中的值一一对应。显式写列名能减少出错。", "INSERT INTO 表(列...) VALUES(值...);", "按实验数据添加 GN0011：Sup002、CN001、乐至三合一咖啡、进价12.30、售价17.30、库存100、生产日期2018-11-12、保质期18个月。", "INSERT INTO Goods (GoodsNO, SupplierNO, CategoryNO, GoodsName, InPrice, SalePrice, Number, ProductTime, QGPeriod)\nVALUES ();", "INSERT INTO Goods (GoodsNO, SupplierNO, CategoryNO, GoodsName, InPrice, SalePrice, Number, ProductTime, QGPeriod) VALUES ('GN0011','Sup002','CN001','乐至三合一咖啡',12.30,17.30,100,'2018-11-12',18);", ["列清单与值清单位置对应。", "文本和日期使用单引号。"], ["一共有 9 个值。", "编号、名称、日期都要加单引号。", "逐项对照任务中的 9 个字段和值。"], ["Goods"], {resultKind:"mutation",mutationTable:"Goods"}),
      execute("u-02", "update", "生成月销售额表", "真实执行 · INSERT SELECT", "用查询结果插入", "INSERT 不一定配 VALUES，也可以接一条 SELECT。参考 SQL Server 2019，使用 CONVERT(CHAR(7), 日期, 120) 得到 YYYY-MM。", "INSERT INTO 新表 SELECT ... FROM ... GROUP BY ...;", "先创建 MonthlySales(Month, Amount)，再插入各月份销售额，最后查询该表。月份格式为 YYYY-MM。", "CREATE TABLE MonthlySales (Month CHAR(7), Amount DECIMAL(12,2));\nINSERT INTO MonthlySales\nSELECT\nFROM SaleBill b JOIN Goods g ON b.GoodsNO = g.GoodsNO\nGROUP BY ;\nSELECT * FROM MonthlySales;", "CREATE TABLE MonthlySales (Month CHAR(7), Amount DECIMAL(12,2)); INSERT INTO MonthlySales SELECT CONVERT(CHAR(7), b.HappenTime, 120) AS Month, SUM(b.Number * g.SalePrice) AS Amount FROM SaleBill b JOIN Goods g ON b.GoodsNO = g.GoodsNO GROUP BY CONVERT(CHAR(7), b.HappenTime, 120); SELECT * FROM MonthlySales;", ["CONVERT 的 120 风格产生 ISO 日期，再取 CHAR(7) 得到 YYYY-MM。", "金额是数量乘售价后求和。", "浏览器兼容层把该 CONVERT 写法映射到 WASM 日期函数。"], ["先写出 SELECT 的月份与金额。", "按相同的 CONVERT 表达式分组。", "SUM(b.Number * g.SalePrice)。"], ["SaleBill", "Goods"]),
      execute("u-03", "update", "库存统一增加 2", "真实执行 · UPDATE", "更新全部记录", "没有 WHERE 的 UPDATE 会修改整张表。只有题目明确要求“所有商品”时才这样做。", "UPDATE 表 SET 列 = 列 + 数值;", "将所有商品的库存数量增加 2。", "UPDATE Goods\nSET ;", "UPDATE Goods SET Number = Number + 2;", ["右侧先读取原 Number。", "加 2 后写回同一列。"], ["题目要求全部商品，所以不需要 WHERE。", "不能写 Number = 2。", "SET Number = Number + 2。"], ["Goods"], {resultKind:"mutation",mutationTable:"Goods"}),
      execute("u-04", "update", "广州供应商商品涨价", "真实执行 · 子查询更新", "用子查询圈定更新范围", "先从 Supplier 找出广州地区编号，再只修改这些供应商的商品。LIKE '广州%' 表示以广州开头。", "UPDATE ... WHERE 键 IN (SELECT 键 FROM ...);", "使用子查询把广州地区供应商的商品售价提高 10%。", "UPDATE Goods\nSET SalePrice =\nWHERE SupplierNO IN (\n  SELECT SupplierNO FROM Supplier WHERE\n);", "UPDATE Goods SET SalePrice = SalePrice * 1.10 WHERE SupplierNO IN (SELECT SupplierNO FROM Supplier WHERE Address LIKE '广州%');", ["子查询返回广州供应商编号集合。", "IN 判断商品供应商是否在集合中。", "售价乘 1.10。"], ["子查询查 Supplier 表。", "广州地址可用 LIKE '广州%'。", "SET SalePrice=SalePrice*1.10，并用 SupplierNO IN (...)。"], ["Goods", "Supplier"], {resultKind:"mutation",mutationTable:"Goods"}),
      execute("u-05", "update", "删除销售额最小供应商", "真实执行 · DELETE", "聚合子查询删除", "删除前先算每个供应商销售额，再找到最小值。参考 SQL Server 2019 使用 TOP (1)，真实系统还必须先检查外键与备份；练习沙盒会自动重置。", "DELETE FROM ... WHERE 键 IN (SELECT TOP (1) ... ORDER BY ...);", "删除销售额最小的供应商信息。若并列，按 SupplierNO 取最小者。", "DELETE FROM Supplier\nWHERE SupplierNO IN (\n  SELECT TOP (1)\n);", "DELETE FROM Supplier WHERE SupplierNO IN (SELECT TOP (1) g.SupplierNO FROM Goods g LEFT JOIN SaleBill b ON g.GoodsNO = b.GoodsNO GROUP BY g.SupplierNO ORDER BY ISNULL(SUM(b.Number * g.SalePrice),0), g.SupplierNO);", ["先按 g.SupplierNO 分组。", "LEFT JOIN 让零销售供应商也参与比较。", "ORDER BY 后由 TOP (1) 选出目标编号。"], ["子查询要返回 SupplierNO。", "销售额是 b.Number * g.SalePrice 的总和。", "按总额与 SupplierNO 排序，并在 SELECT 后加 TOP (1)。"], ["Supplier", "Goods", "SaleBill"], {resultKind:"mutation",mutationTable:"Supplier"}),
    ],
  },
  {
    id: "tsql",
    number: "05",
    title: "T-SQL 程序设计",
    subtitle: "让 SQL 不只会查，还会判断与响应",
    icon: "✦",
    challenges: [
      structure("t-01", "tsql", "用变量保存分类", "结构判定 · DECLARE", "局部变量", "T-SQL 局部变量以 @ 开头。DECLARE 定义类型，SET 或 SELECT 为变量赋值。", "DECLARE @变量 类型; SET @变量 = 值;", "创建局部变量 @goods_type='CN001'，用它查询该分类商品名称和售价。", "DECLARE @goods_type CHAR(5);\n\nSELECT GoodsName, SalePrice\nFROM Goods\nWHERE ;", "DECLARE @goods_type CHAR(5); SET @goods_type = 'CN001'; SELECT GoodsName, SalePrice FROM Goods WHERE CategoryNO = @goods_type;", [{label:"声明变量",pattern:"DECLARE\\s+@goods_type\\s+CHAR\\s*\\(\\s*5\\s*\\)"},{label:"变量赋值",pattern:"SET\\s+@goods_type\\s*=\\s*'CN001'"},{label:"查询中使用变量",pattern:"WHERE\\s+CategoryNO\\s*=\\s*@goods_type"}], ["DECLARE 决定变量类型。", "SET 保存分类编号。", "WHERE 使用变量而不是写死第二次。"], ["变量名要带 @。", "用 SET 给 @goods_type 赋值。", "WHERE CategoryNO = @goods_type。"], ["Goods"], ["分配 CHAR(5) 变量", "写入 CN001", "替换查询条件中的变量", "模拟返回咖啡类商品"]),
      structure("t-02", "tsql", "IF 判断白酒分类", "结构判定 · IF/ELSE", "分支控制", "EXISTS 很适合配合 IF 判断是否存在记录。BEGIN...END 把多条语句组成一个分支。", "IF EXISTS (...) BEGIN ... END ELSE BEGIN ... END", "判断 Goods 中是否存在分类名为“白酒”的商品；存在则查询该分类全部商品，否则输出“无此类商品”。", "IF EXISTS (\n  SELECT 1\n)\nBEGIN\n\nEND\nELSE\nBEGIN\n\nEND;", "IF EXISTS (SELECT 1 FROM Goods g JOIN Category c ON g.CategoryNO = c.CategoryNO WHERE c.CategoryName = '白酒') BEGIN SELECT g.* FROM Goods g JOIN Category c ON g.CategoryNO = c.CategoryNO WHERE c.CategoryName = '白酒'; END ELSE BEGIN PRINT N'无此类商品'; END;", [{label:"使用 IF EXISTS",pattern:"IF\\s+EXISTS\\s*\\("},{label:"检查白酒分类",pattern:"CategoryName\\s*=\\s*'白酒'"},{label:"存在时查询",pattern:"BEGIN[\\s\\S]*SELECT[\\s\\S]*END"},{label:"包含 ELSE 分支",pattern:"ELSE"},{label:"输出无此类商品",pattern:"无此类商品"}], ["IF EXISTS 只关心子查询有没有行。", "当前样例数据没有白酒分类，因此模拟会走 ELSE。"], ["先写 EXISTS 子查询。", "需要连接 Goods 与 Category。", "ELSE 分支 PRINT N'无此类商品'。"], ["Goods", "Category"], ["执行 EXISTS：未找到白酒分类", "条件结果为 FALSE", "进入 ELSE 分支", "输出：无此类商品"]),
      structure("t-03", "tsql", "按分类查询的存储过程", "结构判定 · PROCEDURE", "输入参数与可复用查询", "存储过程把一组 SQL 命名保存，参数让同一段逻辑服务于不同分类。", "CREATE PROCEDURE 名称 @参数 类型 AS BEGIN ... END", "创建 usp_GoodsByCategory，接收 @CategoryNO CHAR(5)，返回该分类全部商品。", "CREATE PROCEDURE usp_GoodsByCategory\n  @CategoryNO CHAR(5)\nAS\nBEGIN\n\nEND;", "CREATE PROCEDURE usp_GoodsByCategory @CategoryNO CHAR(5) AS BEGIN SELECT * FROM Goods WHERE CategoryNO = @CategoryNO; END;", [{label:"创建正确过程",pattern:"CREATE\\s+PROCEDURE\\s+usp_GoodsByCategory"},{label:"声明输入参数",pattern:"@CategoryNO\\s+CHAR\\s*\\(\\s*5\\s*\\)"},{label:"查询 Goods",pattern:"SELECT[\\s\\S]*FROM\\s+Goods"},{label:"使用参数过滤",pattern:"WHERE\\s+CategoryNO\\s*=\\s*@CategoryNO"}], ["过程名表达用途。", "参数类型与 CategoryNO 保持一致。", "查询条件引用参数。"], ["先确认 CREATE PROCEDURE 与 AS。", "参数放在过程名之后。", "WHERE CategoryNO = @CategoryNO。"], ["Goods", "Category"], ["登记过程 usp_GoodsByCategory", "绑定输入参数 @CategoryNO", "编译查询主体", "模拟 EXEC ... 'CN001' 返回咖啡商品"]),
      structure("t-04", "tsql", "销售时自动扣库存", "结构判定 · TRIGGER", "触发器与 inserted 表", "SQL Server 的 inserted 逻辑表包含刚插入的销售记录。触发器可据此批量扣减库存，并在低于安全库存时提醒。", "CREATE TRIGGER ... ON SaleBill AFTER INSERT AS BEGIN ... END", "创建 trg_SaleBill_Stock：向 SaleBill 插入记录后，按 inserted.Number 扣减 Goods.Number，并在库存低于 10 时给出提示。", "CREATE TRIGGER trg_SaleBill_Stock\nON SaleBill\nAFTER INSERT\nAS\nBEGIN\n\nEND;", "CREATE TRIGGER trg_SaleBill_Stock ON SaleBill AFTER INSERT AS BEGIN UPDATE g SET g.Number = g.Number - i.Number FROM Goods g JOIN inserted i ON g.GoodsNO = i.GoodsNO; IF EXISTS (SELECT 1 FROM Goods g JOIN inserted i ON g.GoodsNO = i.GoodsNO WHERE g.Number < 10) PRINT N'该商品数量小于10，低于安全库存，请及时进货'; END;", [{label:"创建正确触发器",pattern:"CREATE\\s+TRIGGER\\s+trg_SaleBill_Stock"},{label:"监听 SaleBill 插入",pattern:"ON\\s+SaleBill[\\s\\S]*AFTER\\s+INSERT"},{label:"使用 inserted",pattern:"\\binserted\\b"},{label:"按销售数量扣库存",pattern:"Number\\s*=\\s*g?\\.?Number\\s*-\\s*i\\.Number"},{label:"检查安全库存",pattern:"Number\\s*<\\s*10"}], ["触发器必须处理 inserted 的所有行。", "按 GoodsNO 连接商品与新销售记录。", "先扣库存，再检查安全库存。"], ["触发时机是 AFTER INSERT。", "不要假设 inserted 只有一行。", "UPDATE Goods JOIN inserted，并检查 Number < 10。"], ["SaleBill", "Goods"], ["接收 inserted 销售记录", "按 GoodsNO 匹配库存", "扣减销售数量", "检查低库存并模拟提醒"]),
    ],
  },
];

export const allChallenges = modules.flatMap((module) => module.challenges);

export const seedSql = `
PRAGMA foreign_keys = OFF;
CREATE TABLE Category (CategoryNO TEXT PRIMARY KEY, CategoryName TEXT NOT NULL, Description TEXT);
CREATE TABLE Supplier (SupplierNO TEXT PRIMARY KEY, SupplierName TEXT NOT NULL, Address TEXT, Telephone TEXT);
CREATE TABLE Student (SNO TEXT PRIMARY KEY, SName TEXT NOT NULL, BirthYear INTEGER, Ssex TEXT, college TEXT, Major TEXT, WeiXin TEXT);
CREATE TABLE Goods (GoodsNO TEXT PRIMARY KEY, SupplierNO TEXT, CategoryNO TEXT, GoodsName TEXT, InPrice REAL, SalePrice REAL, Number INTEGER, ProductTime TEXT, QGPeriod INTEGER);
CREATE TABLE SaleBill (GoodsNO TEXT, SNO TEXT, HappenTime TEXT, Number INTEGER);

INSERT INTO Category VALUES
('CN001','咖啡','速溶咖啡、咖啡粉、灌装咖啡'),
('CN002','洗发水','袋装、瓶装洗发水'),
('CN003','方便面','袋装、碗装方便面');

INSERT INTO Supplier VALUES
('Sup001','卡夫食品（中国）有限公司广州分公司','广州佛山','12348768900'),
('Sup002','东莞市南城久润食品贸易部','广州东莞','13248768901'),
('Sup003','重庆飞鹤食品贸易公司','重庆解放碑','12648768901'),
('Sup004','重庆南山日化品贸易公司','重庆南坪','11648768903'),
('Sup005','重庆缙云日化品贸易公司','重庆北碚','19648768903');

INSERT INTO Goods VALUES
('GN0001','Sup001','CN001','麦氏威尔冰咖啡',5.79,7.80,20,'2016-02-08',18),
('GN0002','Sup002','CN001','捷荣三合一',12.30,17.30,15,'2017-10-08',18),
('GN0003','Sup002','CN001','力神咖啡',1.81,2.70,30,'2018-05-06',18),
('GN0004','Sup001','CN001','麦士威尔小三合一咖啡',8.12,10.80,20,'2017-05-06',18),
('GN0005','Sup003','CN001','雀巢香滑咖啡饮料',1.99,2.70,3,'2018-01-01',18),
('GN0006','Sup003','CN001','雀巢听装咖啡',84.21,113.70,6,'2018-05-06',18),
('GN0007','Sup004','CN002','夏士莲丝质柔顺洗发水',25.85,35.70,30,'2018-03-08',36),
('GN0008','Sup005','CN002','飞逸清新爽洁洗发水',20.47,30.00,50,'2018-03-09',36),
('GN0009','Sup005','CN002','力士柔亮洗发水（中/干）',22.65,32.30,20,'2017-12-08',36),
('GN0010','Sup005','CN002','凤影去屑洗发水',22.98,34.20,6,'2017-10-07',36);

INSERT INTO Student VALUES
('S01','李明',2001,'男','CS','IT','wx001'),
('S02','徐好',2000,'女','CS','IT','wx002'),
('S03','伍民',1998,'男','CS','MIS','wx003'),
('S04','闵红',1999,'女','ACC','AC','wx004'),
('S05','张小红',1999,'女','ACC','AC','wx005'),
('S06','张舒',2001,'男','CS','MIS','wx006'),
('S07','王民为',1999,'男','CS','MIS','wx007'),
('S08','李士佳',2001,'男','ACC','AC','wx008');

INSERT INTO SaleBill VALUES
('GN0001','S01','2018-06-09',3),('GN0001','S02','2018-05-03',1),('GN0001','S03','2018-04-07',1),('GN0001','S06','2018-06-12',2),
('GN0002','S02','2018-05-08',2),('GN0002','S05','2018-06-26',3),('GN0002','S06','2018-06-16',2),
('GN0003','S01','2018-07-10',2),('GN0003','S02','2018-07-08',2),('GN0003','S05','2018-06-01',2),('GN0003','S06','2018-07-01',2),
('GN0005','S05','2018-06-11',1),('GN0006','S03','2018-05-07',1),
('GN0007','S01','2018-06-09',1),('GN0007','S04','2018-06-08',1),('GN0007','S05','2018-06-09',1),
('GN0008','S02','2018-06-04',1),('GN0008','S06','2018-06-26',1);
`;

export const tableColumns: Record<string, string[]> = {
  Category: ["CategoryNO", "CategoryName", "Description"],
  Goods: ["GoodsNO", "SupplierNO", "CategoryNO", "GoodsName", "InPrice", "SalePrice", "Number", "ProductTime", "QGPeriod"],
  Supplier: ["SupplierNO", "SupplierName", "Address", "Telephone"],
  SaleBill: ["GoodsNO", "SNO", "HappenTime", "Number"],
  Student: ["SNO", "SName", "BirthYear", "Ssex", "college", "Major", "WeiXin"],
};
