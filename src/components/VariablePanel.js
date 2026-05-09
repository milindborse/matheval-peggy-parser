import React, { useState } from "react";

export default function VariablePanel({ variables, setVariables, onEval }) {
  const [newKey, setNewKey] = useState("");
  const [newVal, setNewVal] = useState("");

  const update = (key, val) => {
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setVariables(v => ({ ...v, [key]: num }));
      setTimeout(onEval, 0);
    }
  };

  const remove = (key) => {
    setVariables(v => { const n = { ...v }; delete n[key]; return n; });
    setTimeout(onEval, 0);
  };

  const add = () => {
    if (!newKey.trim() || isNaN(parseFloat(newVal))) return;
    setVariables(v => ({ ...v, [newKey.trim()]: parseFloat(newVal) }));
    setNewKey(""); setNewVal("");
    setTimeout(onEval, 0);
  };

  return (
    <div className="card var-card">
      <div className="card-label">Variables</div>
      <div className="var-list">
        {Object.entries(variables).map(([k, v]) => (
          <div key={k} className="var-row">
            <span className="var-name">{k}</span>
            <span className="var-eq">=</span>
            <input
              className="var-input"
              type="number"
              value={v}
              onChange={e => update(k, e.target.value)}
              step="any"
            />
            <button className="var-del" onClick={() => remove(k)}>×</button>
          </div>
        ))}
      </div>
      <div className="var-add-row">
        <input
          className="var-input var-name-input"
          placeholder="name"
          value={newKey}
          onChange={e => setNewKey(e.target.value)}
          onKeyDown={e => e.key === "Enter" && add()}
          maxLength={8}
        />
        <span className="var-eq">=</span>
        <input
          className="var-input"
          type="number"
          placeholder="value"
          value={newVal}
          onChange={e => setNewVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && add()}
        />
        <button className="var-add-btn" onClick={add}>+</button>
      </div>
    </div>
  );
}