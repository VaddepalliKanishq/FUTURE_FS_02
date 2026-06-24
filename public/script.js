const { useState, useEffect, useRef } = React;

const STATUSES = ["new", "contacted", "converted"];
const STATUS_META = {
  new:       { label: "New", color: "#6366f1", bg: "#eef2ff", dot: "#6366f1" },
  contacted: { label: "Contacted", color: "#f59e0b", bg: "#fffbeb", dot: "#f59e0b" },
  converted: { label: "Converted", color: "#10b981", bg: "#ecfdf5", dot: "#10b981" },
};
const SOURCES = ["Contact Form", "LinkedIn", "Referral", "Cold Email", "Instagram", "Other"];

function fmt(ts) {
  if (!ts) return "-";
  const d = new Date(ts);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function fetchApi(path, token, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) headers["x-auth-token"] = token;
  return fetch(path, { ...options, headers }).then(async (res) => {
    const text = await res.text();
    let data;
    try { data = text ? JSON.parse(text) : {}; } catch { data = { message: text }; }
    if (!res.ok) throw data;
    return data;
  });
}

function AuthPanel({ onLogin, onRegister, error, isRegister, onToggle }) {
  const [name, setName] = useState("");
  const [adminId, setAdminId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const emailRef = useRef();

  useEffect(() => { emailRef.current?.focus(); }, [isRegister]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        await onRegister(name.trim(), adminId.trim(), email.trim(), password);
      } else {
        await onLogin(email.trim(), password);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#eef2ff", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 420, background: "#fff", borderRadius: 20, boxShadow: "0 24px 80px rgba(15,23,42,0.12)", padding: 32 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", fontFamily: "'Space Grotesk',sans-serif" }}>{isRegister ? "Create your account" : "LeadFlow Admin"}</div>
          <p style={{ color: "#64748b", marginTop: 8 }}>{isRegister ? "Register a new admin user to manage leads." : "Sign in to manage incoming leads, follow-ups, and conversions."}</p>
        </div>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 8 }}>Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1.5px solid #e2e8f0", marginBottom: 16, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 8 }}>Admin ID</label>
              <input type="text" value={adminId} onChange={(e) => setAdminId(e.target.value)} placeholder="1234" style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1.5px solid #e2e8f0", marginBottom: 16, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
            </>
          )}
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 8 }}>Email</label>
          <input ref={emailRef} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="abcd@abcd.com" style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: "1.5px solid #e2e8f0", marginBottom: 16, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
          <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: 8 }}>Password</label>
          <div style={{ position: "relative", marginBottom: 20 }}>
            <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" style={{ width: "100%", padding: "12px 14px", paddingRight: "44px", borderRadius: 12, border: "1.5px solid #e2e8f0", fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: 18 }}>{showPassword ? "👁️" : "👁️‍🗨️"}</button>
          </div>
          {error && <div style={{ marginBottom: 14, color: "#ef4444", fontSize: 13 }}>{error}</div>}
          <button type="submit" disabled={loading || !email.trim() || !password.trim() || (isRegister && (!name.trim() || !adminId.trim()))} style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "none", background: loading ? "#c7d2fe" : "linear-gradient(135deg,#6366f1,#4f46e5)", color: "#fff", fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Space Grotesk',sans-serif", marginTop: 6 }}>{loading ? (isRegister ? "Registering..." : "Signing in...") : (isRegister ? "Register" : "Sign In")}</button>
        </form>
        <div style={{ marginTop: 18, fontSize: 13, color: "#64748b", textAlign: "center" }}>
          {isRegister ? (
            <span>Already have an account? </span>
          ) : (
            <span>New here? </span>
          )}
          <button onClick={onToggle} style={{ border: "1px solid #4f46e5", background: "#fff", color: "#4f46e5", cursor: "pointer", fontWeight: 700, borderRadius: 10, padding: "10px 16px", marginTop: 12, width: "100%" }}>
            {isRegister ? "Back to Sign In" : "Register"}
          </button>
        </div>
      </div>
    </div>
  );
}

function NoteItem({ note, onDelete }) {
  return (
    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "9px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 13, color: "#334155" }}>
      <span>{note}</span>
      <button onClick={onDelete} title="Remove note" style={{ background: "none", border: "none", color: "#cbd5e1", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
    </div>
  );
}

function Avatar({ name }) {
  const initials = name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
  const hue = name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 360;
  return (
    <div style={{ width: 38, height: 38, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: `hsl(${hue},60%,50%)`, color: "#fff", fontWeight: 700, fontSize: 13, fontFamily: "'Space Grotesk',sans-serif" }}>{initials}</div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{ background: "#fff", border: "1.5px solid #e8eaed", borderRadius: 14, padding: "18px 22px", minWidth: 130, flex: 1, borderTop: `3px solid ${accent}` }}>
      <div style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", fontFamily: "'Space Grotesk',sans-serif" }}>{value}</div>
      <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase", marginTop: 4 }}>{label}</div>
    </div>
  );
}

function LeadModal({ lead, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ ...lead });
  const [noteInput, setNoteInput] = useState("");
  const inputRef = useRef();

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 80); }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const addNote = () => {
    if (!noteInput.trim()) return;
    setForm((prev) => ({ ...prev, notes: [...prev.notes, noteInput.trim()] }));
    setNoteInput("");
  };
  const removeNote = (index) => setForm((prev) => ({ ...prev, notes: prev.notes.filter((_, i) => i !== index) }));

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ width: "100%", maxWidth: 560, background: "#fff", borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 80px rgba(15,23,42,0.18)" }}>
        <div style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%)", padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Avatar name={form.name || "?"} />
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 18, fontFamily: "'Space Grotesk',sans-serif" }}>{form.name || "Lead Details"}</div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>{form.email}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.16)", border: "none", color: "#fff", width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: 18 }}>×</button>
        </div>
        <div style={{ padding: "24px" }}>
          {[
            { label: "Full Name", key: "name", type: "text", placeholder: "e.g. Priya Sharma" },
            { label: "Email", key: "email", type: "email", placeholder: "e.g. priya@company.com" },
            { label: "Phone", key: "phone", type: "text", placeholder: "e.g. +91 98765 43210" },
          ].map((field) => (
            <div key={field.key} style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>{field.label}</label>
              <input type={field.type} value={form[field.key] || ""} placeholder={field.placeholder} ref={field.key === "name" ? inputRef : undefined} onChange={(e) => setField(field.key, e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontSize: 14, fontFamily: "'Inter',sans-serif", outline: "none" }} />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Source</label>
              <select value={form.source} onChange={(e) => setField("source", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontSize: 14, color: "#0f172a", background: "#fff", fontFamily: "'Inter',sans-serif" }}>
                {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Status</label>
              <select value={form.status} onChange={(e) => setField("status", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: `1.5px solid ${STATUS_META[form.status]?.color || "#e2e8f0"}`, fontSize: 14, color: STATUS_META[form.status]?.color || "#0f172a", background: STATUS_META[form.status]?.bg || "#fff", fontFamily: "'Inter',sans-serif" }}>
                {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Follow-up Notes</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 10 }}>
              {form.notes.length === 0 ? <div style={{ fontSize: 13, color: "#94a3b8", fontStyle: "italic" }}>No notes yet.</div> : form.notes.map((note, index) => <NoteItem key={index} note={note} onDelete={() => removeNote(index)} />)}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Add a follow-up note…" onKeyDown={(e) => e.key === "Enter" && addNote()} style={{ flex: 1, padding: "10px 13px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontFamily: "'Inter',sans-serif", outline: "none" }} />
              <button type="button" onClick={addNote} style={{ border: "none", borderRadius: 9, padding: "10px 16px", background: "#6366f1", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Add</button>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <button type="button" onClick={() => onDelete(lead.id)} style={{ background: "#fee2e2", color: "#b91c1c", border: "1.5px solid #fecaca", borderRadius: 10, padding: "11px 16px", fontWeight: 700, cursor: "pointer" }}>Delete Lead</button>
            <div style={{ marginLeft: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" onClick={onClose} style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", color: "#475569", borderRadius: 10, padding: "11px 18px", fontWeight: 700, cursor: "pointer" }}>Cancel</button>
              <button type="button" onClick={() => onSave(form)} style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)", color: "#fff", border: "none", borderRadius: 10, padding: "11px 18px", fontWeight: 700, cursor: "pointer" }}>Save Changes</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddLeadModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", source: "Contact Form", status: "new" });
  const [error, setError] = useState("");
  const inputRef = useRef();

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 80); }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const valid = form.name.trim() && form.email.trim();

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ width: "100%", maxWidth: 500, background: "#fff", borderRadius: 20, boxShadow: "0 24px 80px rgba(15,23,42,0.18)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg,#6366f1 0%,#4f46e5 100%)", padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: "'Space Grotesk',sans-serif" }}>Add New Lead</div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.18)", border: "none", color: "#fff", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 18 }}>×</button>
        </div>
        <div style={{ padding: "22px 24px" }}>
          {error && <div style={{ color: "#dc2626", marginBottom: 16, fontSize: 13 }}>{error}</div>}
          {[
            { label: "Full Name*", key: "name", type: "text", placeholder: "e.g. Priya Sharma" },
            { label: "Email*", key: "email", type: "email", placeholder: "e.g. priya@company.com" },
            { label: "Phone", key: "phone", type: "text", placeholder: "e.g. +91 12345 12345" },
          ].map((field) => (
            <div key={field.key} style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>{field.label}</label>
              <input type={field.type} value={form[field.key]} placeholder={field.placeholder} ref={field.key === "name" ? inputRef : undefined} onChange={(e) => setField(field.key, e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontSize: 14, fontFamily: "'Inter',sans-serif", outline: "none" }} />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>Source</label>
              <select value={form.source} onChange={(e) => setField("source", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontSize: 14, background: "#fff", fontFamily: "'Inter',sans-serif" }}>
                {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#64748b", marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>Status</label>
              <select value={form.status} onChange={(e) => setField("status", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 9, border: "1.5px solid #e2e8f0", fontSize: 14, background: "#fff", fontFamily: "'Inter',sans-serif" }}>
                {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
              </select>
            </div>
          </div>
          <button disabled={!valid} onClick={() => valid ? onAdd(form) : setError("Name and email are required.")} style={{ width: "100%", padding: "12px 14px", borderRadius: 11, border: "none", background: valid ? "linear-gradient(135deg,#6366f1,#4f46e5)" : "#e2e8f0", color: valid ? "#fff" : "#64748b", fontWeight: 700, cursor: valid ? "pointer" : "not-allowed", fontFamily: "'Space Grotesk',sans-serif" }}>Add Lead</button>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("leadflow_token") || "");
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSource, setFilterSource] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [fetchError, setFetchError] = useState("");
  const [isRegister, setIsRegister] = useState(false);

  const showToast = (message, color = "#10b981") => {
    setToast({ message, color });
    setTimeout(() => setToast(null), 2800);
  };

  const logout = () => {
    sessionStorage.removeItem("leadflow_token");
    setToken("");
    setLeads([]);
  };

  const refreshLeads = async () => {
    if (!token) return;
    setLoading(true);
    setFetchError("");
    try {
      const data = await fetchApi("/api/leads", token, { method: "GET" });
      setLeads(data);
    } catch (err) {
      setFetchError(err.error || err.message || "Unable to load leads.");
      if (err.error === "Unauthorized") logout();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshLeads(); }, [token]);

const handleLogin = async (email, password) => {
    try {
      const data = await fetchApi("/api/login", "", { method: "POST", body: JSON.stringify({ email, password }) });
      sessionStorage.setItem("leadflow_token", data.token);
      setToken(data.token);
      setAuthError("");
      setIsRegister(false);
    } catch (err) {
      setAuthError(err.error || err.message || "Login failed.");
      throw err;
    }
  };

  const handleRegister = async (name, adminId, email, password) => {
    try {
      const data = await fetchApi("/api/register", "", { method: "POST", body: JSON.stringify({ name, email, password, adminId }) });
      sessionStorage.setItem("leadflow_token", data.token);
      setToken(data.token);
      setAuthError("");
      setIsRegister(false);
      showToast(`Welcome ${data.user.name}!`);
    } catch (err) {
      setAuthError(err.error || err.message || "Registration failed.");
      throw err;
    }
  };

  const handleSave = async (updated) => {
    try {
      const lead = await fetchApi(`/api/leads/${updated._id}`, token, { method: "PUT", body: JSON.stringify(updated) });
      setLeads((prev) => prev.map((item) => (item._id === lead._id ? lead : item)));
      setSelectedId(null);
      showToast("Lead updated successfully.");
    } catch (err) {
      showToast(err.error || err.message || "Could not update lead.", "#ef4444");
      if (err.error === "Unauthorized") logout();
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetchApi(`/api/leads/${id}`, token, { method: "DELETE" });
      setLeads((prev) => prev.filter((lead) => lead._id !== id));
      setSelectedId(null);
      showToast("Lead deleted.", "#ef4444");
    } catch (err) {
      showToast(err.error || err.message || "Could not delete lead.", "#ef4444");
      if (err.error === "Unauthorized") logout();
    }
  };

  const quickStatus = async (id, status) => {
    try {
      const lead = leads.find((item) => item._id === id);
      if (!lead) return;
      const updated = await fetchApi(`/api/leads/${id}`, token, { method: "PUT", body: JSON.stringify({ ...lead, status }) });
      setLeads((prev) => prev.map((item) => (item._id === id ? updated : item)));
      showToast(`Status updated to ${STATUS_META[status].label}.`);
    } catch (err) {
      showToast(err.error || err.message || "Could not update status.", "#ef4444");
      if (err.error === "Unauthorized") logout();
    }
  };

  const filteredLeads = leads.filter((lead) => {
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || lead.name.toLowerCase().includes(query) || lead.email.toLowerCase().includes(query) || lead.source.toLowerCase().includes(query);
    const matchesStatus = filterStatus === "all" || lead.status === filterStatus;
    const matchesSource = filterSource === "all" || lead.source === filterSource;
    return matchesSearch && matchesStatus && matchesSource;
  });

  const selectedLead = leads.find((lead) => lead._id === selectedId);

  const stats = {
    total: leads.length,
    new: leads.filter((lead) => lead.status === "new").length,
    contacted: leads.filter((lead) => lead.status === "contacted").length,
    converted: leads.filter((lead) => lead.status === "converted").length,
  };
  const convRate = leads.length ? Math.round((stats.converted / leads.length) * 100) : 0;

  if (!token) return <AuthPanel onLogin={handleLogin} onRegister={handleRegister} error={authError} isRegister={isRegister} onToggle={() => { setIsRegister((prev) => !prev); setAuthError(""); }} />;

  return (
    <>

      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: toast.color, color: "#fff", padding: "12px 22px", borderRadius: 12, fontWeight: 600, fontSize: 14, zIndex: 2000, boxShadow: "0 10px 30px rgba(15,23,42,0.18)", animation: "slideUp 0.25s ease" }}>{toast.message}</div>
      )}
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <aside style={{ width: 220, background: "#0f172a", display: "flex", flexDirection: "column", padding: "0 0 24px", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
          <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 800, fontSize: 15, fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1.1 }}>LeadFlow</div>
                <div style={{ color: "#4f657e", fontSize: 10, letterSpacing: "0.08em" }}>ADMIN PANEL</div>
              </div>
            </div>
          </div>
          <nav style={{ padding: "16px 12px", flex: 1 }}>
            {[{ icon: "📊", label: "Dashboard", active: true },{ icon: "👥", label: "All Leads" },{ icon: "📝", label: "Follow-ups" },{ icon: "⚙️", label: "Settings" },].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 9, marginBottom: 2, cursor: "pointer", background: item.active ? "rgba(99,102,241,0.18)" : "transparent", color: item.active ? "#a5b4fc" : "#64748b", fontWeight: item.active ? 600 : 500, fontSize: 13 }}>
                <span style={{ fontSize: 15 }}>{item.icon}</span>{item.label}
              </div>
            ))}
          </nav>
          <div style={{ padding: "0 12px" }}>
            <div style={{ fontSize: 10, color: "#334155", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 8, textTransform: "uppercase", paddingLeft: 4 }}>Pipeline</div>
            {STATUSES.map((status) => (
              <div key={status} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", borderRadius: 8, marginBottom: 2, background: "rgba(255,255,255,0.04)", cursor: "pointer" }} onClick={() => setFilterStatus(filterStatus === status ? "all" : status)}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_META[status].color, display: "inline-block" }} />
                  <span style={{ color: "#94a3b8", fontSize: 12 }}>{STATUS_META[status].label}</span>
                </div>
                <span style={{ color: "#fff", fontWeight: 700, fontSize: 12 }}>{stats[status]}</span>
              </div>
            ))}
          </div>
          <button onClick={logout} style={{ margin: "16px 12px 0", background: "#fff", color: "#0f172a", border: "none", borderRadius: 11, padding: "11px 14px", cursor: "pointer", fontWeight: 700, width: "calc(100% - 24px)" }}>Logout</button>
        </aside>
        <main style={{ flex: 1, padding: "28px 32px", minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, gap: 16 }}>
            <div>
              <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: 28, color: "#0f172a", lineHeight: 1.05 }}>Lead Dashboard</h1>
              <p style={{ color: "#64748b", fontSize: 14, marginTop: 6 }}>Manage contact form leads, track status, and convert clients with confidence.</p>
            </div>
            <button className="pill-btn" onClick={() => setShowAdd(true)} style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)", color: "#fff", border: "none", borderRadius: 12, padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 8px 24px rgba(99,102,241,0.24)", fontFamily: "'Space Grotesk',sans-serif" }}><span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Add Lead</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 14, marginBottom: 26 }}>
            <StatCard label="Total Leads" value={stats.total} accent="#6366f1" />
            <StatCard label="New Leads" value={stats.new} accent="#6366f1" />
            <StatCard label="Contacted" value={stats.contacted} accent="#f59e0b" />
            <StatCard label="Converted" value={stats.converted} accent="#10b981" />
            <StatCard label="Conv. Rate" value={`${convRate}%`} accent="#10b981" />
          </div>
          <div style={{ background: "#fff", borderRadius: 16, padding: "18px 20px", display: "flex", gap: 12, alignItems: "center", marginBottom: 18, border: "1.5px solid #e8eaed", flexWrap: "wrap" }}>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search by name, email, source…" style={{ flex: 1, minWidth: 200, padding: "11px 14px", borderRadius: 11, border: "1.5px solid #e2e8f0", fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: "11px 14px", borderRadius: 11, border: "1.5px solid #e2e8f0", fontSize: 13, color: "#374151", background: "#fff", cursor: "pointer" }}>
              <option value="all">All Statuses</option>
              {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
            </select>
            <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} style={{ padding: "11px 14px", borderRadius: 11, border: "1.5px solid #e2e8f0", fontSize: 13, color: "#374151", background: "#fff", cursor: "pointer" }}>
              <option value="all">All Sources</option>
              {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
            </select>
            {(search || filterStatus !== "all" || filterSource !== "all") && (
              <button onClick={() => { setSearch(""); setFilterStatus("all"); setFilterSource("all"); }} style={{ background: "#fee2e2", color: "#ef4444", border: "none", borderRadius: 11, padding: "11px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Clear</button>
            )}
          </div>
          {fetchError && <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "14px 18px", borderRadius: 14, marginBottom: 18 }}>{fetchError}</div>}
          {loading && <div style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>Loading leads…</div>}
          <div style={{ background: "#fff", borderRadius: 16, border: "1.5px solid #e8eaed", overflow: "hidden" }}>
            <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.4fr 1.3fr 1.2fr 1.8fr", padding: "16px 20px", background: "#f8fafc", borderBottom: "1.5px solid #e8eaed" }}>
              {['Name', 'Email', 'Source', 'Status', 'Added', 'Actions'].map((heading) => <div key={heading} style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", letterSpacing: "0.06em", textTransform: "uppercase" }}>{heading}</div>)}
            </div>
            {filteredLeads.length === 0 ? (
              <div style={{ padding: "56px", textAlign: "center", color: "#94a3b8", fontSize: 15 }}>
                <div style={{ fontSize: 42, marginBottom: 12 }}>🔍</div>
                No leads match your filters.
              </div>
            ) : filteredLeads.map((lead) => (
              <div key={lead._id} className="lead-row" style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.4fr 1.3fr 1.2fr 1.8fr", padding: "14px 20px", borderBottom: "1px solid #f1f5f9", alignItems: "center", cursor: "pointer" }} onClick={() => setSelectedId(lead._id)}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar name={lead.name} />
                  <div>
                    <div style={{ fontWeight: 600, color: "#0f172a", fontSize: 14, fontFamily: "'Space Grotesk',sans-serif" }}>{lead.name}</div>
                    {lead.notes.length > 0 && <div style={{ fontSize: 11, color: "#94a3b8" }}>📝 {lead.notes.length} note{lead.notes.length > 1 ? "s" : ""}</div>}
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "#475569", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lead.email}</div>
                <div style={{ fontSize: 12, color: "#64748b", fontWeight: 500 }}>{lead.source}</div>
                <div onClick={(e) => e.stopPropagation()}>
                  <select value={lead.status} onChange={(e) => quickStatus(lead._id, e.target.value)} style={{ padding: "8px 10px", borderRadius: 9, border: `1.5px solid ${STATUS_META[lead.status].color}`, fontSize: 12, fontWeight: 700, color: STATUS_META[lead.status].color, background: STATUS_META[lead.status].bg, cursor: "pointer" }}>
                    {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
                  </select>
                </div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{fmt(lead.createdAt)}</div>
                <div style={{ display: "flex", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                  <button onClick={() => setSelectedId(lead._id)} style={{ background: "#eef2ff", color: "#6366f1", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Edit</button>
                  <button onClick={() => handleDelete(lead._id)} style={{ background: "#fff1f2", color: "#ef4444", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Del</button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, fontSize: 12, color: "#94a3b8", textAlign: "right" }}>{filteredLeads.length} of {leads.length} leads shown</div>
        </main>
      </div>
      {selectedLead && <LeadModal lead={selectedLead} onClose={() => setSelectedId(null)} onSave={handleSave} onDelete={handleDelete} />}
      {showAdd && <AddLeadModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />}
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
