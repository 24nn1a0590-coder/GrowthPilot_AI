import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Sparkles,
  CalendarDays,
  Megaphone,
  BarChart3,
  Plus,
  Search,
  Bell,
  ArrowUpRight,
  Flame,
  CheckCircle2,
  Send,
  WandSparkles,
  Trash2,
  X,
  UserRound,
  Settings,
  LogOut,
  CheckCheck,
  Clock,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

// MVP prototype: browser-local data storage keeps the app usable without a backend.
const STORAGE_KEY = "growthpilot-mvp-v1";

function readStore() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.warn("Could not read GrowthPilot local data:", error);
  }

  const demoLeads = [
    { id: "lead-1", name: "Aarav Sharma", company: "BrightPath Media", email: "aarav@example.com", source: "Website", budget: 75000, need: "Marketing automation", notes: "Requested a product demo", status: "Qualified", score: 92, priority: "Hot" },
    { id: "lead-2", name: "Priya Reddy", company: "UrbanNest Studio", email: "priya@example.com", source: "Instagram", budget: 42000, need: "Social media growth", notes: "Interested in monthly support", status: "Contacted", score: 76, priority: "Warm" },
    { id: "lead-3", name: "Rahul Verma", company: "Verma Foods", email: "rahul@example.com", source: "Referral", budget: 95000, need: "Lead generation", notes: "Follow up next week", status: "New", score: 86, priority: "Hot" },
    { id: "lead-4", name: "Sneha Iyer", company: "Sage Learning", email: "sneha@example.com", source: "LinkedIn", budget: 18000, need: "Content strategy", notes: "Early-stage enquiry", status: "New", score: 48, priority: "Cold" },
  ];
  const initial = { leads: demoLeads, followups: [], content: [], campaigns: [] };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(initial)); } catch {}
  return initial;
}

function writeStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function makeMarketingDraft(input = {}) {
  const topic = input.topic || "your product";
  const audience = input.audience || "your target customers";
  const platform = input.platform || "social media";
  const goal = input.goal || "grow your business";
  const tone = input.tone || "clear and helpful";
  if (input.type === "campaign") {
    return `CAMPAIGN PLAN: ${topic}\n\nAudience: ${audience}\nGoal: ${goal}\nChannels: ${platform}\nTone: ${tone}\n\n1. Awareness: Publish a problem-focused introduction and explain how ${topic} helps the audience.\n2. Consideration: Share a practical tip, customer FAQ, and a short product/service walkthrough.\n3. Conversion: Use a clear call to action to book a consultation or request a demo.\n4. Follow-up: Contact interested leads with a tailored message and track responses.\n\nSuggested KPIs: reach, engagement rate, clicks, enquiries, qualified leads, and conversions.\n\nPrototype note: This is a suggested plan. It does not publish ads or send messages.`;
  }
  if (input.type === "email") {
    return `Subject: A simple way to help ${audience} with ${topic}\n\nHi there,\n\nAre you looking for a practical way to ${goal.toLowerCase()}? We help ${audience} take the next step with ${topic}.\n\nIf this is a priority for your business, reply to this email and we can discuss a suitable approach.\n\nBest regards,\nYour Growth Team`;
  }
  if (input.type === "brief") {
    return `CONTENT BRIEF\nTopic: ${topic}\nAudience: ${audience}\nPlatform: ${platform}\nGoal: ${goal}\nTone: ${tone}\n\nKey message: Explain one clear benefit of ${topic} for ${audience}.\nSuggested structure: Hook → audience problem → useful insight → solution → call to action.\nVisual idea: A clean before-and-after graphic or a short demonstration.\nCTA: Invite readers to learn more or contact your team.`;
  }
  return `✨ ${topic}\n\nTrying to ${goal.toLowerCase()}?\n\nFor ${audience}, small, consistent improvements can make a real difference. Start by identifying one challenge, choosing a practical solution, and measuring the result.\n\nReady to take the next step? Send us a message to learn more.\n\n#BusinessGrowth #Marketing #${String(topic).replace(/[^a-z0-9]/gi, "").slice(0, 18) || "Growth"}\n\n[${platform} draft · ${tone} tone]`;
}

async function api(path, options = {}) {
  const store = readStore();
  const method = (options.method || "GET").toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const parts = path.split("/").filter(Boolean);
  const resource = parts[0];
  const id = parts[1];
  const save = () => writeStore(store);

  if (method === "GET") {
    if (path === "/leads") return store.leads;
    if (path === "/followups") return store.followups.map((item) => ({ ...item, lead: store.leads.find((lead) => String(lead.id) === String(item.leadId)) }));
    if (path === "/content") return store.content;
    if (path === "/campaigns") return store.campaigns;
    if (path === "/analytics") {
      const total = store.leads.length;
      const qualified = store.leads.filter((lead) => ["qualified", "won"].includes(String(lead.status).toLowerCase())).length;
      const hot = store.leads.filter((lead) => String(lead.priority).toLowerCase() === "hot").length;
      const won = store.leads.filter((lead) => String(lead.status).toLowerCase() === "won").length;
      const sources = {};
      store.leads.forEach((lead) => { const key = lead.source || "Other"; sources[key] = (sources[key] || 0) + 1; });
      return { total, qualified, hot, conversion: total ? Math.round((won / total) * 100) : 0, pipeline: store.leads.filter((lead) => !["won", "lost"].includes(String(lead.status).toLowerCase())).reduce((sum, lead) => sum + Number(lead.budget || 0), 0), campaigns: store.campaigns.length, sources };
    }
  }

  if (method === "POST" && path === "/leads") {
    const budget = Number(body.budget || 0);
    const score = Math.max(15, Math.min(99, Math.round(25 + (budget >= 50000 ? 25 : budget >= 20000 ? 15 : 5) + (body.need ? 15 : 0) + (body.notes ? 8 : 0) + (body.company ? 7 : 0) + (body.source === "Referral" ? 15 : body.source === "Website" ? 10 : 5))));
    const lead = { ...body, id: `lead-${Date.now()}`, budget, score, priority: score >= 75 ? "Hot" : score >= 50 ? "Warm" : "Cold", status: "New" };
    store.leads.unshift(lead); save(); return lead;
  }
  if (method === "PATCH" && resource === "leads" && id) {
    const lead = store.leads.find((item) => String(item.id) === id);
    if (!lead) throw new Error("Lead not found.");
    Object.assign(lead, body); save(); return lead;
  }
  if (method === "DELETE" && resource === "leads" && id) {
    store.leads = store.leads.filter((item) => String(item.id) !== id);
    store.followups = store.followups.filter((item) => String(item.leadId) !== id);
    save(); return { success: true };
  }
  if (method === "POST" && path === "/ai/generate") return { result: makeMarketingDraft(body) };
  if (method === "POST" && path === "/content") {
    const item = { ...body, id: `content-${Date.now()}`, createdAt: new Date().toISOString() };
    store.content.unshift(item); save(); return item;
  }
  if (method === "POST" && path === "/followups") {
    const item = { ...body, id: `followup-${Date.now()}`, done: false };
    store.followups.unshift(item); save(); return item;
  }
  if (method === "PATCH" && resource === "followups" && id) {
    const item = store.followups.find((entry) => String(entry.id) === id);
    if (!item) throw new Error("Follow-up reminder not found.");
    Object.assign(item, body); save(); return item;
  }
  if (method === "POST" && path === "/campaigns") {
    const item = { ...body, id: `campaign-${Date.now()}`, createdAt: new Date().toISOString() };
    store.campaigns.unshift(item); save(); return item;
  }
  throw new Error(`Unsupported prototype action: ${method} ${path}`);
}

const normalize = (value) => String(value ?? "").trim().toLowerCase();

const priorityLabel = (lead) => {
  const value = normalize(lead?.priority);
  if (!value) return "Unscored";
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

export default function App() {
  const [page, P] = useState("Overview");
  const [leads, L] = useState([]);
  const [stats, S] = useState({});
  const [fups, F] = useState([]);
  const [content, C] = useState([]);
  const [campaigns, CA] = useState([]);
  const [search, Q] = useState("");
  const [statusFilter, SF] = useState("All");
  const [priorityFilter, PF] = useState("All");
  const [modal, M] = useState(false);
  const [toast, T] = useState("");
  const [loading, LD] = useState(true);

  // Header dropdown states
  const [bellOpen, BO] = useState(false);
  const [profileOpen, PO] = useState(false);
  const [readNotices, RN] = useState([]);

  const refresh = async () => {
    LD(true);
    try {
      const [a, b, c, d, e] = await Promise.all([
        api("/leads"),
        api("/analytics"),
        api("/followups"),
        api("/content"),
        api("/campaigns"),
      ]);

      L(a);
      S(b);
      F(c);
      C(d);
      CA(e);
    } finally {
      LD(false);
    }
  };

  useEffect(() => {
    refresh().catch((e) => T(e.message));
  }, []);

  const flash = (message) => {
    T(message);
    setTimeout(() => T(""), 2800);
  };

  const filtered = useMemo(() => {
    const searchTerm = normalize(search);

    return leads.filter((lead) => {
      const searchableText = `${lead.name || ""} ${lead.company || ""} ${lead.email || ""}`;
      const matchesSearch = normalize(searchableText).includes(searchTerm);
      const matchesStatus =
        statusFilter === "All" || normalize(lead.status) === normalize(statusFilter);
      const matchesPriority =
        priorityFilter === "All" || normalize(lead.priority) === normalize(priorityFilter);

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [leads, search, statusFilter, priorityFilter]);

  const topLeads = useMemo(
    () => [...leads].sort((a, b) => Number(b.score || 0) - Number(a.score || 0)).slice(0, 4),
    [leads],
  );

  const exportLeads = () => {
    if (!filtered.length) {
      flash("There are no leads to export.");
      return;
    }
    const columns = ["Name", "Company", "Email", "Source", "Status", "AI Score", "Priority", "Budget"];
    const rows = filtered.map((l) => [l.name, l.company, l.email, l.source, l.status, l.score, l.priority, l.budget]);
    const csv = [columns, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "growthpilot-leads.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    flash("Lead report downloaded.");
  };

  const add = async (x) => {
    await api("/leads", {
      method: "POST",
      body: JSON.stringify(x),
    });

    M(false);
    await refresh();
    flash("Lead saved and scored.");
  };

  const status = async (id, s) => {
    try {
      await api("/leads/" + id, {
        method: "PATCH",
        body: JSON.stringify({ status: s }),
      });
      await refresh();
      flash("Lead status updated.");
    } catch (e) {
      flash(e.message);
    }
  };

  const del = async (id) => {
    if (confirm("Delete this lead?")) {
      try {
        await api("/leads/" + id, { method: "DELETE" });
        await refresh();
        flash("Lead deleted.");
      } catch (e) {
        flash(e.message);
      }
    }
  };

  const nav = [
    ["Overview", LayoutDashboard],
    ["Lead Management", Users],
    ["AI Studio", Sparkles],
    ["Follow-up Assistant", CalendarDays],
    ["Campaigns", Megaphone],
    ["Analytics", BarChart3],
  ];

  const pendingFollowups = fups.filter((f) => !f.done);

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside>
        <div className="brand">
          <span>✦</span>
          <div>
            <b>GrowthPilot AI</b>
            <small>BUSINESS GROWTH OS</small>
          </div>
        </div>

        <div className="workspace">
          ◉
          <span>
            Growth Studio
            <small>Starter workspace</small>
          </span>
        </div>

        <label className="navlabel">WORKSPACE</label>

        {nav.map(([n, I]) => (
          <button
            key={n}
            className={page === n ? "selected" : ""}
            onClick={() => P(n)}
          >
            <I size={18} />
            {n}
            {n === "AI Studio" && <em>NEW</em>}
          </button>
        ))}

        <div className="upgrade">
          <b>✧ Unlock more growth</b>
          <p>Connect your channels and automate your workflow.</p>
          <small>GROWTHPILOT · PROTOTYPE</small>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main>
        {/* HEADER */}
        <header>
          <span>
            Workspace　/　<b>{page}</b>
          </span>

          <div className="header-right">
            <i />

            <span className="system-status">All systems operational</span>

            {/* NOTIFICATION BELL */}
            <div className="header-menu-wrap">
              <button
                type="button"
                className={"header-icon-btn " + (bellOpen ? "menu-active" : "")}
                aria-label="Notifications"
                aria-expanded={bellOpen}
                onClick={() => {
                  BO((v) => !v);
                  PO(false);
                }}
              >
                <Bell size={18} />

                {pendingFollowups.length > 0 && (
                  <span className="notification-dot" />
                )}
              </button>

              {bellOpen && (
                <div className="header-popover notifications-popover">
                  <div className="popover-heading">
                    <div>
                      <b>Notifications</b>
                      <small>
                        {pendingFollowups.length} pending follow-ups
                      </small>
                    </div>

                    <button
                      className="popover-text-btn"
                      onClick={() => RN(pendingFollowups.map((f) => f.id))}
                    >
                      <CheckCheck size={14} />
                      Mark seen
                    </button>
                  </div>

                  <div className="notification-list">
                    {pendingFollowups.length > 0 ? (
                      pendingFollowups.slice(0, 6).map((f) => (
                        <button
                          key={f.id}
                          className={
                            "notification-item " +
                            (readNotices.includes(f.id) ? "notice-read" : "")
                          }
                          onClick={() => {
                            BO(false);
                            P("Follow-up Assistant");
                          }}
                        >
                          <span className="notice-icon">
                            <Clock size={16} />
                          </span>

                          <span className="notice-copy">
                            <b>Follow-up due: {f.lead?.name || "Lead"}</b>

                            <small>
                              {f.channel || "Reminder"} ·{" "}
                              {f.dueDate || "Date not set"}
                            </small>
                          </span>

                          {!readNotices.includes(f.id) && (
                            <span className="notice-dot-small" />
                          )}
                        </button>
                      ))
                    ) : (
                      <div className="empty-notifications">
                        <CheckCircle2 size={24} />
                        <b>You're all caught up</b>
                        <small>New follow-up reminders will appear here.</small>
                      </div>
                    )}
                  </div>

                  <button
                    className="popover-footer-btn"
                    onClick={() => {
                      BO(false);
                      P("Follow-up Assistant");
                    }}
                  >
                    View follow-up assistant
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* PROFILE BUTTON */}
            <div className="header-menu-wrap">
              <button
                type="button"
                className={
                  "user user-trigger " + (profileOpen ? "menu-active" : "")
                }
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  PO((v) => !v);
                  BO(false);
                }}
              >
                S
              </button>

              {profileOpen && (
                <div className="header-popover profile-popover">
                  <div className="profile-summary">
                    <span className="profile-avatar">S</span>

                    <div>
                      <b>Growth Studio</b>
                      <small>Workspace account</small>
                    </div>
                  </div>

                  <div className="profile-menu-items">
                    <button
                      onClick={() => {
                        PO(false);
                        flash(
                          "Profile details are not configured in this prototype yet.",
                        );
                      }}
                    >
                      <UserRound size={16} />
                      My Profile
                    </button>

                    <button
                      onClick={() => {
                        PO(false);
                        flash(
                          "Account settings will be available when authentication is added.",
                        );
                      }}
                    >
                      <Settings size={16} />
                      Settings
                    </button>

                    <button
                      className="logout-option"
                      onClick={() => {
                        PO(false);
                        flash(
                          "Sign-out is unavailable because login/authentication is not configured yet.",
                        );
                      }}
                    >
                      <LogOut size={16} />
                      Log out
                    </button>
                  </div>

                  <small className="profile-footnote">
                    GrowthPilot AI · Starter workspace
                  </small>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <section className="content">
          {loading && <div className="loading-strip"><span /> Syncing workspace data...</div>}
          {/* OVERVIEW */}
          {page === "Overview" && (
            <>
              <Head
                title="Good evening, team ✨"
                desc="Here's what's happening with your business growth today."
              />

              <div className="hero">
                <div>
                  <small>✦ YOUR AI GROWTH COPILOT</small>

                  <h1>
                    Turn more opportunities
                    <br />
                    into <span>measurable growth.</span>
                  </h1>

                  <p>
                    Your pipeline is ready. Let AI help you prioritize the next
                    best action.
                  </p>

                  <button onClick={() => P("AI Studio")}>
                    Create marketing content　↗
                  </button>
                </div>

                <div className="heroart">
                  ✦
                  <div>
                    <small>LEAD QUALITY</small>
                    <b>{stats.conversion || 0}%</b>
                    <small>Conversion rate</small>
                  </div>
                </div>
              </div>

              <div className="metrics">
                <Metric
                  title="Total leads"
                  value={stats.total ?? 0}
                  icon={<Users />}
                />

                <Metric
                  title="Qualified leads"
                  value={stats.qualified ?? 0}
                  icon={<CheckCircle2 />}
                />

                <Metric
                  title="Hot opportunities"
                  value={stats.hot ?? 0}
                  icon={<Flame />}
                />

                <Metric
                  title="Pipeline value"
                  value={money(stats.pipeline)}
                  icon={<BarChart3 />}
                />
              </div>

              <div className="cols">
                <div className="panel">
                  <h3>Priority leads</h3>
                  <p>AI-ranked opportunities that need attention</p>

                  {leads.length === 0 && <div className="empty-state">No leads yet. Add your first lead to start building your pipeline.</div>}
                  {topLeads.map((l) => (
                    <div className="leadrow" key={l.id}>
                      <b>
                        {l.name}
                        <small>{l.company}</small>
                      </b>

                      <strong>{l.score}/100</strong>

                      <span className={"pill " + priorityLabel(l)}>{priorityLabel(l)}</span>
                    </div>
                  ))}
                </div>

                <div className="panel">
                  <h3>Next best actions</h3>
                  <p>Keep your momentum going</p>

                  <div className="action">
                    <b>Follow up with hot leads</b>
                    <p>
                      {stats.hot || 0} high-intent leads are in your pipeline.
                    </p>

                    <button
                      className="link"
                      onClick={() => P("Follow-up Assistant")}
                    >
                      Plan follow-ups →
                    </button>
                  </div>

                  <div className="action">
                    <b>Schedule your content</b>
                    <p>Build a consistent social presence.</p>

                    <button className="link" onClick={() => P("AI Studio")}>
                      Open content planner →
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* LEAD MANAGEMENT */}
          {page === "Lead Management" && (
            <>
              <Head
                title="Lead management"
                desc="Capture, prioritize, and move every opportunity forward."
                action={
                  <button className="primary" onClick={() => M(true)}>
                    <Plus size={16} />
                    Add new lead
                  </button>
                }
              />

              <div className="toolbar lead-toolbar">
                <div className="search">
                  <Search size={17} />
                  <input
                    placeholder="Search name, company or email..."
                    value={search}
                    onChange={(e) => Q(e.target.value)}
                  />
                </div>
                <select aria-label="Filter by status" value={statusFilter} onChange={(e) => SF(e.target.value)}>
                  { ["All", "New", "Contacted", "Qualified", "Won", "Lost"].map((x) => <option key={x} value={x}>{x === "All" ? "All statuses" : x}</option>) }
                </select>
                <select aria-label="Filter by priority" value={priorityFilter} onChange={(e) => PF(e.target.value)}>
                  { ["All", "Hot", "Warm", "Cold"].map((x) => <option key={x} value={x}>{x === "All" ? "All priorities" : x}</option>) }
                </select>
                <button className="secondary export-button" onClick={exportLeads}>Export CSV</button>
                <span className="result-count">{filtered.length} of {leads.length} leads</span>
              </div>

              <div className="panel tablebox">
                <table>
                  <thead>
                    <tr>
                      <th>CONTACT</th>
                      <th>SOURCE</th>
                      <th>STATUS</th>
                      <th>AI SCORE</th>
                      <th>BUDGET</th>
                      <th></th>
                    </tr>
                  </thead>

                  <tbody>
                    {filtered.length === 0 && (
                      <tr><td colSpan="6" className="empty-table">No leads match these filters. Try changing your search or filters.</td></tr>
                    )}
                    {filtered.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <b>
                            {l.name}
                            <small>
                              {l.company} · {l.email}
                            </small>
                          </b>
                        </td>

                        <td>{l.source}</td>

                        <td>
                          <select
                            value={l.status}
                            onChange={(e) => status(l.id, e.target.value)}
                          >
                            {[
                              "New",
                              "Contacted",
                              "Qualified",
                              "Won",
                              "Lost",
                            ].map((x) => (
                              <option key={x} value={x}>
                                {x}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td>
                          <span className={"pill " + priorityLabel(l)}>
                            {Number(l.score ?? 0)} · {priorityLabel(l)}
                          </span>
                        </td>

                        <td>{money(l.budget)}</td>

                        <td>
                          <button className="icon" onClick={() => del(l.id)}>
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* AI STUDIO */}
          {page === "AI Studio" && (
            <AIStudio refresh={refresh} flash={flash} content={content} />
          )}

          {/* FOLLOW-UP ASSISTANT */}
          {page === "Follow-up Assistant" && (
            <Followups
              leads={leads}
              items={fups}
              refresh={refresh}
              flash={flash}
            />
          )}

          {/* CAMPAIGNS */}
          {page === "Campaigns" && (
            <Campaigns items={campaigns} refresh={refresh} flash={flash} />
          )}

          {/* ANALYTICS */}
          {page === "Analytics" && (
            <>
              <Head
                title="Business analytics"
                desc="Understand your pipeline, lead quality, and marketing momentum."
              />

              <div className="metrics">
                <Metric title="Total leads" value={stats.total || 0} />

                <Metric
                  title="Conversion rate"
                  value={(stats.conversion || 0) + "%"}
                />

                <Metric title="Pipeline value" value={money(stats.pipeline)} />

                <Metric title="Campaigns" value={stats.campaigns || 0} />
              </div>

              <div className="panel">
                <h3>Lead sources</h3>

                <div style={{ height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={Object.entries(stats.sources || {}).map(
                        ([source, count]) => ({ source, count }),
                      )}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="source" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />

                      <Bar
                        dataKey="count"
                        fill="#7162dc"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel">
                <h3>Lead quality distribution</h3>

                {["Hot", "Warm", "Cold"].map((x) => (
                  <p key={x}>
                    {x}: <b>{leads.filter((l) => normalize(l.priority) === normalize(x)).length}</b>
                  </p>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* ADD LEAD MODAL */}
      {modal && <LeadModal close={() => M(false)} save={add} />}

      {/* TOAST MESSAGE */}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// PAGE HEADING
function Head({ title, desc, action }) {
  return (
    <div className="head">
      <div>
        <small>GROWTHPILOT WORKSPACE</small>
        <h2>{title}</h2>
        <p>{desc}</p>
      </div>

      {action}
    </div>
  );
}

// DASHBOARD METRIC
function Metric({ title, value, icon }) {
  return (
    <div className="metric">
      <span>{title}</span>
      <i>{icon || <BarChart3 />}</i>
      <b>{value}</b>
      <small>Live workspace data</small>
    </div>
  );
}

// ADD LEAD MODAL
function LeadModal({ close, save }) {
  const [f, S] = useState({
    name: "",
    company: "",
    email: "",
    source: "Website",
    budget: "",
    need: "",
    notes: "",
  });

  const u = (k, v) => S((p) => ({ ...p, [k]: v }));

  return (
    <div className="backdrop">
      <form
        className="modal"
        onSubmit={(e) => {
          e.preventDefault();
          save(f).catch(alert);
        }}
      >
        <button type="button" className="close" onClick={close}>
          <X />
        </button>

        <h2>Add a new lead</h2>
        <p>AI will calculate the lead score automatically.</p>

        <div className="formgrid">
          {[
            ["name", "Full name *"],
            ["company", "Company"],
            ["email", "Email address *"],
            ["budget", "Estimated budget (₹)"],
            ["need", "Interested in"],
          ].map(([k, l]) => (
            <label key={k}>
              {l}

              <input
                required={k === "name" || k === "email"}
                type={
                  k === "email" ? "email" : k === "budget" ? "number" : "text"
                }
                value={f[k]}
                onChange={(e) => u(k, e.target.value)}
              />
            </label>
          ))}

          <label>
            Source
            <select
              value={f.source}
              onChange={(e) => u("source", e.target.value)}
            >
              {[
                "Website",
                "LinkedIn",
                "Referral",
                "Instagram",
                "Facebook",
                "Event",
                "Other",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label className="full">
            Notes
            <textarea
              value={f.notes}
              onChange={(e) => u("notes", e.target.value)}
            />
          </label>
        </div>

        <button className="primary">Save lead</button>
      </form>
    </div>
  );
}

// AI MARKETING STUDIO
function AIStudio({ refresh, flash, content }) {
  const [type, T] = useState("social");
  const [topic, Q] = useState("How small businesses can grow with automation");
  const [aud, A] = useState("Small business owners");
  const [platform, P] = useState("Instagram");
  const [goal, G] = useState("Generate qualified leads");
  const [tone, N] = useState("Friendly and expert");
  const [result, R] = useState("");
  const [busy, B] = useState(false);

  const generate = async () => {
    B(true);

    try {
      const x = await api("/ai/generate", {
        method: "POST",
        body: JSON.stringify({
          type,
          topic,
          audience: aud,
          platform,
          goal,
          tone,
        }),
      });

      R(x.result);
    } catch (e) {
      flash(e.message);
    } finally {
      B(false);
    }
  };

  const save = async () => {
    await api("/content", {
      method: "POST",
      body: JSON.stringify({
        type,
        topic,
        platform,
        result,
        status: "Draft",
      }),
    });

    await refresh();
    flash("Content draft saved.");
  };

  return (
    <>
      <Head
        title="AI marketing studio"
        desc="Create on-brand content, campaigns, and ideas in a few clicks."
      />

      <div className="cols">
        <div className="panel">
          <h3>
            <Sparkles size={18} />
            Create something great
          </h3>

          <p>Give your assistant a direction.</p>

          <label>
            Content type
            <select value={type} onChange={(e) => T(e.target.value)}>
              <option value="social">Social post</option>
              <option value="email">Email</option>
              <option value="brief">Content brief</option>
              <option value="campaign">Campaign</option>
            </select>
          </label>

          <label>
            Topic or product
            <input value={topic} onChange={(e) => Q(e.target.value)} />
          </label>

          <label>
            Target audience
            <input value={aud} onChange={(e) => A(e.target.value)} />
          </label>

          <label>
            Platform
            <select value={platform} onChange={(e) => P(e.target.value)}>
              {[
                "Instagram",
                "LinkedIn",
                "Facebook",
                "X",
                "Email",
                "Website",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Campaign goal
            <input value={goal} onChange={(e) => G(e.target.value)} />
          </label>

          <label>
            Tone
            <select value={tone} onChange={(e) => N(e.target.value)}>
              {[
                "Friendly and expert",
                "Professional",
                "Confident and bold",
                "Playful",
                "Educational",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <button className="primary wide" onClick={generate} disabled={busy}>
            <WandSparkles size={16} />
            {busy ? "Generating..." : "Generate with AI"}
          </button>

          <small className="hint">
            Demo generator included. Add an LLM API key for real generative AI.
          </small>
        </div>

        <div className="panel">
          <h3>Your generated draft</h3>
          <p>Review, edit, and save your content.</p>

          <textarea
            className="result"
            value={result}
            onChange={(e) => R(e.target.value)}
            placeholder="Your generated content appears here..."
          />

          <button
            className="secondary"
            onClick={() => navigator.clipboard.writeText(result)}
          >
            Copy
          </button>

          <button className="primary" disabled={!result} onClick={save}>
            Save draft
          </button>
        </div>
      </div>

      <div className="panel">
        <h3>Social media content planner</h3>
        <p>Saved drafts in your content library</p>

        <div className="cards">
          {content.length === 0 && <div className="empty-state">Your saved drafts will appear here after you generate and save content.</div>}
          {content.map((c) => (
            <article key={c.id || c.topic}>
              <b>{c.topic}</b>
              <small>
                {c.platform} · {c.type} · {c.status}
              </small>
              <p>{c.result?.slice(0, 130)}...</p>
            </article>
          ))}
        </div>

        <div className="week">
          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d, i) => (
            <div key={d}>
              <small>{d}</small>
              <b>{14 + i}</b>
              <span>{i === 1 ? "Post idea" : i === 3 ? "Campaign" : "—"}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// FOLLOW-UP ASSISTANT
function Followups({ leads, items, refresh, flash }) {
  const [id, I] = useState("");
  const [date, D] = useState(() => {
    const today = new Date();
    const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
  });
  const [channel, C] = useState("Email");

  const [msg, M] = useState(
    "Hi {{first_name}}, just following up on our conversation. Would you be available for a quick call this week?",
  );

  const create = async () => {
    if (!id) {
      return flash("Select a lead.");
    }

    await api("/followups", {
      method: "POST",
      body: JSON.stringify({
        leadId: id,
        dueDate: date,
        channel,
        message: msg,
      }),
    });

    await refresh();
    flash("Reminder scheduled.");
  };

  const toggle = async (f) => {
    await api("/followups/" + f.id, {
      method: "PATCH",
      body: JSON.stringify({ done: !f.done }),
    });

    refresh();
  };

  return (
    <>
      <Head
        title="Follow-up assistant"
        desc="Never let a promising conversation go cold."
      />

      <div className="cols">
        <div className="panel">
          <h3>Schedule a follow-up</h3>

          <label>
            Select lead
            <select value={id} onChange={(e) => I(e.target.value)}>
              <option value="">Choose lead...</option>

              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} · {l.company}
                </option>
              ))}
            </select>
          </label>

          <label>
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => D(e.target.value)}
            />
          </label>

          <label>
            Channel
            <select value={channel} onChange={(e) => C(e.target.value)}>
              {["Email", "Phone", "WhatsApp", "LinkedIn"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>

          <label>
            Suggested message
            <textarea value={msg} onChange={(e) => M(e.target.value)} />
          </label>

          <button className="primary wide" onClick={create}>
            Schedule reminder
          </button>

          <small className="hint">
            Prototype creates an in-app reminder; it does not send messages.
          </small>
        </div>

        <div className="panel">
          <h3>Follow-up queue</h3>

          {items.length ? (
            items.map((f) => (
              <div className="follow" key={f.id}>
                <button onClick={() => toggle(f)}>{f.done ? "☑" : "◯"}</button>

                <div>
                  <b>{f.lead?.name || "Lead"}</b>
                  <small>
                    {f.channel} · {f.dueDate}
                  </small>
                  <p>{f.message}</p>
                </div>

                <span className={"pill " + (f.done ? "Hot" : "Warm")}>
                  {f.done ? "Done" : "Pending"}
                </span>
              </div>
            ))
          ) : (
            <p>No follow-ups yet.</p>
          )}
        </div>
      </div>
    </>
  );
}

// CAMPAIGN GENERATOR
function Campaigns({ items, refresh, flash }) {
  const [n, N] = useState("Q1 Growth Sprint");
  const [a, A] = useState("Local service businesses");
  const [g, G] = useState("Book 30 qualified consultations");
  const [b, B] = useState("25000");
  const [busy, BUSY] = useState(false);

  const create = async () => {
    if (!n.trim() || !a.trim() || !g.trim() || Number(b) < 0) {
      return flash("Enter a campaign name, audience, goal, and a valid budget.");
    }
    if (busy) return;
    BUSY(true);
    try {
    const x = await api("/ai/generate", {
      method: "POST",
      body: JSON.stringify({
        type: "campaign",
        topic: n,
        audience: a,
        goal: g,
        platform: "Instagram + LinkedIn + Email",
        tone: "Confident",
      }),
    });

    await api("/campaigns", {
      method: "POST",
      body: JSON.stringify({
        name: n,
        audience: a,
        goal: g,
        budget: +b,
        plan: x.result,
        status: "Planning",
      }),
    });

    await refresh();
    flash("Campaign generated and saved.");
    } catch (e) {
      flash(e.message);
    } finally {
      BUSY(false);
    }
  };

  return (
    <>
      <Head
        title="Marketing campaigns"
        desc="Turn business goals into coordinated multi-channel campaigns."
      />

      <div className="cols">
        <div className="panel">
          <h3>Campaign generator</h3>

          <label>
            Campaign name
            <input value={n} onChange={(e) => N(e.target.value)} />
          </label>

          <label>
            Target audience
            <input value={a} onChange={(e) => A(e.target.value)} />
          </label>

          <label>
            Primary goal
            <input value={g} onChange={(e) => G(e.target.value)} />
          </label>

          <label>
            Budget (₹)
            <input
              type="number"
              value={b}
              onChange={(e) => B(e.target.value)}
            />
          </label>

          <button className="primary wide" onClick={create} disabled={busy}>
            <WandSparkles size={16} />
            {busy ? "Building campaign..." : "Generate campaign plan"}
          </button>
        </div>

        <div className="panel">
          <h3>Campaign library</h3>

          {items.length ? (
            items.map((c) => (
              <details className="campaign" key={c.id || c.name}>
                <summary>
                  <b>{c.name}</b> · {money(c.budget)}
                </summary>

                <p>{c.audience}</p>
                <pre>{c.plan}</pre>
              </details>
            ))
          ) : (
            <p>No campaigns saved yet.</p>
          )}
        </div>
      </div>
    </>
  );
}
