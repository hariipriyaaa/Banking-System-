import React from "react";
import CategoryBadge from "./CategoryBadge";

function formatDate(ts) {
  const d = new Date(ts);
  return (
    d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }) +
    " · " +
    d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

function formatAmount(amount) {
  return "Rs." + amount.toLocaleString("en-IN", { minimumFractionDigits: 2 });
}

export default function TransactionTable({
  transactions,
  currentUserId,
  emptyMessage,
}) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📭</div>
        <p>{emptyMessage || "No transactions found."}</p>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Category</th>
            <th>From / To</th>
            <th>Date</th>
            <th style={{ textAlign: "right" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isOutgoing = tx.sender_id === currentUserId;
            const counterparty = isOutgoing
              ? tx.receiver_name
              : tx.sender_name;

            return (
              <tr key={tx.id}>
                <td>
                  {tx.description ? (
                    tx.description
                  ) : (
                    <span style={{ color: "var(--text-dim)" }}>—</span>
                  )}
                </td>
                <td>
                  <CategoryBadge category={tx.category} />
                </td>
                <td style={{ color: "var(--text-muted)", fontSize: "13px" }}>
                  {isOutgoing
                    ? `To: ${counterparty || "Unknown"}`
                    : `From: ${counterparty || "Unknown"}`}
                </td>
                <td
                  style={{ color: "var(--text-muted)", fontSize: "13px" }}
                >
                  {formatDate(tx.timestamp)}
                </td>
                <td style={{ textAlign: "right" }}>
                  <span className={isOutgoing ? "amount-out" : "amount-in"}>
                    {isOutgoing ? "- " : "+ "}
                    {formatAmount(tx.amount)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
