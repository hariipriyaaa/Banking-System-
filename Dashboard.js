import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import TransactionTable from "../components/transactions/TransactionTable";

export default function Dashboard() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [txRes, insightsRes] = await Promise.all([
          api.get("/api/transactions/history?limit=5"),
          api.get("/api/ai/insights"),
        ]);
        setTransactions(txRes.data);
        setInsights(insightsRes.data);
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalSpent = insights
    ? Object.values(insights.category_totals).reduce((a, b) => a + b, 0)
    : 0;

  const topCategory =
    insights && Object.keys(insights.category_totals).length > 0
      ? Object.entries(insights.category_totals).sort(
          (a, b) => b[1] - a[1]
        )[0]
      : null;

  return (
    <div>
      {/* Header */}
      <div className="section-header">
        <div>
          <div className="section-title">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </div>
          <div className="section-sub">
            Here's what's happening with your money today.
          </div>
        </div>
        <Link to="/transfer" className="btn btn-primary">
          + New Transfer
        </Link>
      </div>

      {/* Stats Row */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Current Balance</div>
          <div className="stat-value green">
            Rs.{" "}
            {user?.balance?.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Spent This Month</div>
          <div className="stat-value accent">
            Rs.{" "}
            {totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Top Category</div>
          <div
            className="stat-value yellow"
            style={{ textTransform: "capitalize", fontSize: "20px" }}
          >
            {topCategory ? topCategory[0] : "—"}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Monthly Change</div>
          <div
            className={`stat-value ${
              insights?.monthly_change > 0 ? "red" : "green"
            }`}
          >
            {insights?.monthly_change != null
              ? `${insights.monthly_change > 0 ? "+" : ""}${
                  insights.monthly_change
                }%`
              : "—"}
          </div>
        </div>
      </div>

      {/* Insights + Category Breakdown */}
      <div className="two-col" style={{ marginBottom: "24px" }}>
        {/* AI Insights */}
        <div className="card">
          <div
            className="section-header"
            style={{ marginBottom: "16px" }}
          >
            <div
              className="section-title"
              style={{ fontSize: "15px", color: "var(--accent-light)" }}
            >
              ✦ AI Spending Insights
            </div>
          </div>

          {loading ? (
            <div style={{ padding: "20px 0" }}>
              <span className="spinner" />
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {insights?.insights?.map((insight, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "flex-start",
                    fontSize: "14px",
                    lineHeight: "1.5",
                  }}
                >
                  <span style={{ color: "var(--accent-light)", marginTop: "2px" }}>
                    •
                  </span>
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div
            className="section-header"
            style={{ marginBottom: "16px" }}
          >
            <div
              className="section-title"
              style={{ fontSize: "15px" }}
            >
              Spending by Category
            </div>
          </div>

          {loading ? (
            <span className="spinner" />
          ) : insights &&
            Object.keys(insights.category_totals).length > 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              {Object.entries(insights.category_totals)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, amount]) => {
                  const pct =
                    totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
                  return (
                    <div key={cat}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: "13px",
                          marginBottom: "5px",
                        }}
                      >
                        <span style={{ textTransform: "capitalize" }}>
                          {cat}
                        </span>
                        <span
                          style={{
                            fontFamily: "var(--mono)",
                            color: "var(--text-muted)",
                          }}
                        >
                          Rs.{amount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="progress-bar-bg">
                        <div
                          className="progress-bar-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: "20px 0" }}>
              <p>No spending data yet for this month.</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="section-header" style={{ marginBottom: "16px" }}>
          <div className="section-title" style={{ fontSize: "15px" }}>
            Recent Transactions
          </div>
          <Link
            to="/transactions"
            style={{ fontSize: "13px", color: "var(--accent-light)" }}
          >
            View all →
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: "20px 0" }}>
            <span className="spinner" />
          </div>
        ) : (
          <TransactionTable
            transactions={transactions}
            currentUserId={user?.id}
            emptyMessage="No transactions yet. Make your first transfer!"
          />
        )}
      </div>
    </div>
  );
}
