import React, { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import AdminBroadcast from "../components/AdminBroadcast";

export default function AdminDashboard() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [banner, setBanner] = useState({ type: "", text: "" });

  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => {
      setBanner({ type: "", text: "" });
    }, 3500);
  };

  const clearBanner = () => {
    setBanner({ type: "", text: "" });
  };

  const fetchProviders = async () => {
    try {
      setLoading(true);

      const q = query(
        collection(db, "providers"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      setProviders(data);
    } catch (error) {
      console.error("Error fetching providers:", error);
      showBanner("error", "Unable to load provider applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      setUpdating(id);

      await updateDoc(doc(db, "providers", id), {
        status,
      });

      setProviders((prev) =>
        prev.map((provider) =>
          provider.id === id ? { ...provider, status } : provider
        )
      );

      showBanner(
        "success",
        status === "approved"
          ? "Provider approved and published."
          : "Provider application marked as rejected."
      );
    } catch (error) {
      console.error("Error updating status:", error);
      showBanner("error", "Failed to update provider status.");
    } finally {
      setUpdating(null);
    }
  };

  const deleteProvider = async (id, name) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete ${
        name || "this provider"
      }?\n\nThis application will be removed from the database.`
    );

    if (!confirmDelete) return;

    try {
      setUpdating(id);

      await deleteDoc(doc(db, "providers", id));

      setProviders((prev) =>
        prev.filter((provider) => provider.id !== id)
      );

      showBanner("success", "Provider application deleted permanently.");
    } catch (error) {
      console.error("Error deleting provider:", error);
      showBanner("error", "Failed to delete provider application.");
    } finally {
      setUpdating(null);
    }
  };

  const mentors = providers.filter((p) => p.role === "mentor");
  const psychologists = providers.filter((p) => p.role === "psychologist");
  const pending = providers.filter((p) => p.status === "pending");
  const approved = providers.filter((p) => p.status === "approved");

  const filteredProviders = useMemo(() => {
    return providers.filter((provider) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        provider.name?.toLowerCase().includes(searchText) ||
        provider.email?.toLowerCase().includes(searchText) ||
        provider.specialization?.toLowerCase().includes(searchText);

      const matchesRole =
        filterRole === "all" || provider.role === filterRole;

      const matchesStatus =
        filterStatus === "all" || provider.status === filterStatus;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [providers, search, filterRole, filterStatus]);

  return (
    <div className="sp-admin-page">
      {/* ================= TOP HEADER ================= */}
      <header className="sp-admin-header">
        <div className="sp-container sp-admin-header-row">
          <div>
            <span className="sp-pill">ADMIN CONSOLE</span>
            <h1>Provider Applications</h1>
            <p>
              Verify mentor and psychologist credentials before profiles go
              live on Swastprova.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchProviders}
            disabled={loading}
            className="sp-btn-secondary"
          >
            {loading ? "Refreshing..." : "↻ Refresh List"}
          </button>
        </div>
      </header>

      {/* ================= MAIN BODY ================= */}
      <main className="sp-container sp-admin-body">
        {banner.text && (
          <div
            className={`sp-banner ${
              banner.type === "error" ? "error" : "success"
            }`}
            role={banner.type === "error" ? "alert" : "status"}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={clearBanner}
              className="sp-banner-close"
              aria-label="Close notification"
              title="Close notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* KPI SUMMARY STRIP */}
        <section className="sp-stats-grid">
          <div className="sp-stat-card">
            <span className="sp-kicker">TOTAL APPLICATIONS</span>
            <strong>{providers.length}</strong>
            <small>All submitted profiles</small>
          </div>

          <div className="sp-stat-card">
            <span className="sp-kicker">MENTORS</span>
            <strong>{mentors.length}</strong>
            <small>Peer &amp; career mentors</small>
          </div>

          <div className="sp-stat-card">
            <span className="sp-kicker">PSYCHOLOGISTS</span>
            <strong>{psychologists.length}</strong>
            <small>Clinical professionals</small>
          </div>

          <div className="sp-stat-card highlight">
            <span className="sp-kicker">PENDING REVIEW</span>
            <strong>{pending.length}</strong>
            <small>Awaiting approval</small>
          </div>

          <div className="sp-stat-card">
            <span className="sp-kicker">APPROVED LIVE</span>
            <strong>{approved.length}</strong>
            <small>Active on directory</small>
          </div>
        </section>

        {/* BROADCAST NOTIFICATION */}
        <AdminBroadcast />

        {/* FILTER & SEARCH BAR */}
        <section className="sp-filter-bar">
          <input
            type="text"
            placeholder="Search by name, email, or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sp-search-input"
          />

          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="sp-select"
            aria-label="Filter by role"
          >
            <option value="all">All Roles</option>
            <option value="mentor">Mentors</option>
            <option value="psychologist">Psychologists</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="sp-select"
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </section>

        <div className="sp-results-meta">
          Showing <strong>{filteredProviders.length}</strong> application
          {filteredProviders.length !== 1 ? "s" : ""}
        </div>

        {/* APPLICATION LIST */}
        <section className="sp-app-list">
          {loading ? (
            <div className="sp-state-card">
              <div className="sp-spinner" />
              <h3>Loading applications...</h3>
              <p>Fetching provider submissions from Firestore.</p>
            </div>
          ) : filteredProviders.length === 0 ? (
            <div className="sp-state-card">
              <h3>No applications found</h3>
              <p>Try adjusting your search term or status filters.</p>
            </div>
          ) : (
            filteredProviders.map((provider) => (
              <ProviderRow
                key={provider.id}
                provider={provider}
                updating={updating}
                updateStatus={updateStatus}
                deleteProvider={deleteProvider}
              />
            ))
          )}
        </section>
      </main>

      <style>{`
        .sp-admin-page {
          min-height: calc(100vh - 70px);
          background-color: #faf9f6;
          color: #1c2523;
          padding-bottom: 76px;
        }

        .sp-container {
          width: 92%;
          max-width: 1180px;
          margin: 0 auto;
        }

        /* HEADER */
        .sp-admin-header {
          padding: 44px 0 36px;
          background-color: #faf9f6;
          border-bottom: 1px solid #e3e0d8;
        }

        .sp-admin-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 20px;
        }

        .sp-pill,
        .sp-kicker {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #183f39;
          text-transform: uppercase;
        }

        .sp-pill {
          padding: 5px 13px;
          border-radius: 999px;
          background-color: #e6efe9;
          margin-bottom: 10px;
        }

        .sp-admin-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: clamp(1.95rem, 3.8vw, 2.75rem);
          margin-bottom: 6px;
        }

        .sp-admin-header p {
          font-size: 0.96rem;
          color: #4e5d59;
          max-width: 600px;
        }

        .sp-btn-secondary {
          padding: 11px 18px;
          border-radius: 10px;
          border: 1px solid #183f39;
          background-color: #ffffff;
          color: #183f39;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .sp-btn-secondary:hover:not(:disabled) {
          background-color: #e6efe9;
        }

        .sp-btn-secondary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* BODY */
        .sp-admin-body {
          padding-top: 30px;
        }

        .sp-banner {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
          min-width: 300px;
          max-width: 90vw;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          padding: 14px 18px;
          border-radius: 12px;
          font-size: 0.92rem;
          font-weight: 600;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.16);
          animation: spSlideFlash 0.3s ease-out;
        }

        @keyframes spSlideFlash {
          from {
            opacity: 0;
            transform: translate(-50%, -18px);
          }
          to {
            opacity: 1;
            transform: translate(-50%, 0);
          }
        }

        .sp-banner-close {
          background: transparent;
          border: none;
          color: inherit;
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          padding: 2px 6px;
          border-radius: 6px;
          line-height: 1;
        }

        .sp-banner-close:hover {
          background-color: rgba(255, 255, 255, 0.15);
        }

        .sp-banner.success {
          background-color: #183f39;
          border: 1px solid #12312c;
          color: #ffffff;
        }

        .sp-banner.error {
          background-color: #b91c1c;
          border: 1px solid #991b1b;
          color: #ffffff;
        }

        /* STATS GRID */
        .sp-stats-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 24px;
        }

        .sp-stat-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 14px;
          padding: 18px 20px;
        }

        .sp-stat-card.highlight {
          border-color: #d97706;
          background-color: #fffdf7;
        }

        .sp-stat-card strong {
          display: block;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.85rem;
          color: #1c2523;
          margin: 6px 0 3px;
        }

        .sp-stat-card small {
          font-size: 0.8rem;
          color: #5c6e69;
        }

        /* FILTER BAR */
        .sp-filter-bar {
          display: flex;
          gap: 12px;
          margin-bottom: 12px;
        }

        .sp-search-input {
          flex: 1;
          min-width: 0;
          padding: 12px 15px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          font-size: 0.94rem;
          color: #1c2523;
          outline: none;
        }

        .sp-search-input:focus,
        .sp-select:focus {
          border-color: #183f39;
        }

        .sp-select {
          width: 185px;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          font-size: 0.92rem;
          color: #1c2523;
          outline: none;
          cursor: pointer;
        }

        .sp-results-meta {
          font-size: 0.85rem;
          color: #5c6e69;
          margin-bottom: 18px;
        }

        /* PROVIDER ROWS */
        .sp-app-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .sp-prov-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          overflow: hidden;
        }

        .sp-status-strip {
          height: 4px;
          width: 100%;
          background-color: #d97706;
        }

        .sp-status-strip.approved {
          background-color: #183f39;
        }

        .sp-status-strip.rejected {
          background-color: #b91c1c;
        }

        .sp-prov-body {
          padding: 24px 26px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 24px;
        }

        .sp-prov-main {
          flex: 1;
          min-width: 0;
        }

        .sp-prov-head {
          display: flex;
          align-items: center;
          gap: 14px;
          margin-bottom: 16px;
        }

        .sp-avatar {
          width: 48px;
          height: 48px;
          min-width: 48px;
          border-radius: 12px;
          background-color: #183f39;
          color: #ffffff;
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.1rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sp-name-line {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .sp-name-line h2 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.25rem;
          color: #1c2523;
        }

        .sp-email {
          font-size: 0.88rem;
          color: #5c6e69;
          margin-top: 2px;
          word-break: break-all;
        }

        .sp-badge {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.74rem;
          font-weight: 700;
          text-transform: capitalize;
        }

        .sp-badge.role {
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-badge.status-approved {
          background-color: #e6efe9;
          color: #183f39;
        }

        .sp-badge.status-rejected {
          background-color: #fee2e2;
          color: #991b1b;
        }

        .sp-badge.status-pending {
          background-color: #fef3c7;
          color: #92400e;
        }

        .sp-meta-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
          gap: 10px;
          margin-bottom: 14px;
        }

        .sp-meta-cell {
          padding: 10px 13px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-meta-cell span {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          color: #5c6e69;
          text-transform: uppercase;
          margin-bottom: 3px;
        }

        .sp-meta-cell strong {
          font-size: 0.9rem;
          color: #1c2523;
        }

        .sp-bio-box {
          padding: 12px 14px;
          border-radius: 10px;
          background-color: #faf9f6;
          border: 1px solid #eae7df;
        }

        .sp-bio-box span {
          display: block;
          font-size: 0.72rem;
          font-weight: 700;
          color: #5c6e69;
          text-transform: uppercase;
          margin-bottom: 4px;
        }

        .sp-bio-box p {
          font-size: 0.9rem;
          line-height: 1.6;
          color: #364542;
        }

        /* ACTIONS */
        .sp-prov-actions {
          width: 175px;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .sp-btn-approve,
        .sp-btn-reject,
        .sp-btn-delete {
          width: 100%;
          padding: 10px 14px;
          border-radius: 9px;
          font-size: 0.86rem;
          font-weight: 600;
          cursor: pointer;
        }

        .sp-btn-approve {
          border: none;
          background-color: #183f39;
          color: #ffffff;
        }

        .sp-btn-approve:hover:not(:disabled) {
          background-color: #24574f;
        }

        .sp-btn-reject {
          border: 1px solid #cbd5cf;
          background-color: #ffffff;
          color: #1c2523;
        }

        .sp-btn-reject:hover:not(:disabled) {
          border-color: #1c2523;
          background-color: #f3f1ec;
        }

        .sp-btn-delete {
          border: 1px solid #fecaca;
          background-color: #fef2f2;
          color: #b91c1c;
        }

        .sp-btn-delete:hover:not(:disabled) {
          background-color: #fee2e2;
        }

        .sp-btn-approve:disabled,
        .sp-btn-reject:disabled,
        .sp-btn-delete:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        /* STATE CARD */
        .sp-state-card {
          background-color: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 48px 24px;
          text-align: center;
        }

        .sp-state-card h3 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 1.35rem;
          margin-bottom: 6px;
        }

        .sp-state-card p {
          color: #5c6e69;
          font-size: 0.92rem;
        }

        .sp-spinner {
          width: 34px;
          height: 34px;
          margin: 0 auto 14px;
          border: 3px solid #e6efe9;
          border-top-color: #183f39;
          border-radius: 50%;
          animation: spSpin 0.8s linear infinite;
        }

        @keyframes spSpin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 980px) {
          .sp-stats-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .sp-prov-body {
            flex-direction: column;
          }

          .sp-prov-actions {
            width: 100%;
            flex-direction: row;
          }
        }

        @media (max-width: 680px) {
          .sp-stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .sp-filter-bar {
            flex-direction: column;
          }

          .sp-select {
            width: 100%;
          }

          .sp-prov-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}

function ProviderRow({ provider, updating, updateStatus, deleteProvider }) {
  const isApproved = provider.status === "approved";
  const isRejected = provider.status === "rejected";
  const isUpdating = updating === provider.id;

  const initials = (provider.name || "P")
    .replace(/^Dr\.?\s+/i, "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const statusLabel = isApproved
    ? "Approved"
    : isRejected
    ? "Rejected"
    : "Pending";

  const statusClass = isApproved
    ? "status-approved"
    : isRejected
    ? "status-rejected"
    : "status-pending";

  return (
    <article className="sp-prov-card">
      <div
        className={`sp-status-strip ${
          isApproved ? "approved" : isRejected ? "rejected" : "pending"
        }`}
      />

      <div className="sp-prov-body">
        <div className="sp-prov-main">
          <div className="sp-prov-head">
            <div className="sp-avatar">{initials}</div>
            <div>
              <div className="sp-name-line">
                <h2>{provider.name || "Unnamed Provider"}</h2>
                <span className="sp-badge role">
                  {provider.role === "mentor" ? "Mentor" : "Psychologist"}
                </span>
                <span className={`sp-badge ${statusClass}`}>
                  {statusLabel}
                </span>
              </div>
              <p className="sp-email">
                {provider.email || "No email provided"}
              </p>
            </div>
          </div>

          <div className="sp-meta-grid">
            <div className="sp-meta-cell">
              <span>Phone</span>
              <strong>{provider.phone || "Not provided"}</strong>
            </div>

            <div className="sp-meta-cell">
              <span>Specialization</span>
              <strong>{provider.specialization || "Not provided"}</strong>
            </div>

            <div className="sp-meta-cell">
              <span>Experience</span>
              <strong>{provider.experience || "Not provided"}</strong>
            </div>

            {provider.qualification && (
              <div className="sp-meta-cell">
                <span>Qualification</span>
                <strong>{provider.qualification}</strong>
              </div>
            )}
          </div>

          {provider.bio && (
            <div className="sp-bio-box">
              <span>About Provider</span>
              <p>{provider.bio}</p>
            </div>
          )}
        </div>

        <div className="sp-prov-actions">
          <button
            type="button"
            onClick={() => updateStatus(provider.id, "approved")}
            disabled={isUpdating || isApproved}
            className="sp-btn-approve"
          >
            {isUpdating
              ? "Updating..."
              : isApproved
              ? "✓ Approved"
              : "✓ Approve"}
          </button>

          <button
            type="button"
            onClick={() => updateStatus(provider.id, "rejected")}
            disabled={isUpdating || isRejected}
            className="sp-btn-reject"
          >
            {isRejected ? "✕ Rejected" : "✕ Reject"}
          </button>

          <button
            type="button"
            onClick={() =>
              deleteProvider(provider.id, provider.name || "this provider")
            }
            disabled={isUpdating}
            className="sp-btn-delete"
          >
            {isUpdating ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}
