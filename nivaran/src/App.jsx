import { useState, useMemo, useRef } from "react";
import {
  Construction, Lightbulb, Trash2, Droplets, AlertTriangle,
  MapPin, Camera, ThumbsUp, Check, Clock, X, Send,
  Users, Filter, Sparkles, Loader, ShieldCheck,
} from "lucide-react";
import { generateComplaintDescription } from "./config";

// ── Design Tokens ─────────────────────────────────────────────
const INK        = "#1F2933";
const INK_SOFT   = "#2B333C";
const PAPER      = "#F3ECDC";
const PAPER_DIM  = "#E8DFC9";
const MARIGOLD   = "#E2A33B";
const TERRACOTTA = "#C1502E";
const MOSS       = "#4F7259";
const TEXT_DARK  = "#2A2521";
const TEXT_MUTED = "#6B635A";
const MUTED_INK  = "#9AA5AE";
const AI_PURPLE  = "#7C5CBF";

// ── Static Data ────────────────────────────────────────────────
const CATEGORIES = [
  { id: "Pothole",     label: "Pothole",     icon: Construction },
  { id: "Streetlight", label: "Streetlight", icon: Lightbulb    },
  { id: "Garbage",     label: "Garbage",     icon: Trash2       },
  { id: "Drainage",    label: "Drainage",    icon: Droplets     },
  { id: "Other",       label: "Other",       icon: AlertTriangle},
];

const STATUS_META = {
  reported:    { label: "Reported",    color: TERRACOTTA },
  in_progress: { label: "In Progress", color: MARIGOLD   },
  resolved:    { label: "Resolved",    color: MOSS       },
};
const STATUS_ORDER = ["reported", "in_progress", "resolved"];

const SEED = [
  { id: "NV-2026-0042", category: "Pothole",     location: "Gandhipuram, near Bus Stand",   description: "Deep pothole at the signal causing two-wheeler skids after rain.",        status: "in_progress", upvotes: 23, daysAgo: 6  },
  { id: "NV-2026-0039", category: "Streetlight", location: "RS Puram, 5th Cross Street",    description: "Streetlight has been off for two weeks — the stretch is unsafe at night.", status: "reported",    upvotes: 11, daysAgo: 3  },
  { id: "NV-2026-0035", category: "Garbage",     location: "Peelamedu, near Bus Stop",      description: "Garbage not collected for over a week, pile spilling onto the road.",      status: "resolved",    upvotes: 31, daysAgo: 12 },
  { id: "NV-2026-0031", category: "Drainage",    location: "Saravanampatti, Main Road",     description: "Open drain overflowing, water stagnating outside houses.",                status: "in_progress", upvotes: 18, daysAgo: 8  },
  { id: "NV-2026-0028", category: "Pothole",     location: "Ukkadam, near Market",          description: "Cluster of potholes slowing traffic and damaging vehicles.",              status: "reported",    upvotes: 9,  daysAgo: 2  },
];

// ── Helpers ────────────────────────────────────────────────────
const ticketId = (n) => `NV-2026-${String(n).padStart(4, "0")}`;
const timeAgo  = (d) => d === 0 ? "today" : d === 1 ? "1 day ago" : `${d} days ago`;

// ── Small UI Pieces ────────────────────────────────────────────
function StampBadge({ status }) {
  const meta = STATUS_META[status];
  const Icon = status === "resolved" ? Check : status === "in_progress" ? Clock : AlertTriangle;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold uppercase tracking-wide select-none"
      style={{ borderColor: meta.color, color: meta.color, transform: "rotate(-5deg)", fontFamily: "'IBM Plex Mono',monospace" }}>
      <Icon size={11} />{meta.label}
    </span>
  );
}

function AIBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full"
      style={{ background: AI_PURPLE + "22", color: AI_PURPLE, border: `1px solid ${AI_PURPLE}55` }}>
      <Sparkles size={10} /> AI
    </span>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="rounded-xl p-4" style={{ background: INK_SOFT }}>
      <p className="text-3xl font-bold" style={{ color, fontFamily: "'Roboto Slab',serif" }}>{value}</p>
      <p className="text-xs uppercase tracking-wide mt-1" style={{ color: MUTED_INK }}>{label}</p>
    </div>
  );
}

// ── Ticket Card ────────────────────────────────────────────────
function TicketCard({ issue, onUpvote }) {
  const cat  = CATEGORIES.find(c => c.id === issue.category) || CATEGORIES[4];
  const Icon = cat.icon;
  return (
    <div className="relative rounded-lg shadow-lg p-5" style={{ background: PAPER, color: TEXT_DARK }}>
      {/* punch holes */}
      {[{left:-8},{right:-8}].map((pos,i) => (
        <div key={i} className="absolute rounded-full" style={{ ...pos, top:"50%", transform:"translateY(-50%)", width:16, height:16, background:INK }} />
      ))}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <Icon size={16} style={{ color: TEXT_MUTED }} />
          <span className="text-xs font-semibold" style={{ color: TEXT_MUTED, fontFamily:"'IBM Plex Mono',monospace" }}>{issue.id}</span>
        </div>
        <StampBadge status={issue.status} />
      </div>
      <hr className="border-dashed mb-3" style={{ borderColor: PAPER_DIM }} />
      <h3 className="font-bold text-sm mb-1" style={{ fontFamily:"'Roboto Slab',serif" }}>{cat.label} · {issue.location}</h3>
      <p className="text-xs mb-4" style={{ color: TEXT_MUTED }}>{issue.description}</p>
      <div className="flex items-center justify-between text-xs" style={{ color: TEXT_MUTED }}>
        <span>{timeAgo(issue.daysAgo)}</span>
        <button onClick={onUpvote}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-semibold"
          style={{ background: PAPER_DIM, color: TEXT_DARK }}>
          <ThumbsUp size={12} /> Me too · {issue.upvotes}
        </button>
      </div>
    </div>
  );
}

// ── Report Form ────────────────────────────────────────────────
function ReportForm({ category, setCategory, location, setLocation,
                      description, setDescription, photoName, setPhotoName,
                      fileRef, onSubmit }) {

  const [keywords,  setKeywords]  = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMsg,     setAiMsg]     = useState({ type:"", text:"" });

  async function handleGenerate() {
    if (!keywords.trim()) { setAiMsg({ type:"error", text:"Type a few keywords first." }); return; }
    setAiMsg({ type:"", text:"" });
    setAiLoading(true);
    try {
      const result = await generateComplaintDescription(keywords, category, location);
      setDescription(result);
      setAiMsg({ type:"success", text:"Description generated — edit it below if needed." });
    } catch (e) {
      if (e.message === "NO_API_KEY") {
        setAiMsg({ type:"error", text:"API key missing — open src/config.js and paste your Gemini key." });
      } else {
        setAiMsg({ type:"error", text:"Could not generate. Type the description manually." });
      }
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="mb-10 rounded-xl p-6" style={{ background: PAPER }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-bold text-base" style={{ color: TEXT_DARK, fontFamily:"'Roboto Slab',serif" }}>
          New notice · {category}
        </h3>
        <button onClick={() => setCategory(null)} style={{ color: TEXT_MUTED }}><X size={18} /></button>
      </div>

      {/* Location */}
      <label className="block text-xs font-semibold mb-1" style={{ color: TEXT_MUTED }}>Location *</label>
      <div className="flex items-center gap-2 rounded-lg px-3 py-2 mb-4" style={{ background: PAPER_DIM }}>
        <MapPin size={15} style={{ color: TEXT_MUTED }} />
        <input value={location} onChange={e => setLocation(e.target.value)}
          placeholder="e.g. Gandhipuram, near Bus Stand"
          className="w-full bg-transparent text-sm focus:outline-none" style={{ color: TEXT_DARK }} />
      </div>

      {/* ─── AI SECTION ─── */}
      <div className="rounded-xl p-4 mb-4" style={{ background: AI_PURPLE+"11", border:`1.5px solid ${AI_PURPLE}33` }}>
        <div className="flex items-center gap-2 mb-1">
          <AIBadge />
          <span className="text-xs font-bold" style={{ color: AI_PURPLE }}>
            Auto-generate formal description from keywords
          </span>
        </div>
        <p className="text-xs mb-3" style={{ color: TEXT_MUTED }}>
          Type a few casual words — AI will convert them into a proper formal complaint automatically.
        </p>
        <div className="flex gap-2">
          <input
            value={keywords}
            onChange={e => setKeywords(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleGenerate()}
            placeholder='e.g. "road broken near temple" or "light not working 2 weeks"'
            className="flex-1 rounded-lg px-3 py-2 text-sm focus:outline-none"
            style={{ background: PAPER, color: TEXT_DARK, border:`1px solid ${AI_PURPLE}44` }}
          />
          <button onClick={handleGenerate} disabled={aiLoading}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold whitespace-nowrap"
            style={{ background: AI_PURPLE, color:"#fff", opacity: aiLoading ? 0.7 : 1 }}>
            {aiLoading
              ? <><Loader size={14} className="animate-spin" /> Generating…</>
              : <><Sparkles size={14} /> Generate</>}
          </button>
        </div>
        {aiMsg.text && (
          <p className="text-xs mt-2 font-medium" style={{ color: aiMsg.type === "error" ? TERRACOTTA : MOSS }}>
            {aiMsg.type === "success" ? "✓ " : "⚠ "}{aiMsg.text}
          </p>
        )}
      </div>

      {/* Description */}
      <label className="block text-xs font-semibold mb-1" style={{ color: TEXT_MUTED }}>
        Description * {description && <span style={{ color: AI_PURPLE }}>(AI generated — edit if needed)</span>}
      </label>
      <textarea
        value={description} onChange={e => setDescription(e.target.value)}
        placeholder="Describe the issue, or use the AI above to auto-fill"
        rows={3} required
        className="w-full rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none resize-none"
        style={{ background: PAPER_DIM, color: TEXT_DARK }}
      />

      {/* Actions */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button type="button" onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 text-sm font-semibold rounded-lg px-3 py-2"
          style={{ background: PAPER_DIM, color: TEXT_DARK }}>
          <Camera size={15} /> {photoName || "Attach a photo (optional)"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={e => setPhotoName(e.target.files[0]?.name || null)} />

        <button onClick={onSubmit}
          disabled={!location.trim() || !description.trim()}
          className="inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-bold"
          style={{
            background: (!location.trim() || !description.trim()) ? INK_SOFT : INK,
            color: PAPER,
            cursor: (!location.trim() || !description.trim()) ? "not-allowed" : "pointer",
          }}>
          <Send size={14} /> Pin notice
        </button>
      </div>
    </div>
  );
}

// ── Citizen View ───────────────────────────────────────────────
function CitizenView({ issues, myIds, category, setCategory, location, setLocation,
                       description, setDescription, photoName, setPhotoName,
                       fileRef, onSubmit, onUpvote }) {

  const myIssues   = issues.filter(i => myIds.includes(i.id));
  const sortedAll  = [...issues].sort((a,b) => b.upvotes - a.upvotes);

  return (
    <main className="px-4 sm:px-10 py-8 max-w-5xl mx-auto">

      {/* Hero */}
      <section className="mb-10">
        <p className="text-xs font-bold uppercase tracking-widest mb-2"
          style={{ color: MARIGOLD, fontFamily:"'IBM Plex Mono',monospace" }}>
          Spot it · Pin it · Track it
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold leading-tight mb-3"
          style={{ color: PAPER, fontFamily:"'Roboto Slab',serif" }}>
          Every pothole, dark street &<br className="hidden sm:block" /> overflowing drain deserves a ticket.
        </h2>
        <p className="text-sm max-w-lg" style={{ color: MUTED_INK }}>
          Pick the issue type, mark where it is, describe it — your ward office gets a tracked notice, not a WhatsApp message that disappears.
        </p>
      </section>

      {/* Category Selector */}
      <section className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: MUTED_INK }}>
          Step 1 — What is the issue?
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {CATEGORIES.map(c => {
            const Icon   = c.icon;
            const active = category === c.id;
            return (
              <button key={c.id} onClick={() => setCategory(c.id)}
                className="flex flex-col items-center gap-2 rounded-xl py-4 transition-all hover:-translate-y-1"
                style={active
                  ? { background: MARIGOLD, color: INK }
                  : { background: INK_SOFT,  color: PAPER }}>
                <Icon size={22} />
                <span className="text-xs font-semibold">{c.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Report Form */}
      {category && (
        <>
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: MUTED_INK }}>
            Step 2 — Fill in the details
          </p>
          <ReportForm
            category={category} setCategory={setCategory}
            location={location} setLocation={setLocation}
            description={description} setDescription={setDescription}
            photoName={photoName} setPhotoName={setPhotoName}
            fileRef={fileRef} onSubmit={onSubmit}
          />
        </>
      )}

      {/* My Notices */}
      {myIssues.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck size={16} style={{ color: MARIGOLD }} />
            <h3 className="text-sm font-bold uppercase tracking-widest"
              style={{ color: PAPER, fontFamily:"'IBM Plex Mono',monospace" }}>My notices</h3>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            {myIssues.map(i => <TicketCard key={i.id} issue={i} onUpvote={() => onUpvote(i.id)} />)}
          </div>
        </section>
      )}

      {/* Nearby Board */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Users size={16} style={{ color: MARIGOLD }} />
          <h3 className="text-sm font-bold uppercase tracking-widest"
            style={{ color: PAPER, fontFamily:"'IBM Plex Mono',monospace" }}>Nearby board</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-5">
          {sortedAll.map(i => <TicketCard key={i.id} issue={i} onUpvote={() => onUpvote(i.id)} />)}
        </div>
      </section>
    </main>
  );
}

// ── Admin View ─────────────────────────────────────────────────
function AdminView({ issues, stats, statusFilter, setStatusFilter, onStatusChange }) {
  const maxCat = Math.max(1, ...Object.values(stats.byCategory));
  return (
    <main className="px-4 sm:px-10 py-8 max-w-6xl mx-auto">

      <section className="mb-8">
        <h2 className="text-2xl font-bold mb-1" style={{ color: PAPER, fontFamily:"'Roboto Slab',serif" }}>
          Ward control room
        </h2>
        <p className="text-sm" style={{ color: MUTED_INK }}>
          Every citizen notice — one place to triage and resolve.
        </p>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total"       value={stats.total}               color={PAPER}      />
        <StatCard label="Reported"    value={stats.byStatus.reported}    color={TERRACOTTA} />
        <StatCard label="In Progress" value={stats.byStatus.in_progress} color={MARIGOLD}   />
        <StatCard label="Resolved"    value={stats.byStatus.resolved}    color={MOSS}       />
      </section>

      {/* Category Bar Chart */}
      <section className="rounded-xl p-5 mb-8" style={{ background: INK_SOFT }}>
        <h3 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: MUTED_INK }}>
          Complaints by category
        </h3>
        <div className="space-y-3">
          {CATEGORIES.map(c => {
            const count = stats.byCategory[c.id] || 0;
            return (
              <div key={c.id} className="flex items-center gap-3">
                <span className="text-xs w-24" style={{ color: PAPER }}>{c.label}</span>
                <div className="flex-1 rounded-full h-2" style={{ background: INK }}>
                  <div className="h-2 rounded-full transition-all"
                    style={{ width:`${(count/maxCat)*100}%`, background: MARIGOLD }} />
                </div>
                <span className="text-xs w-5 text-right" style={{ color: MUTED_INK }}>{count}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter */}
      <section className="flex items-center gap-2 mb-4 flex-wrap">
        <Filter size={14} style={{ color: MUTED_INK }} />
        {["all","reported","in_progress","resolved"].map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className="px-3 py-1.5 rounded-full text-xs font-semibold"
            style={statusFilter===s
              ? { background: MARIGOLD, color: INK }
              : { background: INK_SOFT,  color: MUTED_INK }}>
            {s === "all" ? "All" : STATUS_META[s].label}
          </button>
        ))}
      </section>

      {/* Table */}
      <section className="rounded-xl overflow-hidden" style={{ background: PAPER }}>
        <div className="grid grid-cols-12 px-4 py-3 text-xs font-bold uppercase tracking-wide"
          style={{ background: PAPER_DIM, color: TEXT_MUTED }}>
          <span className="col-span-2">Ticket</span>
          <span className="col-span-2">Category</span>
          <span className="col-span-3">Location</span>
          <span className="col-span-1 text-center">Votes</span>
          <span className="col-span-1 text-center">Age</span>
          <span className="col-span-3 text-right">Status</span>
        </div>
        {issues.length === 0
          ? <p className="px-4 py-8 text-center text-sm" style={{ color: TEXT_MUTED }}>
              No notices match this filter.
            </p>
          : issues.map(i => {
              const cat  = CATEGORIES.find(c => c.id === i.category) || CATEGORIES[4];
              const Icon = cat.icon;
              return (
                <div key={i.id}
                  className="grid grid-cols-12 px-4 py-3 items-center border-t text-sm"
                  style={{ borderColor: PAPER_DIM, color: TEXT_DARK }}>
                  <span className="col-span-2 font-semibold text-xs"
                    style={{ fontFamily:"'IBM Plex Mono',monospace" }}>{i.id}</span>
                  <span className="col-span-2 flex items-center gap-1 text-xs">
                    <Icon size={13} style={{ color: TEXT_MUTED }} /> {cat.label}
                  </span>
                  <span className="col-span-3 text-xs truncate" title={i.location}>{i.location}</span>
                  <span className="col-span-1 text-center text-xs">{i.upvotes}</span>
                  <span className="col-span-1 text-center text-xs">{timeAgo(i.daysAgo)}</span>
                  <span className="col-span-3 flex justify-end">
                    <select value={i.status} onChange={e => onStatusChange(i.id, e.target.value)}
                      className="text-xs font-semibold rounded-full px-3 py-1.5 focus:outline-none"
                      style={{
                        background: PAPER_DIM,
                        color: STATUS_META[i.status].color,
                        border:`1px solid ${STATUS_META[i.status].color}`,
                      }}>
                      {STATUS_ORDER.map(s => (
                        <option key={s} value={s}>{STATUS_META[s].label}</option>
                      ))}
                    </select>
                  </span>
                </div>
              );
            })}
      </section>
    </main>
  );
}

// ── Root App ───────────────────────────────────────────────────
export default function App() {
  const [issues,       setIssues]       = useState(SEED);
  const [myIds,        setMyIds]        = useState([]);
  const [view,         setView]         = useState("citizen");
  const [category,     setCategory]     = useState(null);
  const [location,     setLocation]     = useState("");
  const [description,  setDescription]  = useState("");
  const [photoName,    setPhotoName]    = useState(null);
  const [toast,        setToast]        = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const counter = useRef(43);
  const fileRef = useRef(null);

  const stats = useMemo(() => {
    const total      = issues.length;
    const byStatus   = { reported:0, in_progress:0, resolved:0 };
    const byCategory = {};
    issues.forEach(i => {
      byStatus[i.status]++;
      byCategory[i.category] = (byCategory[i.category] || 0) + 1;
    });
    return { total, byStatus, byCategory };
  }, [issues]);

  function handleSubmit() {
    if (!category || !location.trim() || !description.trim()) return;
    const id = ticketId(counter.current++);
    setIssues(prev => [{
      id, category,
      location:    location.trim(),
      description: description.trim(),
      status: "reported", upvotes: 0, daysAgo: 0,
    }, ...prev]);
    setMyIds(prev => [id, ...prev]);
    setToast(id);
    setCategory(null); setLocation(""); setDescription(""); setPhotoName(null);
    setTimeout(() => setToast(null), 4000);
  }

  const filteredAdmin = issues.filter(i => statusFilter === "all" || i.status === statusFilter);

  return (
    <div style={{
      minHeight: "100vh", background: INK,
      backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)",
      backgroundSize: "22px 22px", fontFamily:"'Inter',sans-serif",
    }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        * { box-sizing: border-box; }
      `}</style>

      {/* Header */}
      <header className="flex items-center justify-between px-4 sm:px-10 py-4 border-b"
        style={{ borderColor: INK_SOFT }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-lg"
            style={{ background: MARIGOLD, color: INK, fontFamily:"'Roboto Slab',serif" }}>N</div>
          <div>
            <h1 className="text-base font-bold leading-tight"
              style={{ color: PAPER, fontFamily:"'Roboto Slab',serif" }}>Nivaran</h1>
            <p className="text-xs flex items-center gap-1" style={{ color: MUTED_INK }}>
              Civic Issue Resolution
              <span style={{ color: AI_PURPLE, fontWeight:600 }}>· AI Powered</span>
            </p>
          </div>
        </div>

        <div className="flex rounded-full p-1" style={{ background: INK_SOFT }}>
          {["citizen","admin"].map(v => (
            <button key={v} onClick={() => setView(v)}
              className="px-4 py-2 rounded-full text-sm font-semibold capitalize"
              style={view===v ? { background: MARIGOLD, color: INK } : { color: MUTED_INK }}>
              {v}
            </button>
          ))}
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="mx-4 sm:mx-10 mt-4 rounded-lg px-4 py-3 text-sm font-semibold flex items-center gap-2"
          style={{ background: MOSS, color: PAPER }}>
          <Check size={16} /> Ticket {toast} pinned — track it under "My Notices".
        </div>
      )}

      {/* Views */}
      {view === "citizen"
        ? <CitizenView
            issues={issues} myIds={myIds}
            category={category} setCategory={setCategory}
            location={location} setLocation={setLocation}
            description={description} setDescription={setDescription}
            photoName={photoName} setPhotoName={setPhotoName}
            fileRef={fileRef} onSubmit={handleSubmit}
            onUpvote={id => setIssues(p => p.map(i => i.id===id ? {...i,upvotes:i.upvotes+1} : i))}
          />
        : <AdminView
            issues={filteredAdmin} stats={stats}
            statusFilter={statusFilter} setStatusFilter={setStatusFilter}
            onStatusChange={(id,status) => setIssues(p => p.map(i => i.id===id ? {...i,status} : i))}
          />
      }
    </div>
  );
}
