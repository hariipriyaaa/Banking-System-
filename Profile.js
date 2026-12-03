import React, { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name cannot be empty.");
      return;
    }

    setLoading(true);
    try {
      await api.put("/api/account/profile", { name: name.trim() });
      await refreshUser();
      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">Profile Settings</div>
          <div className="section-sub">
            Manage your account information.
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
        {/* Edit Form */}
        <div className="card">
          <h2
            style={{
              fontSize: "16px",
              fontWeight: 600,
              marginBottom: "20px",
              paddingBottom: "12px",
              borderBottom: "1px solid var(--border)",
            }}
          >
            Edit Profile
          </h2>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={user?.email}
                disabled
              />
              <div
                style={{
                  fontSize: "12px",
                  color: "var(--text-dim)",
                  marginTop: "6px",
                }}
              >
                Email address cannot be changed.
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Account Info */}
        <div
          style={{ display: "flex", flexDirection: "column", gap: "16px" }}
        >
          <div className="card">
            <div className="stat-label">Current Balance</div>
            <div className="stat-value green" style={{ marginBottom: "16px" }}>
              Rs.{" "}
              {user?.balance?.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
              })}
            </div>

            <div className="stat-label">Account Type</div>
            <div
              style={{
                fontSize: "15px",
                fontWeight: 600,
                textTransform: "capitalize",
                color: "var(--accent-light)",
                marginBottom: "16px",
              }}
            >
              {user?.role}
            </div>

            <div className="stat-label">Member Since</div>
            <div style={{ fontSize: "14px" }}>
              {user?.created_at
                ? new Date(user.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                : "—"}
            </div>
          </div>

          <div
            className="card"
            style={{
              background: "var(--accent-dim)",
              border: "1px solid rgba(108,99,255,0.3)",
            }}
          >
            <div
              style={{
                fontSize: "13px",
                color: "var(--accent-light)",
                lineHeight: "1.7",
              }}
            >
              <strong>Your AI features:</strong>
              <br />
              ✦ Semantic transaction search
              <br />
              ◈ AI financial assistant
              <br />
              • Auto-categorization
              <br />• Spending insights
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
