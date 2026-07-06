const { useState, useEffect, useRef } = React;

const STATUSES = ["new", "contacted", "converted"];
const STATUS_META = {
  new:       { label: "New", color: "#6366f1", bg: "rgba(99,102,241,0.1)", dot: "#6366f1" },
  contacted: { label: "Contacted", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", dot: "#f59e0b" },
  converted: { label: "Converted", color: "#10b981", bg: "rgba(16,185,129,0.1)", dot: "#10b981" },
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

// Color theme mapper helper
const getTheme = (dark) => ({
  bg: dark ? "#0b0f19" : "#f8fafc",
  cardBg: dark ? "#111827" : "#ffffff",
  border: dark ? "#1f2937" : "#e2e8f0",
  text: dark ? "#f9fafb" : "#0f172a",
  textMuted: dark ? "#9ca3af" : "#64748b",
  inputBg: dark ? "#1f2937" : "#ffffff",
  inputBorder: dark ? "#374151" : "#e2e8f0",
  sidebarBg: dark ? "#030712" : "#0f172a",
  rowHover: dark ? "rgba(255,255,255,0.02)" : "#f8faff",
  tableHeaderBg: dark ? "#1f2937" : "#f8fafc",
  modalBg: dark ? "#111827" : "#ffffff",
  cardShadow: dark ? "0 10px 30px rgba(0,0,0,0.3)" : "0 4px 20px rgba(15,23,42,0.05)",
  glowShadow: dark ? "0 0 20px rgba(99,102,241,0.2)" : "0 8px 24px rgba(99,102,241,0.15)",
});

function AuthPanel({ onLogin, onRegister, error, isRegister, onToggle, darkMode }) {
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

  const theme = getTheme(darkMode);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: theme.bg, padding: 24, transition: "all 0.3s ease" }}>
      <div style={{ width: "100%", maxWidth: 420, background: theme.cardBg, borderRadius: 24, border: `1.5px solid ${theme.border}`, boxShadow: theme.cardShadow, padding: 32, transition: "all 0.3s ease" }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: theme.text, fontFamily: "'Space Grotesk',sans-serif", letterSpacing: "-0.02em" }}>{isRegister ? "Create account" : "LeadFlow CRM"}</div>
          <p style={{ color: theme.textMuted, marginTop: 8, fontSize: 14 }}>{isRegister ? "Register a new admin user to manage leads." : "Sign in to manage incoming leads, follow-ups, and conversions."}</p>
        </div>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", marginBottom: 6, letterSpacing: "0.05em" }}>Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" required style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, marginBottom: 16, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
              
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", marginBottom: 6, letterSpacing: "0.05em" }}>Admin ID</label>
              <input type="text" value={adminId} onChange={(e) => setAdminId(e.target.value)} placeholder="e.g. 1001" required style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, marginBottom: 16, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
            </>
          )}
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", marginBottom: 6, letterSpacing: "0.05em" }}>Email Address</label>
          <input ref={emailRef} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@leadflow.com" required style={{ width: "100%", padding: "12px 14px", borderRadius: 12, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, marginBottom: 16, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
          
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, textTransform: "uppercase", marginBottom: 6, letterSpacing: "0.05em" }}>Password</label>
          <div style={{ position: "relative", marginBottom: 20 }}>
            <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required style={{ width: "100%", padding: "12px 14px", paddingRight: "44px", borderRadius: 12, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif" }} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: theme.textMuted, fontSize: 16 }}>{showPassword ? "👁️" : "👁️‍🗨️"}</button>
          </div>
          {error && <div style={{ marginBottom: 14, color: "#ef4444", fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}>⚠️ {error}</div>}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "none", background: loading ? "#a5b4fc" : "linear-gradient(135deg,#6366f1,#4f46e5)", color: "#fff", fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Space Grotesk',sans-serif", marginTop: 6, boxShadow: loading ? "none" : theme.glowShadow, transition: "all 0.2s" }}>
            {loading ? (isRegister ? "Registering..." : "Signing in...") : (isRegister ? "Create Account" : "Sign In")}
          </button>
        </form>
        <div style={{ marginTop: 20, fontSize: 13, color: theme.textMuted, textAlign: "center" }}>
          {isRegister ? "Already have an account?" : "New to LeadFlow?"}{" "}
          <button onClick={onToggle} style={{ border: `1px solid ${darkMode ? "#6366f1" : "#4f46e5"}`, background: "transparent", color: darkMode ? "#a5b4fc" : "#4f46e5", cursor: "pointer", fontWeight: 700, borderRadius: 10, padding: "10px 16px", marginTop: 12, width: "100%", transition: "all 0.2s" }}>
            {isRegister ? "Back to Sign In" : "Register Admin"}
          </button>
        </div>
      </div>
    </div>
  );
}

function NoteItem({ note, onDelete, darkMode }) {
  const theme = getTheme(darkMode);
  return (
    <div style={{ background: darkMode ? "#1f2937" : "#f8fafc", border: `1px solid ${theme.border}`, borderRadius: 8, padding: "9px 12px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 13, color: theme.text }}>
      <span>{note}</span>
      <button onClick={onDelete} title="Remove note" style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 16, lineHeight: 1 }}>×</button>
    </div>
  );
}

function Avatar({ name }) {
  const initials = name.split(" ").map((word) => word[0]).join("").slice(0, 2).toUpperCase();
  const hue = name.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 360;
  return (
    <div style={{ width: 38, height: 38, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: `hsl(${hue},70%,45%)`, color: "#fff", fontWeight: 700, fontSize: 13, fontFamily: "'Space Grotesk',sans-serif" }}>{initials}</div>
  );
}

function StatCard({ label, value, accent, darkMode }) {
  const theme = getTheme(darkMode);
  return (
    <div style={{ background: theme.cardBg, border: `1.5px solid ${theme.border}`, borderRadius: 16, padding: "18px 20px", minWidth: 120, flex: 1, borderTop: `4px solid ${accent}`, boxShadow: theme.cardShadow, transition: "all 0.3s ease" }}>
      <div style={{ fontSize: 26, fontWeight: 800, color: theme.text, fontFamily: "'Space Grotesk',sans-serif" }}>{value}</div>
      <div style={{ fontSize: 11, color: theme.textMuted, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", marginTop: 4 }}>{label}</div>
    </div>
  );
}

function LeadModal({ lead, onClose, onSave, onDelete, darkMode }) {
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

  const theme = getTheme(darkMode);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ width: "100%", maxWidth: 560, background: theme.cardBg, borderRadius: 24, overflow: "hidden", boxShadow: theme.cardShadow, border: `1.5px solid ${theme.border}` }}>
        <div style={{ background: "linear-gradient(135deg,#0f172a 0%,#1e3a5f 100%)", padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Avatar name={form.name || "?"} />
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 18, fontFamily: "'Space Grotesk',sans-serif" }}>{form.name || "Lead Details"}</div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>{form.email}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.16)", border: "none", color: "#fff", width: 34, height: 34, borderRadius: "50%", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>
        <div style={{ padding: "24px", maxHeight: "80vh", overflowY: "auto" }}>
          {[
            { label: "Full Name", key: "name", type: "text", placeholder: "e.g. Priya Sharma" },
            { label: "Email", key: "email", type: "email", placeholder: "e.g. priya@company.com" },
            { label: "Phone", key: "phone", type: "text", placeholder: "e.g. +91 98765 43210" },
          ].map((field) => (
            <div key={field.key} style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>{field.label}</label>
              <input type={field.type} value={form[field.key] || ""} placeholder={field.placeholder} ref={field.key === "name" ? inputRef : undefined} onChange={(e) => setField(field.key, e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, fontFamily: "'Inter',sans-serif", outline: "none" }} />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Source</label>
              <select value={form.source} onChange={(e) => setField("source", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, fontFamily: "'Inter',sans-serif" }}>
                {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Status</label>
              <select value={form.status} onChange={(e) => setField("status", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${STATUS_META[form.status]?.color || theme.inputBorder}`, background: STATUS_META[form.status]?.bg || theme.inputBg, color: STATUS_META[form.status]?.color || theme.text, fontSize: 14, fontFamily: "'Inter',sans-serif", fontWeight: 700 }}>
                {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 8, letterSpacing: "0.05em", textTransform: "uppercase" }}>Follow-up Notes</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 10 }}>
              {form.notes.length === 0 ? <div style={{ fontSize: 13, color: theme.textMuted, fontStyle: "italic" }}>No notes yet.</div> : form.notes.map((note, index) => <NoteItem key={index} note={note} onDelete={() => removeNote(index)} darkMode={darkMode} />)}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Add a follow-up note…" onKeyDown={(e) => e.key === "Enter" && addNote()} style={{ flex: 1, padding: "10px 13px", borderRadius: 10, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontFamily: "'Inter',sans-serif", outline: "none" }} />
              <button type="button" onClick={addNote} style={{ border: "none", borderRadius: 10, padding: "10px 16px", background: "#6366f1", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Add</button>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", borderTop: `1px solid ${theme.border}`, paddingTop: 18 }}>
            <button type="button" onClick={() => onDelete(lead._id)} style={{ background: darkMode ? "rgba(239,68,68,0.15)" : "#fee2e2", color: "#ef4444", border: "1.5px solid #ef4444", borderRadius: 10, padding: "11px 16px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>Delete Lead</button>
            <div style={{ marginLeft: "auto", display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" onClick={onClose} style={{ background: "transparent", border: `1.5px solid ${theme.border}`, color: theme.textMuted, borderRadius: 10, padding: "11px 18px", fontWeight: 700, cursor: "pointer", fontSize: 13 }}>Cancel</button>
              <button type="button" onClick={() => onSave(form)} style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)", color: "#fff", border: "none", borderRadius: 10, padding: "11px 18px", fontWeight: 700, cursor: "pointer", fontSize: 13, boxShadow: theme.glowShadow }}>Save Changes</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddLeadModal({ onClose, onAdd, darkMode }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", source: "Contact Form", status: "new", notes: [] });
  const [error, setError] = useState("");
  const inputRef = useRef();

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 80); }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const valid = form.name.trim() && form.email.trim();

  const theme = getTheme(darkMode);

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ width: "100%", maxWidth: 500, background: theme.cardBg, borderRadius: 24, boxShadow: theme.cardShadow, border: `1.5px solid ${theme.border}`, overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg,#6366f1 0%,#4f46e5 100%)", padding: "22px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 18, fontFamily: "'Space Grotesk',sans-serif" }}>Add New Lead</div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.18)", border: "none", color: "#fff", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
        </div>
        <div style={{ padding: "22px 24px" }}>
          {error && <div style={{ color: "#dc2626", marginBottom: 16, fontSize: 13 }}>{error}</div>}
          {[
            { label: "Full Name*", key: "name", type: "text", placeholder: "e.g. Priya Sharma" },
            { label: "Email*", key: "email", type: "email", placeholder: "e.g. priya@company.com" },
            { label: "Phone", key: "phone", type: "text", placeholder: "e.g. +91 12345 12345" },
          ].map((field) => (
            <div key={field.key} style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>{field.label}</label>
              <input type={field.type} value={form[field.key]} placeholder={field.placeholder} ref={field.key === "name" ? inputRef : undefined} onChange={(e) => setField(field.key, e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, fontFamily: "'Inter',sans-serif", outline: "none" }} />
            </div>
          ))}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>Source</label>
              <select value={form.source} onChange={(e) => setField("source", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, fontFamily: "'Inter',sans-serif" }}>
                {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textMuted, marginBottom: 5, letterSpacing: "0.05em", textTransform: "uppercase" }}>Status</label>
              <select value={form.status} onChange={(e) => setField("status", e.target.value)} style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, fontFamily: "'Inter',sans-serif" }}>
                {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
              </select>
            </div>
          </div>
          <button disabled={!valid} onClick={() => valid ? onAdd(form) : setError("Name and email are required.")} style={{ width: "100%", padding: "12px 14px", borderRadius: 11, border: "none", background: valid ? "linear-gradient(135deg,#6366f1,#4f46e5)" : theme.inputBorder, color: valid ? "#fff" : theme.textMuted, fontWeight: 700, cursor: valid ? "pointer" : "not-allowed", fontFamily: "'Space Grotesk',sans-serif", boxShadow: valid ? theme.glowShadow : "none" }}>Add Lead</button>
        </div>
      </div>
    </div>
  );
}

// Subcomponent: Pipeline Funnel Widget
function PipelineFunnel({ stats, darkMode }) {
  const theme = getTheme(darkMode);
  const newCount = stats.new;
  const contactedCount = stats.contacted;
  const convertedCount = stats.converted;
  const total = stats.total;

  const getPercentage = (count) => {
    return total ? Math.round((count / total) * 100) : 0;
  };

  return (
    <div style={{ background: theme.cardBg, border: `1.5px solid ${theme.border}`, borderRadius: 18, padding: "20px", boxShadow: theme.cardShadow, transition: "all 0.3s ease" }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: theme.text, fontFamily: "'Space Grotesk',sans-serif", display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <span>📈</span> Pipeline Conversion Funnel
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {[
          { label: "New Leads", count: newCount, pct: getPercentage(newCount), color: "#6366f1" },
          { label: "Contacted", count: contactedCount, pct: getPercentage(contactedCount), color: "#f59e0b" },
          { label: "Converted", count: convertedCount, pct: getPercentage(convertedCount), color: "#10b981" },
        ].map((stage, idx) => (
          <div key={stage.label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, fontSize: 12 }}>
              <span style={{ fontWeight: 700, color: theme.text }}>{stage.label}</span>
              <span style={{ color: theme.textMuted }}>{stage.count} ({stage.pct}%)</span>
            </div>
            <div style={{ height: 8, background: darkMode ? "#1f2937" : "#e2e8f0", borderRadius: 4, overflow: "hidden", display: "flex" }}>
              <div style={{ width: `${stage.pct}%`, background: stage.color, borderRadius: 4, transition: "width 0.6s ease" }} />
            </div>
            {idx < 2 && (
              <div style={{ display: "flex", justifyContent: "center", margin: "4px 0 -4px", color: theme.textMuted, fontSize: 10 }}>
                ↓ conversion drop-off
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Subcomponent: Recent Activity log parsed from current leads
function ActivityLog({ leads, darkMode }) {
  const theme = getTheme(darkMode);
  
  // Sort leads to generate simulated activities
  const recentActivities = [...leads]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)
    .map((lead) => {
      let icon = "➕";
      let msg = "";
      if (lead.status === "converted") {
        icon = "🎉";
        msg = `Converted lead ${lead.name}`;
      } else if (lead.status === "contacted") {
        icon = "📞";
        msg = `Contacted lead ${lead.name}`;
      } else {
        msg = `Acquired new lead ${lead.name} via ${lead.source}`;
      }
      return {
        id: lead._id,
        icon,
        msg,
        time: fmt(lead.createdAt),
      };
    });

  return (
    <div style={{ background: theme.cardBg, border: `1.5px solid ${theme.border}`, borderRadius: 18, padding: "20px", boxShadow: theme.cardShadow, transition: "all 0.3s ease" }}>
      <div style={{ fontSize: 15, fontWeight: 800, color: theme.text, fontFamily: "'Space Grotesk',sans-serif", display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <span>🔔</span> Live Activity Logs
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {recentActivities.length === 0 ? (
          <div style={{ fontSize: 12, color: theme.textMuted, fontStyle: "italic", textAlign: "center", padding: "10px 0" }}>No recent activity.</div>
        ) : (
          recentActivities.map((act) => (
            <div key={act.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <span style={{ fontSize: 14, background: darkMode ? "#1f2937" : "#f1f5f9", padding: 6, borderRadius: 8, display: "inline-block" }}>{act.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 500, color: theme.text, lineHeight: 1.3 }}>{act.msg}</div>
                <div style={{ fontSize: 10, color: theme.textMuted, marginTop: 2 }}>{act.time}</div>
              </div>
            </div>
          ))
        )}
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

  // Read dark mode state from local storage or defaults to dark mode (which looks extremely premium!)
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("leadflow_dark");
    return saved !== null ? saved === "true" : true; 
  });

  useEffect(() => {
    localStorage.setItem("leadflow_dark", darkMode);
  }, [darkMode]);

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

  const handleAdd = async (newLead) => {
    try {
      const lead = await fetchApi("/api/leads", token, { method: "POST", body: JSON.stringify(newLead) });
      setLeads((prev) => [lead, ...prev]);
      setShowAdd(false);
      showToast("Lead added successfully.");
    } catch (err) {
      showToast(err.error || err.message || "Could not add lead.", "#ef4444");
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

  const theme = getTheme(darkMode);

  if (!token) return <AuthPanel onLogin={handleLogin} onRegister={handleRegister} error={authError} isRegister={isRegister} onToggle={() => { setIsRegister((prev) => !prev); setAuthError(""); }} darkMode={darkMode} />;

  return (
    <>
      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: toast.color, color: "#fff", padding: "12px 22px", borderRadius: 12, fontWeight: 600, fontSize: 14, zIndex: 2000, boxShadow: "0 10px 30px rgba(15,23,42,0.18)", animation: "slideUp 0.25s ease" }}>{toast.message}</div>
      )}
      <div style={{ display: "flex", minHeight: "100vh", background: theme.bg, color: theme.text, transition: "all 0.3s ease" }}>
        
        {/* SIDEBAR PANEL */}
        <aside style={{ width: 240, background: theme.sidebarBg, display: "flex", flexDirection: "column", padding: "0 0 24px", flexShrink: 0, position: "sticky", top: 0, height: "100vh", borderRight: darkMode ? "1px solid #1f2937" : "none", transition: "all 0.3s ease" }}>
          <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, boxShadow: theme.glowShadow }}>⚡</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, fontFamily: "'Space Grotesk',sans-serif", lineHeight: 1.1, letterSpacing: "-0.01em" }}>LeadFlow</div>
                <div style={{ color: "#64748b", fontSize: 10, letterSpacing: "0.08em", fontWeight: 700 }}>CRM PLATFORM</div>
              </div>
            </div>
          </div>
          
          <nav style={{ padding: "16px 12px", flex: 1 }}>
            {[{ icon: "📊", label: "Dashboard", active: true },{ icon: "👥", label: "All Leads" },{ icon: "📝", label: "Follow-ups" },{ icon: "⚙️", label: "Settings" },].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderRadius: 10, marginBottom: 4, cursor: "pointer", background: item.active ? "rgba(99,102,241,0.15)" : "transparent", color: item.active ? "#a5b4fc" : "#64748b", fontWeight: item.active ? 700 : 500, fontSize: 13.5, transition: "all 0.15s" }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>{item.label}
              </div>
            ))}
          </nav>

          <div style={{ padding: "0 16px" }}>
            <div style={{ fontSize: 10, color: "#475569", letterSpacing: "0.1em", fontWeight: 700, marginBottom: 10, textTransform: "uppercase", paddingLeft: 4 }}>Leads Summary</div>
            {STATUSES.map((status) => (
              <div key={status} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", borderRadius: 10, marginBottom: 4, background: "rgba(255,255,255,0.03)", cursor: "pointer", border: "1px solid rgba(255,255,255,0.02)" }} onClick={() => setFilterStatus(filterStatus === status ? "all" : status)}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: STATUS_META[status].color, display: "inline-block" }} />
                  <span style={{ color: "#94a3b8", fontSize: 12.5 }}>{STATUS_META[status].label}</span>
                </div>
                <span style={{ color: "#fff", fontWeight: 700, fontSize: 12 }}>{stats[status]}</span>
              </div>
            ))}
          </div>

          <button onClick={logout} style={{ margin: "24px 16px 0", background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "1.5px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "11px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13, width: "calc(100% - 32px)", transition: "all 0.2s" }}>Sign Out</button>
        </aside>

        {/* MAIN PANEL CONTENT */}
        <main style={{ flex: 1, padding: "28px 40px", minWidth: 0, transition: "all 0.3s ease" }}>
          
          {/* HEADER SECTION WITH THEME TOGGLE */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, gap: 16 }}>
            <div>
              <h1 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 850, fontSize: 32, color: theme.text, lineHeight: 1.05, letterSpacing: "-0.02em" }}>Lead Dashboard</h1>
              <p style={{ color: theme.textMuted, fontSize: 14.5, marginTop: 6 }}>Manage incoming leads, track follow-ups, and convert customers securely.</p>
            </div>
            
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {/* Unique Sun/Moon Theme Toggle */}
              <button onClick={() => setDarkMode(!darkMode)} title="Toggle theme" style={{ width: 44, height: 44, borderRadius: "50%", background: theme.cardBg, border: `1.5px solid ${theme.border}`, cursor: "pointer", fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: theme.cardShadow, transition: "all 0.2s" }}>
                {darkMode ? "☀️" : "🌙"}
              </button>

              <button className="pill-btn" onClick={() => setShowAdd(true)} style={{ background: "linear-gradient(135deg,#6366f1,#4f46e5)", color: "#fff", border: "none", borderRadius: 12, padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 10, boxShadow: theme.glowShadow, fontFamily: "'Space Grotesk',sans-serif", transition: "all 0.2s" }}>
                <span style={{ fontSize: 20, lineHeight: 1 }}>+</span> Add Lead
              </button>
            </div>
          </div>

          {/* STATS HIGHLIGHT CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
            <StatCard label="Total Pipeline" value={stats.total} accent="#6366f1" darkMode={darkMode} />
            <StatCard label="New Requests" value={stats.new} accent="#6366f1" darkMode={darkMode} />
            <StatCard label="In Progress" value={stats.contacted} accent="#f59e0b" darkMode={darkMode} />
            <StatCard label="Converted" value={stats.converted} accent="#10b981" darkMode={darkMode} />
            <StatCard label="Conversion" value={`${convRate}%`} accent="#10b981" darkMode={darkMode} />
          </div>

          {/* TWO COLUMN CONTENT LAYOUT */}
          <div style={{ display: "flex", gap: 24, alignItems: "flex-start", flexWrap: "wrap" }}>
            
            {/* LEFT COLUMN: FILTERS & LEADS LIST TABLE */}
            <div style={{ flex: "2.3 1 500px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
              
              {/* FILTERS CONTAINER */}
              <div style={{ background: theme.cardBg, borderRadius: 18, padding: "18px 20px", display: "flex", gap: 12, alignItems: "center", border: `1.5px solid ${theme.border}`, boxShadow: theme.cardShadow, flexWrap: "wrap", transition: "all 0.3s ease" }}>
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Search name, email, or source..." style={{ flex: 1, minWidth: 200, padding: "11px 14px", borderRadius: 11, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 14, outline: "none", fontFamily: "'Inter',sans-serif", transition: "all 0.3s ease" }} />
                
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ padding: "11px 14px", borderRadius: 11, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 13, cursor: "pointer", transition: "all 0.3s ease" }}>
                  <option value="all">All Statuses</option>
                  {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
                </select>
                
                <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} style={{ padding: "11px 14px", borderRadius: 11, border: `1.5px solid ${theme.inputBorder}`, background: theme.inputBg, color: theme.text, fontSize: 13, cursor: "pointer", transition: "all 0.3s ease" }}>
                  <option value="all">All Sources</option>
                  {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
                </select>
                
                {(search || filterStatus !== "all" || filterSource !== "all") && (
                  <button onClick={() => { setSearch(""); setFilterStatus("all"); setFilterSource("all"); }} style={{ background: "rgba(239,68,68,0.15)", color: "#ef4444", border: "none", borderRadius: 11, padding: "11px 18px", cursor: "pointer", fontSize: 12.5, fontWeight: 700, transition: "all 0.2s" }}>Clear Filters</button>
                )}
              </div>

              {/* LEADS LIST TABLE */}
              {fetchError && <div style={{ background: "#fee2e2", color: "#b91c1c", padding: "14px 18px", borderRadius: 14 }}>⚠️ {fetchError}</div>}
              {loading && <div style={{ padding: "40px", textAlign: "center", color: theme.textMuted }}>Loading leads database...</div>}
              
              <div style={{ background: theme.cardBg, borderRadius: 18, border: `1.5px solid ${theme.border}`, boxShadow: theme.cardShadow, overflow: "hidden", transition: "all 0.3s ease" }}>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.4fr 1.3fr 1.2fr 1.6fr", padding: "16px 20px", background: theme.tableHeaderBg, borderBottom: `1.5px solid ${theme.border}`, transition: "all 0.3s ease" }}>
                  {['Name', 'Email', 'Source', 'Status', 'Date Added', 'Actions'].map((heading) => <div key={heading} style={{ fontSize: 11, fontWeight: 700, color: theme.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>{heading}</div>)}
                </div>
                
                {filteredLeads.length === 0 ? (
                  <div style={{ padding: "64px", textAlign: "center", color: theme.textMuted }}>
                    <div style={{ fontSize: 44, marginBottom: 12 }}>🔍</div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>No leads match your criteria.</div>
                    <p style={{ fontSize: 13, marginTop: 4 }}>Try clearing the filters or add a new lead.</p>
                  </div>
                ) : filteredLeads.map((lead) => (
                  <div key={lead._id} className="lead-row" style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1.4fr 1.3fr 1.2fr 1.6fr", padding: "14px 20px", borderBottom: `1px solid ${theme.border}`, alignItems: "center", cursor: "pointer", transition: "all 0.15s" }} onClick={() => setSelectedId(lead._id)}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={lead.name} />
                      <div>
                        <div style={{ fontWeight: 700, color: theme.text, fontSize: 14, fontFamily: "'Space Grotesk',sans-serif" }}>{lead.name}</div>
                        {lead.notes.length > 0 && <div style={{ fontSize: 11, color: "#10b981", fontWeight: 500, marginTop: 2 }}>📝 {lead.notes.length} follow-up note{lead.notes.length > 1 ? "s" : ""}</div>}
                      </div>
                    </div>
                    <div style={{ fontSize: 13, color: theme.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lead.email}</div>
                    <div style={{ fontSize: 12.5, color: theme.text, fontWeight: 500 }}>{lead.source}</div>
                    <div onClick={(e) => e.stopPropagation()}>
                      <select value={lead.status} onChange={(e) => quickStatus(lead._id, e.target.value)} style={{ padding: "7px 10px", borderRadius: 8, border: `1.5px solid ${STATUS_META[lead.status].color}`, fontSize: 12, fontWeight: 700, color: STATUS_META[lead.status].color, background: STATUS_META[lead.status].bg, cursor: "pointer", outline: "none" }}>
                        {STATUSES.map((status) => <option key={status} value={status}>{STATUS_META[status].label}</option>)}
                      </select>
                    </div>
                    <div style={{ fontSize: 12, color: theme.textMuted }}>{fmt(lead.createdAt)}</div>
                    <div style={{ display: "flex", gap: 8 }} onClick={(e) => e.stopPropagation()}>
                      <button onClick={() => setSelectedId(lead._id)} style={{ background: "rgba(99,102,241,0.12)", color: "#8b5cf6", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 12, fontWeight: 750, transition: "all 0.15s" }}>Edit</button>
                      <button onClick={() => handleDelete(lead._id)} style={{ background: "rgba(239,68,68,0.12)", color: "#ef4444", border: "none", borderRadius: 8, padding: "8px 12px", cursor: "pointer", fontSize: 12, fontWeight: 750, transition: "all 0.15s" }}>Del</button>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 12.5, color: theme.textMuted, textAlign: "right", paddingRight: 4 }}>Showing {filteredLeads.length} of {leads.length} leads in database</div>
            </div>

            {/* RIGHT COLUMN: ANALYTICS & ACTIVITY LOG */}
            <div style={{ flex: "1 1 280px", display: "flex", flexDirection: "column", gap: 20 }}>
              <PipelineFunnel stats={stats} darkMode={darkMode} />
              <ActivityLog leads={leads} darkMode={darkMode} />
            </div>

          </div>
        </main>
      </div>

      {/* POPUP MODALS */}
      {selectedLead && <LeadModal lead={selectedLead} onClose={() => setSelectedId(null)} onSave={handleSave} onDelete={handleDelete} darkMode={darkMode} />}
      {showAdd && <AddLeadModal onClose={() => setShowAdd(false)} onAdd={handleAdd} darkMode={darkMode} />}
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
