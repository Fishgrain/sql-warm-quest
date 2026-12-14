"use client";

import { useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { sql, MSSQL } from "@codemirror/lang-sql";
import {
  ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, CircleHelp, Code2,
  Database, Heart, Home as HomeIcon, Lightbulb, Play, RotateCcw, Send,
  Sparkles, Table2, TerminalSquare, Trophy,
} from "lucide-react";
import { allChallenges, modules, tableColumns, type Challenge } from "@/lib/course-labs";
import { getTablePreview, runChallenge, TSQL_COMPATIBILITY, type QueryResult, type RunOutcome } from "@/lib/sql-engine";

type ProgressState = { completed: string[]; attempts: Record<string, number>; favorites: string[]; lastChallenge?: string };
const STORAGE_KEY = "sql-warm-quest-progress-v2";
const emptyProgress: ProgressState = { completed: [], attempts: {}, favorites: [] };

function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(emptyProgress);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ProgressState>;
        setProgress({
          completed: Array.isArray(parsed.completed) ? parsed.completed : [],
          attempts: parsed.attempts ?? {},
          favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
          lastChallenge: parsed.lastChallenge,
        });
      }
    }
    catch { setProgress(emptyProgress); }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }, [progress, ready]);
  return { progress, setProgress };
}

export default function Home() {
  const { progress, setProgress } = useProgress();
  const [screen, setScreen] = useState<"home" | "lesson">("home");
  const [currentId, setCurrentId] = useState(allChallenges[0].id);

  const openChallenge = (id: string) => {
    setCurrentId(id); setScreen("lesson"); window.scrollTo({ top: 0, behavior: "smooth" });
    setProgress((value) => ({ ...value, lastChallenge: id }));
  };
  const resetProgress = () => {
    if (window.confirm("确定清空学习进度吗？已收藏的题目会保留。")) {
      setProgress((value) => ({ ...emptyProgress, favorites: value.favorites }));
    }
  };

  return (
    <div className="site-shell">
      <Header screen={screen} completed={progress.completed.length} onHome={() => setScreen("home")} />
      {screen === "home" ? <Dashboard progress={progress} onOpen={openChallenge} onReset={resetProgress} /> : (
        <LessonWorkspace challengeId={currentId} progress={progress} setProgress={setProgress} onOpen={openChallenge} onHome={() => setScreen("home")} />
      )}
      <footer className="site-footer">
        <span><Heart size={15} fill="currentColor" /> 在浏览器里安心练习，每次运行都会使用新的沙盒数据。</span>
        <span>SQL Server 2019 教学兼容层 · SQLite/WASM 沙盒 · 非完整 SQL Server 服务</span>
      </footer>
    </div>
  );
}

function Header({ screen, completed, onHome }: { screen: string; completed: number; onHome: () => void }) {
  return (
    <header className="topbar">
      <button className="brand" onClick={onHome} aria-label="返回首页">
        <span className="brand-mark"><Database size={21} /></span>
        <span><b>SQL 暖暖闯关</b><small>把每条语句慢慢写明白</small></span>
      </button>
      <nav className="topnav" aria-label="主导航">
        <button className={screen === "home" ? "active" : ""} onClick={onHome}><HomeIcon size={16} />学习地图</button>
        <span className="top-stat"><Trophy size={16} /> 已完成 {completed}/{allChallenges.length}</span>
      </nav>
    </header>
  );
}

function Dashboard({ progress, onOpen, onReset }: { progress: ProgressState; onOpen: (id: string) => void; onReset: () => void }) {
  const completed = new Set(progress.completed);
  const next = allChallenges.find((item) => !completed.has(item.id)) ?? allChallenges.at(-1)!;
  const percent = Math.round((completed.size / allChallenges.length) * 100);
  const favorites = progress.favorites
    .map((id) => allChallenges.find((item) => item.id === id))
    .filter((item): item is Challenge => Boolean(item));

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={15} /> 零基础 · {allChallenges.length} 个温暖小台阶</span>
          <h1>写下第一条 SQL，<br /><em>让数据回答你。</em></h1>
          <p>从表和字段出发，走过查询、视图、更新与 T-SQL。执行题使用 SQL Server 2019 教学兼容语法，并在浏览器 WASM 沙盒中运行。</p>
          <div className="hero-actions">
            <button className="primary-button" onClick={() => onOpen(progress.lastChallenge || next.id)}>{completed.size ? "继续上次学习" : "从第一关开始"}<ArrowRight size={18} /></button>
            <span className="save-note"><Check size={15} /> 进度已保存在本机</span>
          </div>
        </div>
        <div className="hero-visual" aria-label={`课程进度 ${percent}%`}>
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="progress-orb" style={{ "--progress": `${percent * 3.6}deg` } as React.CSSProperties}><div><strong>{percent}%</strong><span>课程进度</span></div></div>
          <div className="floating-chip chip-one"><Code2 size={17} /> SELECT</div>
          <div className="floating-chip chip-two"><Table2 size={17} /> JOIN</div>
          <div className="floating-chip chip-three"><Sparkles size={17} /> +1 关</div>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div><span className="section-kicker">LEARNING PATH</span><h2>实验二至实验五 · 四章闯关路线</h2></div>
          {completed.size > 0 && <button className="text-button" onClick={onReset}><RotateCcw size={15} /> 清空进度</button>}
        </div>
        <div className="module-grid">
          {modules.map((module, moduleIndex) => {
            const done = module.challenges.filter((item) => completed.has(item.id)).length;
            const firstOpen = module.challenges.find((item) => !completed.has(item.id)) ?? module.challenges[0];
            return (
              <article className="module-card" key={module.id} style={{ "--delay": `${moduleIndex * 60}ms` } as React.CSSProperties}>
                <div className="module-top"><span className="module-number">{module.number}</span><span className="module-icon">{module.icon}</span></div>
                <h3>{module.title}</h3><p>{module.subtitle}</p>
                <div className="lesson-dots" aria-label={`${done}/${module.challenges.length} 已完成`}>{module.challenges.map((challenge) => <span key={challenge.id} className={completed.has(challenge.id) ? "done" : ""} />)}</div>
                <div className="module-bottom"><span>{done}/{module.challenges.length} 关</span><button onClick={() => onOpen(firstOpen.id)} aria-label={`进入${module.title}`}><ChevronRight size={18} /></button></div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="favorites-section" aria-labelledby="favorites-title">
        <div className="section-heading">
          <div><span className="section-kicker">MY FAVORITES</span><h2 id="favorites-title">收藏名录</h2></div>
          <span className="favorites-count"><Heart size={15} fill="currentColor" /> {favorites.length} 道题</span>
        </div>
        {favorites.length ? (
          <div className="favorites-grid">
            {favorites.map((item) => {
              const module = modules.find((entry) => entry.id === item.moduleId)!;
              return (
                <article className="favorite-card" key={item.id}>
                  <span className="favorite-heart"><Heart size={17} fill="currentColor" /></span>
                  <div><small>{module.number} · {module.title}</small><h3>{item.title}</h3><p>{item.concept}</p></div>
                  <button className="secondary-button" onClick={() => onOpen(item.id)}>再次练习 <ArrowRight size={16} /></button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="favorites-empty"><Heart size={24} /><div><b>还没有收藏题目</b><p>进入任意关卡，点击题目右上角的“收藏本题”，它就会出现在这里。</p></div></div>
        )}
      </section>

      <section className="continue-card">
        <div className="continue-icon"><BookOpen size={24} /></div>
        <div><span>下一站</span><h3>{next.title}</h3><p>{next.concept}</p></div>
        <button className="secondary-button" onClick={() => onOpen(next.id)}>开始这一关 <ArrowRight size={17} /></button>
      </section>
    </main>
  );
}

function LessonWorkspace({ challengeId, progress, setProgress, onOpen, onHome }: {
  challengeId: string; progress: ProgressState; setProgress: React.Dispatch<React.SetStateAction<ProgressState>>;
  onOpen: (id: string) => void; onHome: () => void;
}) {
  const challenge = allChallenges.find((item) => item.id === challengeId) ?? allChallenges[0];
  const challengeIndex = allChallenges.findIndex((item) => item.id === challenge.id);
  const [code, setCode] = useState(challenge.starter);
  const [outcome, setOutcome] = useState<RunOutcome | null>(null);
  const [running, setRunning] = useState(false);
  const [activeTable, setActiveTable] = useState(challenge.tables[0]);
  const [previews, setPreviews] = useState<Record<string, QueryResult>>({});
  const attempts = progress.attempts[challenge.id] ?? 0;
  const solved = progress.completed.includes(challenge.id);
  const favorite = progress.favorites.includes(challenge.id);

  useEffect(() => {
    setCode(challenge.starter); setOutcome(null); setActiveTable(challenge.tables[0]);
    let cancelled = false;
    Promise.all(challenge.tables.map(async (table) => [table, await getTablePreview(table)] as const))
      .then((items) => { if (!cancelled) setPreviews(Object.fromEntries(items)); }).catch(() => setPreviews({}));
    return () => { cancelled = true; };
  }, [challenge]);

  const doRun = async (judge: boolean) => {
    setRunning(true);
    try {
      const result = await runChallenge(challenge, code, judge); setOutcome(result);
      if (judge) {
        if (result.passed) setProgress((value) => ({ ...value, completed: Array.from(new Set([...value.completed, challenge.id])), lastChallenge: challenge.id }));
        else setProgress((value) => ({ ...value, attempts: { ...value.attempts, [challenge.id]: (value.attempts[challenge.id] ?? 0) + 1 }, lastChallenge: challenge.id }));
      }
    } finally { setRunning(false); }
  };
  const reset = () => { setCode(challenge.starter); setOutcome(null); };
  const toggleFavorite = () => {
    setProgress((value) => ({
      ...value,
      favorites: value.favorites.includes(challenge.id)
        ? value.favorites.filter((id) => id !== challenge.id)
        : [...value.favorites, challenge.id],
    }));
  };
  const hintCount = Math.min(Math.max(attempts, 1), 3);
  const currentModule = modules.find((module) => module.id === challenge.moduleId)!;

  return (
    <main className="workspace-shell">
      <aside className="course-sidebar">
        <button className="back-home" onClick={onHome}><ArrowLeft size={16} /> 返回学习地图</button>
        <div className="side-progress"><span>总体进度</span><b>{progress.completed.length}/{allChallenges.length}</b><div><i style={{ width: `${progress.completed.length / allChallenges.length * 100}%` }} /></div></div>
        <div className="side-modules">
          {modules.map((module) => (
            <section key={module.id} className={module.id === challenge.moduleId ? "current" : ""}>
              <header><span>{module.number}</span><b>{module.title}</b></header>
              <div>{module.challenges.map((item) => (
                <button key={item.id} className={item.id === challenge.id ? "active" : ""} onClick={() => onOpen(item.id)}>
                  <span className={progress.completed.includes(item.id) ? "lesson-check done" : "lesson-check"}>{progress.completed.includes(item.id) ? <Check size={12} /> : module.challenges.indexOf(item) + 1}</span>
                  <em>{item.title}</em>
                </button>
              ))}</div>
            </section>
          ))}
        </div>
      </aside>

      <section className="lesson-main">
        <div className="lesson-breadcrumb"><span>{currentModule.number} · {currentModule.title}</span><span>第 {currentModule.challenges.indexOf(challenge) + 1} 关 / {currentModule.challenges.length}</span></div>
        <div className="lesson-title-row">
          <div><span className={`mode-badge ${challenge.mode}`}><TerminalSquare size={14} /> {challenge.eyebrow}</span><h1>{challenge.title}</h1><p>{challenge.concept}</p></div>
          <div className="lesson-title-actions">
            <button className={`favorite-button ${favorite ? "active" : ""}`} aria-pressed={favorite} onClick={toggleFavorite}>
              <Heart size={17} fill={favorite ? "currentColor" : "none"} /> {favorite ? "已收藏" : "收藏本题"}
            </button>
            {solved && <span className="solved-stamp"><Check size={17} /> 已通过</span>}
          </div>
        </div>

        <div className={`engine-disclosure ${challenge.mode}`}>
          <Database size={18} />
          <div>
            <b>{challenge.mode === "execute" ? "SQL Server 2019 教学兼容执行" : "SQL Server 2019 结构判定"}</b>
            <p>{challenge.mode === "execute"
              ? `你写的是 T-SQL 语法；浏览器会把课程支持的语法转换后交给 ${TSQL_COMPATIBILITY.runtime} 隔离执行。结果来自真实数据库运算，但不等同于完整 SQL Server 实例。`
              : "本关涉及浏览器数据库无法完整复现的 SQL Server 对象或流程，系统会检查必要语法节点并播放执行过程，不会伪装成真实 SQL Server 执行。"}</p>
          </div>
        </div>

        <div className="lesson-layout">
          <div className="lesson-column">
            <article className="knowledge-card"><div className="card-label"><BookOpen size={17} /> 知识卡</div><p>{challenge.lesson}</p><div className="syntax-box"><span>语法模板</span><code>{challenge.syntax}</code></div></article>
            <article className="task-card"><div className="card-label"><Sparkles size={17} /> 本关任务</div><p>{challenge.task}</p><div className="dataset-pills">{challenge.tables.map((table) => <span key={table}><Table2 size={13} /> {table}</span>)}</div></article>

            <article className="editor-card" onKeyDown={(event) => { if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); void doRun(false); } }}>
              <div className="editor-header"><div><Code2 size={17} /><b>SQL 编辑器</b><span>Ctrl + Enter 运行</span></div><button onClick={reset}><RotateCcw size={14} /> 重置</button></div>
              <CodeMirror value={code} height="280px" theme="light" extensions={[sql({ dialect: MSSQL })]} onChange={setCode} aria-label="SQL 代码编辑器" basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }} />
              <div className="editor-actions"><button className="run-button" disabled={running} onClick={() => void doRun(false)}><Play size={16} fill="currentColor" /> {running ? "运行中…" : "运行 SQL"}</button><button className="submit-button" disabled={running} onClick={() => void doRun(true)}><Send size={16} /> 提交判题</button></div>
            </article>

            {attempts > 0 && <article className="hint-card"><div className="card-label"><Lightbulb size={17} /> 分级提示</div>{challenge.hints.slice(0, hintCount).map((hint, index) => <p key={hint}><span>{index + 1}</span>{hint}</p>)}{attempts < 3 && <small>再尝试一下，新的提示会在下一次提交后出现。</small>}</article>}
            {(attempts >= 3 || solved) && <details className="solution-card"><summary><CircleHelp size={17} /> 查看参考答案与逐句解析 <ChevronRight size={16} /></summary><pre>{challenge.solution}</pre><ol>{challenge.explanation.map((line) => <li key={line}>{line}</li>)}</ol></details>}
          </div>

          <aside className="result-column">
            <article className={`result-card ${outcome?.passed ? "passed" : outcome && !outcome.ok ? "error" : ""}`}>
              <div className="card-label"><Play size={17} /> 运行与判题</div>
              {!outcome ? <div className="empty-result"><TerminalSquare size={28} /><b>准备好就运行看看</b><p>这里会展示数据结果、错误位置或结构检查过程。</p></div> : <>
                <div className="outcome-message"><span>{outcome.passed ? <Check size={18} /> : outcome.ok ? <CircleHelp size={18} /> : <Code2 size={18} />}</span><div><b>{outcome.message}</b>{outcome.detail && <p>{outcome.detail}</p>}</div></div>
                {outcome.result && outcome.result.columns.length > 0 && <ResultTable result={outcome.result} />}
                {outcome.simulation && <div className="simulation"><span>结构模拟</span>{outcome.simulation.map((step, index) => <div key={step}><i>{index + 1}</i><p>{step}</p></div>)}</div>}
              </>}
            </article>

            <article className="data-card">
              <div className="card-label"><Database size={17} /> SupperMarket 数据</div>
              <div className="table-tabs">{challenge.tables.map((table) => <button className={activeTable === table ? "active" : ""} onClick={() => setActiveTable(table)} key={table}>{table}</button>)}</div>
              <div className="schema-line"><b>字段</b><span>{tableColumns[activeTable]?.join(" · ")}</span></div>
              {previews[activeTable] ? <ResultTable result={previews[activeTable]} compact /> : <div className="table-loading">正在准备沙盒数据…</div>}
              <small>显示前 8 行 · 每次运行都会从原始数据重新开始</small>
            </article>
          </aside>
        </div>

        <div className="lesson-nav"><button disabled={challengeIndex === 0} onClick={() => onOpen(allChallenges[challengeIndex - 1].id)}><ArrowLeft size={17} /> 上一关</button><span>{challengeIndex + 1} / {allChallenges.length}</span><button disabled={challengeIndex === allChallenges.length - 1} onClick={() => onOpen(allChallenges[challengeIndex + 1].id)}>下一关 <ArrowRight size={17} /></button></div>
      </section>
    </main>
  );
}

function ResultTable({ result, compact = false }: { result: QueryResult; compact?: boolean }) {
  const visibleRows = compact ? result.values.slice(0, 8) : result.values.slice(0, 50);
  return (
    <div className={`result-table-wrap ${compact ? "compact" : ""}`}>
      <table><thead><tr>{result.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{visibleRows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={`${rowIndex}-${columnIndex}`}>{value === null ? <em>NULL</em> : String(value)}</td>)}</tr>)}</tbody></table>
      {!visibleRows.length && <div className="no-rows">查询成功，但结果为空。</div>}
    </div>
  );
}
