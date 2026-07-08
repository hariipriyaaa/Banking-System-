import React, { useEffect, useState } from "react";
import api from "../services/api";
import CategoryBadge from "../components/transactions/CategoryBadge";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [tab, setTab] = useState("users");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, usersRes, txRes] = await Promise.all([
          api.get("/api/admin/stats"),
          api.get("/api/admin/users"),
          api.get("/api/admin/transactions"),
        ]);
        setStats(statsRes.data);
        setUsers(usersRes.data);
        setTransactions(txRes.data);
      } catch (err) {
        setError("Failed to load admin data. Ensure you are logged in as admin.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  function formatDate(ts) {
    return new Date(ts).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">⚙ Admin Dashboard</div>
          <div className="section-sub">
            System-wide overview and management.
          </div>
        </div>
        <span
          style={{
            fontSize: "12px",
            background: "rgba(255,92,138,0.12)",
            color: "var(--red)",
            padding: "4px 10px",
            borderRadius: "99px",
            fontWeight: 600,
          }}
        >
          ADMIN ONLY
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Users</div>
          <div className="stat-value accent">
            {stats?.total_users ?? "—"}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Transactions</div>
          <div className="stat-value accent">
            {stats?.total_transactions ?? "—"}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Money in System</div>
          <div className="stat-value green">
            Rs.{" "}
            {stats?.total_money_in_system?.toLocaleString("en-IN") ?? "—"}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Transaction Volume</div>
          <div className="stat-value yellow">
            Rs.{" "}
            {stats?.total_transaction_volume?.toLocaleString("en-IN") ?? "—"}
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="card">
        <div className="tab-row">
          <button
            className={`btn ${tab === "users" ? "btn-primary" : "btn-outline"}`}
            onClick={() => setTab("users")}
          >
            All Users ({users.length})
          </button>
          <button
            className={`btn ${
              tab === "transactions" ? "btn-primary" : "btn-outline"
            }`}
            onClick={() => setTab("transactions")}
          >
            All Transactions ({transactions.length})
          </button>
        </div>

        {loading ? (
          <div style={{ padding: "48px", textAlign: "center" }}>
            <span className="spinner spinner-lg" />
          </div>
        ) : tab === "users" ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th style={{ textAlign: "right" }}>Balance</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td
                      style={{
                        fontFamily: "var(--mono)",
                        color: "var(--text-muted)",
                      }}
                    >
                      #{u.id}
                    </td>
                    <td style={{ fontWeight: 500 }}>{u.name}</td>
                    <td style={{ color: "var(--text-muted)" }}>
                      {u.email}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === "admin"
                            ? "badge-education"
                            : "badge-transfer"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "13px",
                      }}
                    >
                      {formatDate(u.created_at)}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        fontFamily: "var(--mono)",
                        color: "var(--green)",
                      }}
                    >
                      Rs.{" "}
                      {u.balance.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Date</th>
                  <th style={{ textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td
                      style={{
                        fontFamily: "var(--mono)",
                        color: "var(--text-muted)",
                      }}
                    >
                      #{tx.id}
                    </td>
                    <td>{tx.sender_name}</td>
                    <td style={{ color: "var(--text-muted)" }}>
                      {tx.receiver_name}
                    </td>
                    <td>
                      <CategoryBadge category={tx.category} />
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>
                      {tx.description || "—"}
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "13px",
                      }}
                    >
                      {formatDate(tx.timestamp)}
                    </td>
                    <td
                      style={{
                        textAlign: "right",
                        fontFamily: "var(--mono)",
                        fontWeight: 600,
                      }}
                    >
                      Rs.{" "}
                      {tx.amount.toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
