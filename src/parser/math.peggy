// math.peggy — Full math expression grammar
// Supports: +, -, *, /, ^, %, unary minus, parentheses,
//           named variables, built-in functions (sin, cos, tan, sqrt, log, abs, ceil, floor, round, max, min)

Expression
  = head:Term tail:(_ ("+" / "-") _ Term)* {
      return tail.reduce(function(acc, item) {
        return { type: "BinaryOp", op: item[1], left: acc, right: item[3] };
      }, head);
    }

Term
  = head:Exponent tail:(_ ("*" / "/" / "%") _ Exponent)* {
      return tail.reduce(function(acc, item) {
        return { type: "BinaryOp", op: item[1], left: acc, right: item[3] };
      }, head);
    }

Exponent
  = base:Unary _ "^" _ exp:Exponent {
      return { type: "BinaryOp", op: "^", left: base, right: exp };
    }
  / Unary

Unary
  = "-" _ val:Primary { return { type: "UnaryOp", op: "-", value: val }; }
  / "+" _ val:Primary { return val; }
  / Primary

Primary
  = FunctionCall
  / "(" _ expr:Expression _ ")" { return { type: "Group", value: expr }; }
  / Number
  / Variable

FunctionCall
  = name:FuncName _ "(" _ args:ArgList _ ")" {
      return { type: "FunctionCall", name, args };
    }

ArgList
  = head:Expression tail:(_ "," _ Expression)* {
      return [head, ...tail.map(function(x){ return x[3]; })];
    }
  / "" { return []; }

FuncName
  = ("sin" / "cos" / "tan" / "sqrt" / "log" / "log2" / "abs" / "ceil" / "floor" / "round" / "max" / "min" / "exp") {
      return text();
    }

Variable
  = [a-zA-Z_][a-zA-Z0-9_]* {
      return { type: "Variable", name: text() };
    }

Number
  = [0-9]+ ("." [0-9]+)? ([eE] [+-]? [0-9]+)? {
      return { type: "Number", value: parseFloat(text()) };
    }

_ "whitespace"
  = [ \t\n\r]*
