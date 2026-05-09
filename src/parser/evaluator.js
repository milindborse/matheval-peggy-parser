import { parse } from "./mathParser.js";

const FUNCTIONS = {
  sin: (x) => Math.sin(x),
  cos: (x) => Math.cos(x),
  tan: (x) => Math.tan(x),
  sqrt: (x) => Math.sqrt(x),
  log: (x) => Math.log10(x),
  log2: (x) => Math.log2(x),
  abs: (x) => Math.abs(x),
  ceil: (x) => Math.ceil(x),
  floor: (x) => Math.floor(x),
  round: (x) => Math.round(x),
  exp: (x) => Math.exp(x),
  max: (...args) => Math.max(...args),
  min: (...args) => Math.min(...args),
};

const CONSTANTS = {
  pi: Math.PI,
  e: Math.E,
  phi: 1.6180339887,
  tau: 2 * Math.PI,
};

function evaluate(node, vars = {}) {
  const env = { ...CONSTANTS, ...vars };
  switch (node.type) {
    case "Number":
      return node.value;
    case "Variable": {
      const v = env[node.name];
      if (v === undefined) throw new Error(`Unknown variable: "${node.name}"`);
      return v;
    }
    case "Group":
      return evaluate(node.value, env);
    case "UnaryOp":
      return node.op === "-" ? -evaluate(node.value, env) : evaluate(node.value, env);
    case "BinaryOp": {
      const l = evaluate(node.left, env);
      const r = evaluate(node.right, env);
      switch (node.op) {
        case "+": return l + r;
        case "-": return l - r;
        case "*": return l * r;
        case "/":
          if (r === 0) throw new Error("Division by zero");
          return l / r;
        case "%": return l % r;
        case "^": return Math.pow(l, r);
        default: throw new Error(`Unknown operator: ${node.op}`);
      }
    }
    case "FunctionCall": {
      const fn = FUNCTIONS[node.name];
      if (!fn) throw new Error(`Unknown function: ${node.name}`);
      const args = node.args.map((a) => evaluate(a, env));
      return fn(...args);
    }
    default:
      throw new Error(`Unknown node type: ${node.type}`);
  }
}

export function evalExpression(expr, vars = {}) {
  const ast = parse(expr.trim());
  const result = evaluate(ast, vars);
  return { ast, result };
}

export function getASTNodes(node, depth = 0, id = { count: 0 }) {
  const myId = id.count++;
  const base = { id: myId, depth, node };
  const children = [];

  if (node.type === "BinaryOp") {
    children.push(...getASTNodes(node.left, depth + 1, id));
    children.push(...getASTNodes(node.right, depth + 1, id));
  } else if (node.type === "UnaryOp" || node.type === "Group") {
    children.push(...getASTNodes(node.value || node.value, depth + 1, id));
  } else if (node.type === "FunctionCall") {
    node.args.forEach((a) => children.push(...getASTNodes(a, depth + 1, id)));
  }

  return [base, ...children];
}

export function getNodeLabel(node) {
  switch (node.type) {
    case "Number": return String(node.value);
    case "Variable": return node.name;
    case "BinaryOp": return node.op;
    case "UnaryOp": return `-`;
    case "Group": return "( )";
    case "FunctionCall": return `${node.name}()`;
    default: return "?";
  }
}

export function buildTree(node, id = { count: 0 }) {
  const myId = id.count++;
  const base = { id: myId, label: getNodeLabel(node), type: node.type, children: [] };
  if (node.type === "BinaryOp") {
    base.children.push(buildTree(node.left, id));
    base.children.push(buildTree(node.right, id));
  } else if (node.type === "UnaryOp") {
    base.children.push(buildTree(node.value, id));
  } else if (node.type === "Group") {
    base.children.push(buildTree(node.value, id));
  } else if (node.type === "FunctionCall") {
    node.args.forEach((a) => base.children.push(buildTree(a, id)));
  }
  return base;
}

export { FUNCTIONS, CONSTANTS };