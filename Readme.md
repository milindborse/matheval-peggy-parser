# MathEval

MathEval is a React-based interactive math expression evaluator that uses Peggy.js to parse expressions into an AST (Abstract Syntax Tree), then evaluates the AST and visualizes both the tree and evaluation steps.

This project is designed for:
- Learning parsing and AST concepts visually
- Demonstrating PEG grammar in real UI
- Showing how expression evaluation works from syntax to numeric result

## 1) Project Highlights

- Onboarding/Home page with project overview and team section
- Try Now flow to open the full evaluator page
- Real-time expression evaluation while typing
- AST visualization with animated nodes and edges
- Step-by-step execution panel
- Variable editor for custom values
- Expression history (latest 20)
- Built-in math functions and constants
- Responsive UI

## 2) Team

- Meet Agrawal
- Atmaja Howal
- Shreya Sonone
- Milind Borse

## 3) Tech Stack

- Frontend: React 18
- Parser generator: Peggy 4
- Build toolchain: react-scripts 5 (Create React App setup)

Key packages from package.json:
- react
- react-dom
- react-scripts
- peggy
- ajv
- framer-motion

Note:
- Current code does not require any backend.
- No API keys are required.

## 4) Application Flow

MathEval has two UI states in the same app:

1. Home/Onboarding page
2. Main evaluator page

Routing behavior:
- Default route opens Home page.
- Clicking Try Now sets URL hash to #app.
- Hash change switches UI to evaluator page.

High-level processing pipeline in evaluator:

1. User enters expression
2. Expression is parsed by Peggy-generated parser
3. Parser returns AST nodes
4. Evaluator recursively computes result
5. UI updates:
- Result card
- AST Tree tab
- Eval Steps tab
- History and variable-aware recalculation

## 5) Supported Expression Features

### Operators

- Addition: +
- Subtraction: -
- Multiplication: *
- Division: /
- Modulo: %
- Power: ^
- Unary plus/minus
- Parentheses

### Operator Precedence

From higher to lower:

1. Exponentiation (^)
2. Multiplication / Division / Modulo (* / %)
3. Addition / Subtraction (+ -)

Exponentiation is right-associative due to grammar recursion.

### Built-in Functions

- sin(x)
- cos(x)
- tan(x)
- sqrt(x)
- log(x) as base-10 log
- log2(x)
- abs(x)
- ceil(x)
- floor(x)
- round(x)
- exp(x)
- max(a, b, ...)
- min(a, b, ...)

### Built-in Constants

- pi
- e
- phi
- tau

### Variables

- User-defined named variables supported (example: a, b, x)
- Variables are merged with constants at runtime
- Unknown variable throws explicit error

### Number Formats

- Integers
- Decimals
- Scientific notation (supported by grammar)

## 6) Parser Grammar Details (Peggy)

Grammar source:
- src/parser/math.peggy

Core grammar rules:
- Expression
- Term
- Exponent
- Unary
- Primary
- FunctionCall
- ArgList
- Variable
- Number

AST node types produced by grammar/actions:
- Number
- Variable
- Group
- UnaryOp
- BinaryOp
- FunctionCall

Parser output module:
- src/parser/mathParser.js

Important:
- src/parser/mathParser.js is generated file.
- Do not hand-edit generated code.

## 7) Evaluation Engine Details

Evaluator source:
- src/parser/evaluator.js

Main exports:
- evalExpression(expr, vars)
- buildTree(node)
- getNodeLabel(node)
- getASTNodes(node)

Evaluation behavior:
- Parses trimmed input
- Recursively evaluates AST
- Resolves constants + user variables via merged environment
- Throws clear runtime errors for:
- Unknown variable
- Unknown function
- Unknown operator/node
- Division by zero

Result formatting:
- Integer values shown directly
- Floating values shortened using precision formatting for display

## 8) UI and Component Architecture

### Entry and Main Container

- src/index.js mounts App
- src/App.js controls:
- Home page
- Main evaluator page
- Tab state and app-level state

### Main Components

- src/components/ASTTree.js
- Renders tree as SVG
- Node and edge animations
- Dynamic tree bounds calculation
- Auto-centering logic for wide trees
- Scroll support for large trees

- src/components/StepsPanel.js
- Builds ordered evaluation steps from AST
- Animated reveal of step rows
- Final result summary

- src/components/VariablePanel.js
- Edit existing variables
- Add/delete variables
- Triggers reevaluation

- src/components/HistoryPanel.js
- Stores and displays recent evaluations
- Click history item to reload expression + variables

### Tabs in Evaluator

- AST Tree
- Eval Steps
- How It Works

### Home/Onboarding Content

- Project overview
- Peggy.js explanation
- Try Now CTA
- Team section

## 9) State Management Summary

App-level states include:
- input expression
- result
- error message
- ast
- history list
- variables map
- active tab
- animation key
- route mode (home/app via hash)

Reevaluation is triggered by:
- typing in expression input
- pressing Enter
- clicking evaluate button
- changing variables
- selecting examples
- selecting history items

## 10) Example Inputs Included in UI

- Quadratic: (-3 + sqrt(9 - 4*2*1)) / (2*2)
- Trig: sin(pi/6) + cos(pi/3)
- Compound: 2^10 - log(1000)
- Variables: a^2 + b^2 with a=3, b=4
- Nested functions: sqrt(abs(-16)) + floor(3.9)
- Golden ratio: (1 + sqrt(5)) / 2

## 11) Folder Structure

```text
matheval/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── ASTTree.js
│   │   ├── HistoryPanel.js
│   │   ├── StepsPanel.js
│   │   └── VariablePanel.js
│   ├── parser/
│   │   ├── evaluator.js
│   │   ├── math.peggy
│   │   └── mathParser.js (generated)
│   ├── App.css
│   ├── App.js
│   └── index.js
├── package.json
└── Readme.md
```

## 12) Setup, Run, and Build

Prerequisites:
- Node.js 18+ recommended
- npm

Install dependencies:

```bash
npm install
```

Run dev server:

```bash
npm start
```

Production build:

```bash
npm run build
```

## 13) Regenerating Parser After Grammar Changes

Whenever you edit src/parser/math.peggy, regenerate parser:

```bash
npx peggy --format es --output src/parser/mathParser.js src/parser/math.peggy
```

Then run app/build again:

```bash
npm start
# or
npm run build
```

## 14) Error Handling and Troubleshooting

### A) parse is not a function

Cause:
- src/parser/mathParser.js missing/empty or not generated correctly.

Fix:
1. Regenerate parser with Peggy command above.
2. Restart dev server.

### B) Element type is invalid (React component error)

Cause:
- Import/export mismatch in component modules.

Fix:
1. Ensure component files export valid React components.
2. Verify imports in src/App.js.
3. Restart after hot-reload mismatch.

### C) AST appears clipped for larger formulas

Current behavior:
- ASTTree computes bounds and auto-centers large trees.
- Scroll container supports oversized trees.

If still clipped:
1. Refresh browser.
2. Verify latest src/components/ASTTree.js is running.

## 15) Current Known Limitations

- No persistence to localStorage/database (history resets on refresh)
- No unit/integration test suite currently included
- Limited unary/binary operator set to implemented grammar
- UI is optimized for educational visualization, not symbolic algebra

## 16) Suggested Future Enhancements

- Add automated tests for parser/evaluator
- Add keyboard shortcuts and accessibility improvements
- Save history and variables in localStorage
- Export AST as JSON / image
- Add additional functions (ln, asin, acos, atan, factorial)
- Add syntax highlighting in input
- Add AST zoom controls and mini-map

## 17) PPT-Ready Explanation (Quick Copy Section)

Use this short storyline in presentation:

1. Problem: Students use calculators but cannot see how expression evaluation works internally.
2. Approach: Use Peggy.js grammar to parse expression text into AST nodes.
3. Processing: Walk AST recursively and evaluate each operation/function.
4. Visualization: Show AST structure and animated step-by-step execution.
5. Value: Bridges theory (compilers/parsers) and practical math computation in one interactive UI.

## 18) License / Usage

No explicit license file is currently included in this repository.
Add a LICENSE file if you plan to distribute publicly.