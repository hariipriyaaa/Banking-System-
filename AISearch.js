import React, { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import TransactionTable from "../components/transactions/TransactionTable";

const EXAMPLES = [
  "food expenses",
  "cab rides",
  "streaming subscriptions",
  "online shopping orders",
  "electricity bills",
];

export default function AISearch() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastQuery, setLastQuery] = useState("");

  const doSearch = async (q) => {
    const searchQuery = (q ?? query).trim();
    if (!searchQuery) return;

    setLoading(true);
    setError("");
    setLastQuery(searchQuery);
    try {
      const res = await api.get(
        `/api/ai/semantic-search?q=${encodeURIComponent(searchQuery)}`
      );
      setResults(res.data);
    } catch (err) {
      setError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    doSearch(query);
  };

  const handleExample = (ex) => {
    setQuery(ex);
    doSearch(ex);
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <div className="section-title">✦ AI Semantic Search</div>
          <div className="section-sub">
            Search transactions by meaning using embeddings and vector
            similarity — not just keywords.
          </div>
        </div>
      </div>

      {/* How it works */}
      <div
        className="card"
        style={{
          marginBottom: "16px",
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
          <strong>How AI Search works:</strong> Your search query is converted
          to a vector embedding using{" "}
          <code
            style={{
              background: "rgba(108,99,255,0.2)",
              padding: "1px 6px",
              borderRadius: "4px",
            }}
          >
            sentence-transformers
          </code>
          . ChromaDB then finds transactions with similar semantic meaning.
          Searching "food" finds "Swiggy", "Zomato", "biryani" — even if those
          words differ completely.
        </div>
      </div>

      {/* Search Input */}
      <div className="card" style={{ marginBottom: "16px" }}>
        <form onSubmit={handleSubmit}>
          <div className="search-bar">
            <span className="search-icon">✦</span>
            <input
              type="text"
              className="form-input"
              placeholder='Try "food expenses" or "cab rides to work"...'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || !query.trim()}
          >
            {loading ? <span className="spinner" /> : "Search with AI"}
          </button>
        </form>

        <div
          style={{
            marginTop: "12px",
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <span
            style={{ fontSize: "12px", color: "var(--text-dim)" }}
          >
            Try:
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="btn btn-outline"
              style={{ fontSize: "12px", padding: "5px 10px" }}
              onClick={() => handleExample(ex)}
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center" }}>
            <span className="spinner spinner-lg" />
            <div
              style={{
                marginTop: "12px",
                fontSize: "13px",
                color: "var(--text-muted)",
              }}
            >
              Running semantic search...
            </div>
          </div>
        ) : results === null ? (
          <div className="empty-state">
            <div className="empty-state-icon">✦</div>
            <p>
              AI-powered search results will appear here.
              <br />
              <span style={{ fontSize: "12px", color: "var(--text-dim)" }}>
                Example: searching "food expenses" finds "Swiggy order",
                "Zomato dinner", "Restaurant bill" — without those exact words.
              </span>
            </p>
          </div>
        ) : (
          <div>
            <div
              style={{
                fontSize: "13px",
                color: "var(--text-muted)",
                marginBottom: "16px",
              }}
            >
              Found{" "}
              <strong style={{ color: "var(--accent-light)" }}>
                {results.length}
              </strong>{" "}
              semantically related transaction
              {results.length !== 1 ? "s" : ""} for{" "}
              <em>"{lastQuery}"</em>
            </div>
            <TransactionTable
              transactions={results}
              currentUserId={user?.id}
              emptyMessage="No semantically related transactions found. Try different keywords or add more transactions first."
            />
          </div>
        )}
      </div>
    </div>
  );
}
