import React, { useState, useCallback, useRef, useEffect } from "react";
import { evalExpression, buildTree } from "./parser/evaluator";
import * as ASTTreeModule from "./components/ASTTree";
import * as HistoryPanelModule from "./components/HistoryPanel";
import * as VariablePanelModule from "./components/VariablePanel";
import * as StepsPanelModule from "./components/StepsPanel";
import "./App.css";

function resolveComponent(moduleExports, fallbackName) {
  const candidate =
    moduleExports?.default ||
    moduleExports?.[fallbackName] ||
    moduleExports;

  if (typeof candidate === "function" || typeof candidate === "string") {
    return candidate;
  }

  return function InvalidComponent() {
    return (
      <div className="steps-error">
        Component import error: {fallbackName}
      </div>
    );
  };
}

const ASTTree = resolveComponent(ASTTreeModule, "ASTTree");
const HistoryPanel = resolveComponent(HistoryPanelModule, "HistoryPanel");
const VariablePanel = resolveComponent(VariablePanelModule, "VariablePanel");
const StepsPanel = resolveComponent(StepsPanelModule, "StepsPanel");

const TEAM_MEMBERS = [
  "Meet Agrawal",
  "Atmaja Howal",
  "Shreya Sonone",
  "Milind Borse",
];

const EXAMPLES = [
  { label: "Quadratic", expr: "(-3 + sqrt(9 - 4*2*1)) / (2*2)" },
  { label: "Trig", expr: "sin(pi/6) + cos(pi/3)" },
  { label: "Compound", expr: "2^10 - log(1000)" },
  { label: "Variables", expr: "a^2 + b^2", vars: { a: 3, b: 4 } },
  { label: "Nested fn", expr: "sqrt(abs(-16)) + floor(3.9)" },
  { label: "Golden ratio", expr: "(1 + sqrt(5)) / 2" },
];

function InfoPanel() {
  return (
    <div className="info-panel">
      <h3>How MathEval Works</h3>
      <div className="pipeline">
        {[
          { step: "1", color: "blue", title: "Tokenisation", desc: "Peggy.js lexer breaks the input string into tokens — numbers, operators, identifiers, parentheses." },
          { step: "2", color: "green", title: "Parsing (PEG Grammar)", desc: "The grammar rules parse tokens into an Abstract Syntax Tree respecting operator precedence: ^ > * / > + -." },
          { step: "3", color: "orange", title: "AST Construction", desc: "Each grammar rule returns a node object: BinaryOp, UnaryOp, FunctionCall, Variable, or Number." },
          { step: "4", color: "violet", title: "Tree Walking Evaluation", desc: "The evaluator recursively visits every node, resolving variables and calling built-in math functions." },
          { step: "5", color: "teal", title: "Result", desc: "The root node resolves to a final numeric value, displayed with full precision." },
        ].map(s => (
          <div key={s.step} className={`pipeline-step c-${s.color}`}>
            <div className="pipeline-num">{s.step}</div>
            <div>
              <div className="pipeline-title">{s.title}</div>
              <div className="pipeline-desc">{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="info-functions">
        <div className="info-section-title">Supported Functions</div>
        <div className="fn-grid">
          {["sin(x)", "cos(x)", "tan(x)", "sqrt(x)", "log(x)", "log2(x)", "abs(x)", "ceil(x)", "floor(x)", "round(x)", "exp(x)", "max(a,b)", "min(a,b)"].map(f => (
            <span key={f} className="fn-chip">{f}</span>
          ))}
        </div>
        <div className="info-section-title" style={{marginTop:16}}>Built-in Constants</div>
        <div className="fn-grid">
          {[["pi", "3.14159…"], ["e", "2.71828…"], ["phi", "1.61803…"], ["tau", "6.28318…"]].map(([k, v]) => (
            <span key={k} className="fn-chip const-chip"><b>{k}</b> = {v}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function HomePage({ onTryNow }) {
  return (
    <div className="app home-app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">∑</span>
            <div>
              <div className="logo-title">MathEval</div>
              <div className="logo-sub">Expression Parser · Powered by Peggy.js</div>
            </div>
          </div>
          <div className="header-badges">
            <span className="hbadge blue">Peggy.js</span>
            <span className="hbadge green">AST Visualiser</span>
            <span className="hbadge violet">Live Eval</span>
          </div>
        </div>
      </header>

      <main className="home-main">
        <section className="home-hero card">
          <div className="home-kicker">Welcome</div>
          <h1>Understand Math Parsing Visually</h1>
          <p>
            MathEval is an interactive project that parses math expressions,
            builds an AST, and evaluates each node step-by-step so learners can
            see how compilers and interpreters think.
          </p>
          <div className="home-cta-row">
            <button className="eval-btn home-cta" onClick={onTryNow}>
              Try Now
            </button>
            <span className="home-cta-note">Opens the full working evaluator</span>
          </div>
        </section>

        <section className="home-grid">
          <article className="card">
            <div className="card-label">Project Overview</div>
            <p className="home-text">
              The app uses <strong>Peggy.js</strong> to convert raw input into a
              structured Abstract Syntax Tree. This makes precedence handling,
              nested functions, constants, and variables reliable and easy to extend.
            </p>
            <div className="fn-grid" style={{ marginTop: 14 }}>
              {["PEG Grammar", "AST Builder", "Tree Walker", "Live Result", "History", "Variable Editor"].map((item) => (
                <span key={item} className="fn-chip">{item}</span>
              ))}
            </div>
          </article>

          <article className="card">
            <div className="card-label">How Peggy.js Helps</div>
            <div className="pipeline">
              {[
                {
                  step: "1",
                  color: "blue",
                  title: "Grammar Rules",
                  desc: "You define operators, function calls, numbers, variables, and grouping in one readable grammar.",
                },
                {
                  step: "2",
                  color: "green",
                  title: "AST Generation",
                  desc: "Peggy executes rule actions to produce structured nodes for BinaryOp, UnaryOp, FunctionCall, Variable, and Number.",
                },
                {
                  step: "3",
                  color: "teal",
                  title: "Safe Evaluation",
                  desc: "The evaluator walks the AST recursively to compute final output with predictable precedence and behavior.",
                },
              ].map((s) => (
                <div key={s.step} className={`pipeline-step c-${s.color}`}>
                  <div className="pipeline-num">{s.step}</div>
                  <div>
                    <div className="pipeline-title">{s.title}</div>
                    <div className="pipeline-desc">{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="card team-card">
          <div className="card-label">Team</div>
          <p className="home-text">Built by:</p>
          <div className="team-list">
            {TEAM_MEMBERS.map((name) => (
              <span key={name} className="team-chip">{name}</span>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function MainApp() {
  const [input, setInput] = useState("2^10 - log(1000)");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [ast, setAst] = useState(null);
  const [history, setHistory] = useState([]);
  const [variables, setVariables] = useState({ a: 3, b: 4, x: 2 });
  const [activeTab, setActiveTab] = useState("tree");
  const [animKey, setAnimKey] = useState(0);
  const inputRef = useRef();

  const evaluate = useCallback((expr, vars) => {
    if (!expr.trim()) { setResult(null); setError(null); setAst(null); return; }
    try {
      const { ast: parsedAst, result: res } = evalExpression(expr, vars || variables);
      setResult(res);
      setAst(buildTree(parsedAst));
      setError(null);
      setAnimKey(k => k + 1);
      setHistory(h => [{ expr, result: res, vars: vars || variables, time: new Date() }, ...h.slice(0, 19)]);
    } catch (e) {
      setError(e.message);
      setResult(null);
      setAst(null);
    }
  }, [variables]);

  useEffect(() => { evaluate(input); }, []);

  const handleKey = (e) => { if (e.key === "Enter") evaluate(input); };

  const loadExample = (ex) => {
    setInput(ex.expr);
    if (ex.vars) setVariables(v => ({ ...v, ...ex.vars }));
    setTimeout(() => evaluate(ex.expr, ex.vars ? { ...variables, ...ex.vars } : variables), 0);
  };

  const insertSymbol = (sym) => {
    const el = inputRef.current;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newVal = input.slice(0, start) + sym + input.slice(end);
    setInput(newVal);
    setTimeout(() => { el.focus(); el.setSelectionRange(start + sym.length, start + sym.length); }, 0);
  };

  const formatted = result !== null
    ? (Number.isInteger(result) ? result.toString() : parseFloat(result.toPrecision(10)).toString())
    : null;

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">∑</span>
            <div>
              <div className="logo-title">MathEval</div>
              <div className="logo-sub">Expression Parser · Powered by Peggy.js</div>
            </div>
          </div>
          <div className="header-badges">
            <span className="hbadge blue">Peggy.js</span>
            <span className="hbadge green">AST Visualiser</span>
            <span className="hbadge violet">Live Eval</span>
          </div>
        </div>
      </header>

      <main className="main">
        {/* Left column */}
        <div className="left-col">
          {/* Input card */}
          <div className="card input-card">
            <div className="card-label">Expression</div>
            <div className="input-row">
              <input
                ref={inputRef}
                className={`expr-input ${error ? "err" : result !== null ? "ok" : ""}`}
                value={input}
                onChange={e => { setInput(e.target.value); evaluate(e.target.value); }}
                onKeyDown={handleKey}
                placeholder="Type an expression… e.g. sin(pi/4) * 2^3"
                spellCheck={false}
                autoComplete="off"
              />
              <button className="eval-btn" onClick={() => evaluate(input)}>
                <span>=</span>
              </button>
            </div>

            {/* Symbol bar */}
            <div className="symbol-bar">
              {["π", "e", "φ", "^", "√", "sin(", "cos(", "tan(", "log(", "sqrt(", "abs(", "max(", "min(", "(", ")"].map(s => (
                <button key={s} className="sym-btn" onClick={() => insertSymbol(s === "π" ? "pi" : s === "φ" ? "phi" : s)}>{s}</button>
              ))}
            </div>

            {/* Result */}
            <div className={`result-box ${result !== null ? "show" : ""} ${error ? "error-box show" : ""}`} key={animKey}>
              {error
                ? <div className="result-error"><span className="err-icon">⚠</span>{error}</div>
                : result !== null
                  ? <div className="result-value">
                      <span className="result-eq">=</span>
                      <span className="result-num">{formatted}</span>
                      {result !== null && <span className="result-approx">≈ {parseFloat(result.toFixed(6))}</span>}
                    </div>
                  : null
              }
            </div>

            {/* Examples */}
            <div className="examples-row">
              <span className="examples-label">Try:</span>
              {EXAMPLES.map(ex => (
                <button key={ex.label} className="example-btn" onClick={() => loadExample(ex)}>{ex.label}</button>
              ))}
            </div>
          </div>

          {/* Variables */}
          <VariablePanel variables={variables} setVariables={setVariables} onEval={() => evaluate(input)} />

          {/* History */}
          <HistoryPanel history={history} onLoad={(h) => { setInput(h.expr); evaluate(h.expr, h.vars); }} />
        </div>

        {/* Right column */}
        <div className="right-col">
          <div className="card ast-card">
            <div className="tabs">
              <button className={`tab ${activeTab === "tree" ? "active" : ""}`} onClick={() => setActiveTab("tree")}>
                AST Tree
              </button>
              <button className={`tab ${activeTab === "steps" ? "active" : ""}`} onClick={() => setActiveTab("steps")}>
                Eval Steps
              </button>
              <button className={`tab ${activeTab === "info" ? "active" : ""}`} onClick={() => setActiveTab("info")}>
                How It Works
              </button>
            </div>

            <div className="tab-content">
              {activeTab === "tree" && (
                ast
                  ? <ASTTree tree={ast} key={animKey} />
                  : <div className="empty-state">
                      <div className="empty-icon">🌳</div>
                      <div>Enter an expression to see the Abstract Syntax Tree</div>
                    </div>
              )}
              {activeTab === "steps" && (
                <StepsPanel expr={input} variables={variables} key={animKey} />
              )}
              {activeTab === "info" && <InfoPanel />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(() =>
    window.location.hash === "#app" ? "app" : "home"
  );

  useEffect(() => {
    const syncRoute = () => {
      setRoute(window.location.hash === "#app" ? "app" : "home");
    };
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  const goToApp = useCallback(() => {
    window.location.hash = "app";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return route === "app" ? <MainApp /> : <HomePage onTryNow={goToApp} />;
}

