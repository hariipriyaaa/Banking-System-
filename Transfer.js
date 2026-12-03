import React, { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  "transfer", "food", "travel", "shopping",
  "bills", "entertainment", "health", "education", "other",
];

export default function Transfer() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    receiver_email: "",
    amount: "",
    description: "",
    category: "transfer",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const amount = parseFloat(form.amount);
    if (!amount || amount <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }
    if (amount > (user?.balance || 0)) {
      setError(
        `Insufficient balance. Your balance is Rs.${user?.balance?.toLocaleString(
          "en-IN",
          { minimumFractionDigits: 2 }
        )}.`
      );
      return;
    }
    if (!form.receiver_email) {
      setError("Please enter recipient email.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/transactions/transfer", {
        receiver_email: form.receiver_email,
        amount,
        description: form.description,
        category: form.category,
      });

      await refreshUser();
      setSuccess(
        `Successfully sent Rs.${amount.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
        })} to ${form.receiver_email}!`
      );
      setForm({ receiver_email: "", amount: "", description: "", category: "transfer" });
    } catch (err) {
      setError(
        err.response?.data?.detail || "Transfer failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">Send Money</div>
          <div className="section-sub">
            Transfer funds to another NeoBank user instantly.
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 300px",
          gap: "16px",
        }}
      >
        {/* Transfer Form */}
        <div className="card">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Recipient Email</label>
              <input
                type="email"
                name="receiver_email"
                className="form-input"
                placeholder="recipient@example.com"
                value={form.receiver_email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Amount (Rs.)</label>
              <input
                type="number"
                name="amount"
                className="form-input"
                placeholder="Enter amount"
                step="0.01"
                min="0.01"
                value={form.amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Description{" "}
                <span style={{ color: "var(--text-dim)", fontWeight: 400 }}>
                  (helps AI categorize)
                </span>
              </label>
              <input
                type="text"
                name="description"
                className="form-input"
                placeholder="e.g. Swiggy biryani order, electricity bill..."
                value={form.description}
                onChange={handleChange}
              />
              <div
                style={{
                  fontSize: "12px",
                  color: "var(--accent-light)",
                  marginTop: "6px",
                }}
              >
                ✦ AI will auto-detect category from your description
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                name="category"
                className="form-input"
                value={form.category}
                onChange={handleChange}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: "100%",
                justifyContent: "center",
                padding: "12px",
                fontSize: "15px",
              }}
              disabled={loading}
            >
              {loading ? (
                <span className="spinner" />
              ) : (
                "Send Money →"
              )}
            </button>
          </form>
        </div>

        {/* Balance Info */}
        <div className="card" style={{ alignSelf: "start" }}>
          <div className="stat-label">Available Balance</div>
          <div className="stat-value green" style={{ marginBottom: "16px" }}>
            Rs.{" "}
            {user?.balance?.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: "16px",
              fontSize: "13px",
              color: "var(--text-muted)",
              lineHeight: "1.7",
            }}
          >
            <strong style={{ color: "var(--text)", display: "block", marginBottom: "6px" }}>
              How it works:
            </strong>
            1. Enter recipient email
            <br />
            2. Enter amount
            <br />
            3. Add a description
            <br />
            4. AI auto-categorizes it
            <br />
            5. Transfer is instant!
            <br />
            <br />
            <span style={{ color: "var(--red)", fontSize: "12px" }}>
              ⚠ Transfers cannot be reversed.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
