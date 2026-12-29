import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { collection, deleteDoc, doc, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebase";

const DEFAULT_FEE = 500; // Fallback amount in INR if sessionFee is not saved

const Billing = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }
      setCurrentUser(user);
      await fetchBills(user);
    });
    return () => unsub();
  }, [navigate]);

  const fetchBills = async (user) => {
    setLoading(true);
    try {
      const custQuery = query(
        collection(db, "appointments"),
        where("customerId", "==", user.uid)
      );
      const provQuery = query(
        collection(db, "appointments"),
        where("providerEmail", "==", (user.email || "").toLowerCase())
      );

      const [custSnap, provSnap] = await Promise.all([
        getDocs(custQuery),
        getDocs(provQuery),
      ]);

      const merged = new Map();
      custSnap.forEach((d) =>
        merged.set(d.id, { id: d.id, role: "Patient", ...d.data() })
      );
      provSnap.forEach((d) =>
        merged.set(d.id, { id: d.id, role: "Provider", ...d.data() })
      );

      setAppointments(Array.from(merged.values()));
    } catch (err) {
      console.error("Billing fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const getAmount = (appt) => {
    const raw = Number(
      appt.sessionFee || appt.fee || appt.amount || appt.price || DEFAULT_FEE
    );
    return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_FEE;
  };

  const handleDownloadInvoice = (appt) => {
    setSelectedBill(appt);
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const handleDeleteBill = async (appt) => {
    if (!appt?.id) return;
    const confirmed = window.confirm(
      "Kya aap is bill / appointment record ko permanently delete karna chahte hain?"
    );
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, "appointments", appt.id));
      setAppointments((prev) => prev.filter((item) => item.id !== appt.id));
      if (selectedBill?.id === appt.id) setSelectedBill(null);
    } catch (err) {
      console.error("Delete bill error:", err);
      alert("Record delete nahi ho saka. Dubara koshish karein.");
    }
  };

  return (
    <div className="sp-bill-page">
      <div className="sp-bill-container">
        <div className="sp-bill-header no-print">
          <span className="sp-bill-badge">Billing &amp; Receipts</span>
          <h1>Appointment Bills &amp; Invoices</h1>
          <p>
            Check your upcoming or past sessions and download your official
            receipt in Indian Rupees (₹).
          </p>
        </div>

        {/* PRINTABLE INVOICE PREVIEW */}
        {selectedBill && (
          <div className="sp-invoice-box">
            <div className="sp-inv-top">
              <div>
                <h2>Swastprova</h2>
                <p>Mental Wellness &amp; Guidance Platform</p>
              </div>
              <div className="sp-inv-right">
                <strong>INVOICE</strong>
                <span>ID: #{selectedBill.id.slice(0, 8).toUpperCase()}</span>
                <span>Date: {new Date().toLocaleDateString("en-IN")}</span>
              </div>
            </div>

            <div className="sp-inv-details">
              <div>
                <small>Billed To</small>
                <strong>
                  {selectedBill.customerName ||
                    currentUser?.displayName ||
                    "Member"}
                </strong>
                <span>{selectedBill.customerEmail || currentUser?.email}</span>
              </div>
              <div>
                <small>Specialist / Provider</small>
                <strong>
                  {selectedBill.providerName || "Swastprova Specialist"}
                </strong>
                <span>
                  {selectedBill.providerRole || "Mentor / Psychologist"}
                </span>
              </div>
            </div>

            <table className="sp-inv-table">
              <thead>
                <tr>
                  <th>Session Details</th>
                  <th>Schedule</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {selectedBill.sessionType === "offline"
                      ? `Offline In-Person (${selectedBill.customerCity || "City"})`
                      : selectedBill.callMode === "video"
                      ? "Video Consultation"
                      : "Voice Consultation"}
                  </td>
                  <td>
                    {selectedBill.date || "N/A"} • {selectedBill.time || "N/A"}
                  </td>
                  <td style={{ textTransform: "uppercase" }}>
                    {selectedBill.paymentMethod || "UPI"}
                    {selectedBill.transactionId
                      ? ` (UTR: ${selectedBill.transactionId})`
                      : ""}
                  </td>
                  <td style={{ textTransform: "uppercase" }}>
                    {selectedBill.status || "confirmed"}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    ₹{getAmount(selectedBill).toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="sp-inv-total">
              <span>Total Paid</span>
              <strong>₹{getAmount(selectedBill).toFixed(2)}</strong>
            </div>

            <div className="sp-inv-disclaimer">
              <strong>Disclaimer:</strong> This is a computer-generated receipt
              for a booked guidance/consultation session on Swastprova.
              Swastprova provides supportive mentorship and mental well-being
              sessions and does not replace emergency medical care. In case of
              crisis, please contact local emergency services (112) or a
              helpline immediately.
            </div>

            <div className="sp-inv-actions no-print">
              <button
                type="button"
                className="sp-btn-primary"
                onClick={() => window.print()}
              >
                Print / Save as PDF
              </button>
              <button
                type="button"
                className="sp-btn-outline"
                onClick={() => setSelectedBill(null)}
              >
                Close Preview
              </button>
            </div>
          </div>
        )}

        {/* APPOINTMENT BILL LIST */}
        <div className="no-print">
          {loading ? (
            <div className="sp-bill-empty">Loading your bills...</div>
          ) : appointments.length === 0 ? (
            <div className="sp-bill-empty">
              <h3>No Appointments or Bills Yet</h3>
              <p>
                Once you book a session with a mentor or psychologist, your bill
                and downloadable receipt will appear here automatically.
              </p>
              <Link to="/mentors" className="sp-btn-primary">
                Book a Session
              </Link>
            </div>
          ) : (
            <div className="sp-bill-list">
              {appointments.map((appt) => (
                <div key={appt.id} className="sp-bill-card">
                  <div className="sp-bill-info">
                    <div className="sp-bill-tags">
                      <span className="tag-green">₹{getAmount(appt)}</span>
                      <span className="tag-neutral">
                        {appt.sessionType === "offline"
                          ? "Offline (Cash)"
                          : appt.callMode === "video"
                          ? "Video Call"
                          : "Voice Call"}
                      </span>
                      <span className="tag-status">
                        {appt.status || "confirmed"}
                      </span>
                    </div>
                    <h3>
                      {appt.role === "Provider"
                        ? `Client: ${appt.customerName}`
                        : `${appt.providerName} (${appt.providerRole})`}
                    </h3>
                    <p>
                      <strong>Appointment Date:</strong> {appt.date} &nbsp;|&nbsp;{" "}
                      <strong>Time:</strong> {appt.time}
                    </p>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="sp-btn-primary"
                      onClick={() => handleDownloadInvoice(appt)}
                    >
                      Download Bill (₹)
                    </button>
                    <button
                      type="button"
                      className="sp-btn-delete"
                      onClick={() => handleDeleteBill(appt)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="sp-page-disclaimer">
            <strong>Important Disclaimer:</strong> All amounts are displayed in
            Indian Rupees (₹). Receipts are stored digitally with your booked
            session history. Swastprova sessions are for emotional support,
            mentorship, and wellness guidance—not emergency psychiatric
            hospitalization.
          </div>
        </div>
      </div>

      <style>{`
        .sp-bill-page {
          min-height: calc(100vh - 70px);
          background: #faf9f6;
          padding: 36px 18px 60px;
          color: #1c2523;
        }
        .sp-bill-container {
          max-width: 880px;
          margin: 0 auto;
        }
        .sp-bill-header {
          text-align: center;
          margin-bottom: 28px;
        }
        .sp-bill-badge {
          display: inline-block;
          padding: 5px 14px;
          border-radius: 999px;
          background: #e6efe9;
          color: #183f39;
          font-size: 0.8rem;
          font-weight: 700;
          margin-bottom: 10px;
        }
        .sp-bill-header h1 {
          font-family: "Fraunces", Georgia, serif;
          font-size: 2rem;
          color: #183f39;
          margin: 0 0 8px;
        }
        .sp-bill-header p {
          color: #4e5d59;
          font-size: 0.95rem;
        }
        .sp-bill-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .sp-bill-card {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .sp-bill-tags {
          display: flex;
          gap: 8px;
          margin-bottom: 8px;
          flex-wrap: wrap;
        }
        .sp-bill-tags span {
          font-size: 0.75rem;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 999px;
        }
        .tag-green { background: #e6efe9; color: #183f39; }
        .tag-neutral { background: #f1f5f9; color: #334155; }
        .tag-status { background: #dcfce7; color: #166534; text-transform: uppercase; }
        .sp-bill-info h3 {
          margin: 0 0 6px;
          font-size: 1.08rem;
          color: #183f39;
        }
        .sp-bill-info p {
          margin: 0;
          font-size: 0.9rem;
          color: #4e5d59;
        }
        .sp-btn-primary {
          display: inline-block;
          padding: 11px 18px;
          border: none;
          border-radius: 10px;
          background: #183f39;
          color: #ffffff;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          text-decoration: none;
        }
        .sp-btn-primary:hover { background: #24574f; }
        .sp-btn-outline {
          padding: 11px 18px;
          border: 1px solid #cbd5cf;
          border-radius: 10px;
          background: #ffffff;
          color: #1c2523;
          font-weight: 600;
          cursor: pointer;
        }
        .sp-btn-delete {
          padding: 11px 14px;
          border: 1px solid #fecaca;
          border-radius: 10px;
          background: #fef2f2;
          color: #b91c1c;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
        }
        .sp-btn-delete:hover {
          background: #fee2e2;
        }
        .sp-bill-empty {
          background: #ffffff;
          border: 1px solid #e3e0d8;
          border-radius: 16px;
          padding: 40px 24px;
          text-align: center;
        }
        .sp-invoice-box {
          background: #ffffff;
          border: 2px solid #183f39;
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 24px;
        }
        .sp-inv-top {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px solid #e3e0d8;
          padding-bottom: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
          gap: 12px;
        }
        .sp-inv-top h2 { margin: 0; color: #183f39; }
        .sp-inv-top p { margin: 4px 0 0; font-size: 0.85rem; color: #5c6e69; }
        .sp-inv-right {
          text-align: right;
          display: flex;
          flex-direction: column;
          font-size: 0.88rem;
        }
        .sp-inv-details {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
          margin-bottom: 20px;
        }
        .sp-inv-details small { color: #5c6e69; display: block; }
        .sp-inv-details strong { color: #1c2523; display: block; margin: 2px 0; }
        .sp-inv-details span { font-size: 0.85rem; color: #4e5d59; }
        .sp-inv-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
        }
        .sp-inv-table th,
        .sp-inv-table td {
          border-bottom: 1px solid #e3e0d8;
          padding: 10px 8px;
          font-size: 0.9rem;
          text-align: left;
        }
        .sp-inv-table th { background: #f4f7f5; color: #183f39; }
        .sp-inv-total {
          display: flex;
          justify-content: flex-end;
          gap: 18px;
          align-items: center;
          font-size: 1.15rem;
          color: #183f39;
          padding-top: 8px;
        }
        .sp-inv-disclaimer {
          margin-top: 20px;
          padding: 12px 14px;
          background: #fefce8;
          border: 1px solid #fde047;
          border-radius: 10px;
          font-size: 0.82rem;
          color: #713f12;
        }
        .sp-inv-actions {
          display: flex;
          gap: 10px;
          margin-top: 18px;
          flex-wrap: wrap;
        }
        .sp-page-disclaimer {
          margin-top: 28px;
          padding: 14px 18px;
          border-radius: 12px;
          background: #f4f7f5;
          border: 1px solid #d4e0d9;
          font-size: 0.85rem;
          color: #364542;
        }
        @media print {
          .no-print, .sp-navbar { display: none !important; }
          .sp-bill-page { background: #fff; padding: 0; }
          .sp-invoice-box { border: none; padding: 0; }
        }
      `}</style>
    </div>
  );
};

export default Billing;
