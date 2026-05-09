import React, { useState, useEffect } from "react";
import { evalExpression } from "../parser/evaluator";

function getSteps(node, vars, steps = []) {
  if (!node) return steps;

  switch (node.type) {
    case "Number":
      steps.push({ expr: String(node.value), result: node.value, note: "Literal number", type: "number" });
      break;
    case "Variable": {
      const v = { pi: Math.PI, e: Math.E, phi: 1.618, tau: 2 * Math.PI, ...vars }[node.name];
      steps.push({ expr: node.name, result: v ?? "?", note: `Variable lookup`, type: "variable" });
      break;
    }
    case "UnaryOp": {
      getSteps(node.value, vars, steps);
      const val = steps[steps.length - 1]?.result;
      const res = node.op === "-" ? -val : val;
      steps.push({ expr: `${node.op}(${val})`, result: res, note: "Unary negation", type: "unary" });
      break;
    }
    case "Group":
      getSteps(node.value, vars, steps);
      break;
    case "BinaryOp": {
      getSteps(node.left, vars, steps);
      const l = steps[steps.length - 1]?.result;
      getSteps(node.right, vars, steps);
      const r = steps[steps.length - 1]?.result;
      let res;
      switch (node.op) {
        case "+": res = l + r; break;
        case "-": res = l - r; break;
        case "*": res = l * r; break;
        case "/": res = r !== 0 ? l / r : NaN; break;
        case "^": res = Math.pow(l, r); break;
        case "%": res = l % r; break;
        default: res = NaN;
      }
      steps.push({ expr: `${fmt(l)} ${node.op} ${fmt(r)}`, result: res, note: `Apply operator "${node.op}"`, type: "binary" });
      break;
    }
    case "FunctionCall": {
      const argVals = [];
      node.args.forEach(a => {
        getSteps(a, vars, steps);
        argVals.push(steps[steps.length - 1]?.result);
      });
      const fnMap = {
        sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt,
        log: Math.log10, log2: Math.log2, abs: Math.abs, ceil: Math.ceil,
        floor: Math.floor, round: Math.round, exp: Math.exp,
        max: Math.max, min: Math.min,
      };
      const res = fnMap[node.name]?.(...argVals) ?? NaN;
      steps.push({ expr: `${node.name}(${argVals.map(fmt).join(", ")})`, result: res, note: `Call function ${node.name}()`, type: "func" });
      break;
    }
    default: break;
  }
  return steps;
}

function fmt(v) {
  if (typeof v !== "number") return String(v);
  if (Number.isInteger(v)) return String(v);
  return parseFloat(v.toPrecision(6)).toString();
}

const STEP_COLORS = {
  number: { bg: "#FFF7ED", border: "#FB923C", badge: "#FED7AA", badgeText: "#9A3412" },
  variable: { bg: "#FDF4FF", border: "#C084FC", badge: "#E9D5FF", badgeText: "#6B21A8" },
  binary: { bg: "#EEF2FF", border: "#818CF8", badge: "#C7D2FE", badgeText: "#3730A3" },
  func: { bg: "#ECFDF5", border: "#34D399", badge: "#A7F3D0", badgeText: "#065F46" },
  unary: { bg: "#FFF1F2", border: "#FB7185", badge: "#FFE4E6", badgeText: "#9F1239" },
};

export default function StepsPanel({ expr, variables }) {
  const [steps, setSteps] = useState([]);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (!expr.trim()) { setSteps([]); return; }
    try {
      const { ast } = evalExpression(expr, variables);
      const s = getSteps(ast, variables);
      setSteps(s);
      setError(null);
      setVisible(0);
      let i = 0;
      const timer = setInterval(() => {
        i++;
        setVisible(i);
        if (i >= s.length) clearInterval(timer);
      }, 120);
      return () => clearInterval(timer);
    } catch (e) {
      setError(e.message);
      setSteps([]);
    }
  }, [expr, variables]);

  if (error) return <div className="steps-error">⚠ {error}</div>;
  if (!steps.length) return <div className="empty-state"><div className="empty-icon">📋</div><div>Enter an expression to see evaluation steps</div></div>;

  return (
    <div className="steps-panel">
      <div className="steps-intro">Peggy parses the expression and the evaluator walks the AST bottom-up:</div>
      <div className="steps-list">
        {steps.map((step, i) => {
          const col = STEP_COLORS[step.type] || STEP_COLORS.binary;
          const isVisible = i < visible;
          return (
            <div
              key={i}
              className={`step-row ${isVisible ? "step-show" : "step-hide"}`}
              style={{ borderColor: col.border, background: col.bg, transitionDelay: `${i * 0.08}s` }}
            >
              <span className="step-num" style={{ background: col.badge, color: col.badgeText }}>
                {i + 1}
              </span>
              <span className="step-note" style={{ color: col.badgeText }}>{step.note}</span>
              <span className="step-expr">{step.expr}</span>
              <span className="step-arrow">→</span>
              <span className="step-result">{fmt(step.result)}</span>
            </div>
          );
        })}
      </div>
      {visible >= steps.length && steps.length > 0 && (
        <div className="steps-final">
          Final result: <strong>{fmt(steps[steps.length - 1]?.result)}</strong>
        </div>
      )}
    </div>
  );
}