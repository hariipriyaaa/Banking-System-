import React, { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import TransactionTable from "../components/transactions/TransactionTable";

const CATEGORIES = [
  "all", "food", "travel", "shopping", "bills",
  "entertainment", "health", "education", "transfer", "other",
];

export default function Transactions() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("desc");
  const [loading, setLoading] = useState(true);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== "all") params.append("category", category);
      params.append("sort", sort);
      params.append("limit", "100");
      const res = await api.get(
        `/api/transactions/history?${params.toString()}`
      );
      setTransactions(res.data);
    } catch (err) {
      console.error("Error loading transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sort]);

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">Transaction History</div>
          <div className="section-sub">
            All your incoming and outgoing transactions.
          </div>
        </div>
        <div
          style={{
            fontSize: "13px",
            color: "var(--text-muted)",
            fontFamily: "var(--mono)",
          }}
        >
          {transactions.length} records
        </div>
      </div>

      <div className="card">
        {/* Filters */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <label className="form-label">Filter by Category</label>
            <select
              className="form-input"
              style={{ minWidth: "180px" }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === "all"
                    ? "All Categories"
                    : c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label">Sort by Date</label>
            <select
              className="form-input"
              style={{ minWidth: "160px" }}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div
            style={{ padding: "48px", textAlign: "center" }}
          >
            <span className="spinner spinner-lg" />
          </div>
        ) : (
          <TransactionTable
            transactions={transactions}
            currentUserId={user?.id}
            emptyMessage="No transactions match the selected filters."
          />
        )}
      </div>
    </div>
  );
}
