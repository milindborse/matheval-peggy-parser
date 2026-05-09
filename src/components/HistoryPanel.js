import React from "react";

export default function HistoryPanel({ history, onLoad }) {
	return (
		<div className="card history-card">
			<div className="card-label">History</div>

			{!history || history.length === 0 ? (
				<div className="empty-state">
					<div className="empty-icon">🕘</div>
					<div>No previous calculations yet</div>
				</div>
			) : (
				<div className="history-list">
					{history.map((item, idx) => (
						<button
							key={`${item.expr}-${idx}`}
							className="history-item"
							onClick={() => onLoad(item)}
							title="Load this expression"
						>
							<div className="history-expr">{item.expr}</div>
							<div className="history-meta">
								<span className="history-result">= {formatValue(item.result)}</span>
								<span className="history-time">{formatTime(item.time)}</span>
							</div>
						</button>
					))}
				</div>
			)}
		</div>
	);
}

function formatValue(value) {
	if (typeof value !== "number") return String(value);
	if (Number.isInteger(value)) return String(value);
	return parseFloat(value.toPrecision(10)).toString();
}

function formatTime(time) {
	if (!time) return "";
	const date = new Date(time);
	if (Number.isNaN(date.getTime())) return "";
	return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
