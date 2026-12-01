import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, ShieldCheck, ShieldAlert, Users, FileSearch,
  LayoutDashboard, Bell, Settings, Search, ArrowUpRight,
  Clock3, LockKeyhole, HeartPulse
} from "lucide-react";
import "./index.css";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [events, setEvents] = useState([]);
  const [statsData, setStatsData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(null);

  async function loadDashboard() {
    try {
      const [eventsResponse, statsResponse] = await Promise.all([
        fetch(`${API}/events`),
        fetch(`${API}/stats`)
      ]);

      if (!eventsResponse.ok || !statsResponse.ok) {
        throw new Error("Backend response error");
      }

      const eventsJson = await eventsResponse.json();
      const statsJson = await statsResponse.json();

      setEvents(Array.isArray(eventsJson) ? eventsJson : []);
      setStatsData(statsJson);
      setError("");
    } catch {
      setError("Unable to connect to backend. Make sure the server is running.");
    } finally {
      setLoading(false);
    }
  }

  async function acknowledgeEvent(eventId) {
    try {
      setProcessing(eventId);

      const response = await fetch(
        `${API}/events/${eventId}/acknowledge`,
        { method: "POST" }
      );

      if (!response.ok) {
        throw new Error("Acknowledgment failed");
      }

      await loadDashboard();
    } catch {
      alert("Unable to acknowledge this demo alert.");
    } finally {
      setProcessing(null);
    }
  }

  async function checkAlerts() {
    try {
      await fetch(`${API}/alerts/check`);
      await loadDashboard();
    } catch {
      console.error("Alert check failed");
    }
  }

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(() => {
      checkAlerts();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const total = events.length;

  const high = events.filter(e =>
    String(e.risk_level || e.risk || "").toUpperCase() === "HIGH"
  );

  const medium = events.filter(e =>
    String(e.risk_level || e.risk || "").toUpperCase() === "MEDIUM"
  );

  const low = events.filter(e =>
    String(e.risk_level || e.risk || "").toUpperCase() === "LOW"
  );

  const uniqueStaff = new Set(events.map(e => e.staff_id)).size;

  const pendingReviews = events.filter(
    e => e.needs_review && !e.acknowledged
  ).length;

  const acknowledgedCount = events.filter(
    e => e.acknowledged
  ).length;

  const escalatedCount = events.filter(
    e => e.escalated
  ).length;

  const bars = Array.from({ length: 24 }, (_, hour) =>
    events.filter(e => Number(e.access_time) === hour).length
  );

  const maxBar = Math.max(...bars, 1);

  const riskScore = total
    ? Math.round((low.length / total) * 100)
    : 100;

  const alerts = [...events]
    .filter(e =>
      String(e.risk_level || e.risk || "").toUpperCase() !== "LOW"
    )
    .slice(0, 10);

  const getReason = (event) => {
    if (Array.isArray(event.reasons) && event.reasons.length) {
      return event.reasons.join(", ");
    }

    const reasons = [];

    if (Number(event.access_time) < 6 || Number(event.access_time) > 22)
      reasons.push("Unusual access time");

    if (Number(event.records_accessed) > 30)
      reasons.push("High record access volume");

    if (String(event.device).toLowerCase() === "unknown")
      reasons.push("Unrecognized demo device");

    if (
      String(event.role).toLowerCase() === "intern" &&
      Number(event.records_accessed) > 10
    )
      reasons.push("Role-based access pattern");

    return reasons.length ? reasons.join(", ") : "Multiple risk indicators";
  };

  const cards = [
    {
      label: "Access Events",
      value: total.toLocaleString(),
      change: "Stored events",
      icon: Activity
    },
    {
      label: "Threats Detected",
      value: (high.length + medium.length).toString(),
      change: "Needs review",
      icon: ShieldAlert
    },
    {
      label: "Pending Reviews",
      value: pendingReviews.toString(),
      change: "Awaiting acknowledgment",
      icon: Bell
    },
    {
      label: "Records Protected",
      value: `${riskScore}%`,
      change: "Demo risk indicator",
      icon: ShieldCheck
    },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <HeartPulse size={23}/>
          </div>
          <div>
            <h2>SENTRY<span>MED</span></h2>
            <small>HEALTH SECURITY</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav>
          <a className="active">
            <LayoutDashboard size={18}/> Dashboard
          </a>
          <a>
            <Activity size={18}/> Live monitoring
          </a>
          <a>
            <ShieldAlert size={18}/>
            Threat detection
            <span className="nav-badge">{high.length + medium.length}</span>
          </a>
          <a>
            <FileSearch size={18}/> Investigations
          </a>
          <a>
            <Users size={18}/> Staff activity
          </a>
        </nav>

        <div className="nav-label second-label">SYSTEM</div>
        <nav>
          <a>
            <Bell size={18}/> Notifications
          </a>
          <a>
            <Settings size={18}/> Settings
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="pulse-dot"></span> System operational
          </div>
          <small>SENTRY MED v1.0</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace / <strong>Dashboard</strong>
          </div>

          <div className="top-actions">
            <div className="search-box">
              <Search size={16}/>
              <span>Demo activity</span>
            </div>

            <button className="icon-btn">
              <Bell size={18}/>
              <i></i>
            </button>

            <div className="avatar">AD</div>
          </div>
        </header>

        <section className="page-heading">
          <div>
            <div className="eyebrow">
              <span className="pulse-dot"></span> SECURITY OVERVIEW
            </div>
            <h1>Good evening, <span>Administrator.</span></h1>
            <p>Monitor EMR access activity and detect unusual behavior.</p>
          </div>

          <button className="date-btn">
            <Clock3 size={16}/> Live overview
          </button>
        </section>

        {error && <p style={{color:"#ff7070"}}>{error}</p>}
        {loading && <p>Loading dashboard data...</p>}

        <section className="stats-grid">
          {cards.map((stat, i) => (
            <motion.div
              className="stat-card"
              key={stat.label}
              initial={{opacity:0, y:18}}
              animate={{opacity:1,y:0}}
              transition={{delay:i*0.1}}
            >
              <div className="stat-top">
                <span>{stat.label}</span>
                <div className="stat-icon">
                  <stat.icon size={19}/>
                </div>
              </div>

              <h2>{stat.value}</h2>

              <div className="stat-foot">
                <span className="stat-note">{stat.change}</span>
              </div>
            </motion.div>
          ))}
        </section>

        <section className="content-grid">
          <motion.div
            className="panel activity-panel"
            initial={{opacity:0}}
            animate={{opacity:1}}
          >
            <div className="panel-heading">
              <div>
                <h3>Access activity</h3>
                <p>Generated events grouped by access hour</p>
              </div>

              <span className="live-label">
                <span className="pulse-dot"/> LIVE
              </span>
            </div>

            <div className="chart-summary">
              <div>
                <h2>{total.toLocaleString()}</h2>
                <small>Events stored</small>
              </div>
            </div>

            <div className="chart">
              <div className="chart-grid">
                <span>{maxBar}</span>
                <span>{Math.ceil(maxBar*.66)}</span>
                <span>{Math.ceil(maxBar*.33)}</span>
                <span>0</span>
              </div>

              <div className="bar-area">
                {bars.map((bar, i) => (
                  <motion.div
                    key={i}
                    className="bar"
                    title={`${i}:00 — ${bar} events`}
                    initial={{height:0}}
                    animate={{height:`${(bar/maxBar)*100}%`}}
                    transition={{duration:.5, delay:i*.01}}
                  />
                ))}
              </div>
            </div>

            <div className="chart-labels">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span>24:00</span>
            </div>
          </motion.div>

          <motion.div
            className="panel risk-panel"
            initial={{opacity:0,y:15}}
            animate={{opacity:1,y:0}}
          >
            <div className="panel-heading">
              <div>
                <h3>Security posture</h3>
                <p>Based on demo event classifications</p>
              </div>
            </div>

            <div className="risk-circle">
              <div className="circle-inner">
                <strong>{riskScore}</strong>
                <small>/100</small>
                <span>DEMO SCORE</span>
              </div>
            </div>

            <div className="risk-description">
              <ShieldCheck size={17}/> Demo event summary
            </div>

            <div className="risk-breakdown">
              <div>
                <span>Low risk</span>
                <strong>{total ? Math.round(low.length/total*100) : 0}%</strong>
              </div>
              <div className="progress">
                <i style={{width:`${total ? low.length/total*100 : 0}%`}}/>
              </div>

              <div>
                <span>Medium risk</span>
                <strong>{total ? Math.round(medium.length/total*100) : 0}%</strong>
              </div>
              <div className="progress medium">
                <i style={{width:`${total ? medium.length/total*100 : 0}%`}}/>
              </div>

              <div>
                <span>High risk</span>
                <strong>{total ? Math.round(high.length/total*100) : 0}%</strong>
              </div>
              <div className="progress high">
                <i style={{width:`${total ? high.length/total*100 : 0}%`}}/>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="panel alert-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent anomalies</h3>
              <p>Generated events classified medium or high risk</p>
            </div>

            <button className="view-btn">
              View all <ArrowUpRight size={15}/>
            </button>
          </div>

          <div className="alert-table">
            <div
              className="table-header"
              style={{
                gridTemplateColumns:
                  "1.2fr 2fr .7fr .9fr 1.2fr"
              }}
            >
              <span>USER</span>
              <span>REASON</span>
              <span>TIME</span>
              <span>RISK</span>
              <span>REVIEW STATUS</span>
            </div>

            {alerts.length === 0 && (
              <p style={{padding:"20px"}}>
                No demo anomalies detected.
              </p>
            )}

            {alerts.map((alert,i)=>(
              <motion.div
                className="alert-row"
                key={alert.id || i}
                style={{
                  gridTemplateColumns:
                    "1.2fr 2fr .7fr .9fr 1.2fr"
                }}
                initial={{opacity:0,x:-10}}
                animate={{opacity:1,x:0}}
                transition={{delay:i*.1}}
              >
                <div className="user-cell">
                  <div className="user-icon">
                    <LockKeyhole size={15}/>
                  </div>

                  <div>
                    <strong>{alert.staff_id || "Demo user"}</strong>
                    <small>
                      {alert.department || alert.role || "Demo"}
                    </small>
                  </div>
                </div>

                <div className="reason-cell">
                  {getReason(alert)}
                </div>

                <div className="time-cell">
                  {alert.access_time}:00
                </div>

                <div>
                  <span className={`risk-tag ${
                    (alert.risk_level || alert.risk || "MEDIUM").toLowerCase()
                  }`}>
                    {alert.risk_level || alert.risk || "MEDIUM"}
                    {" · "}
                    {alert.risk_score ?? alert.score ?? "—"}
                  </span>
                </div>

                <div style={{
                  display:"flex",
                  flexDirection:"column",
                  gap:"8px",
                  alignItems:"flex-start"
                }}>
                  {alert.acknowledged ? (
                    <span style={{
                      color:"#55d6a5",
                      fontSize:"12px",
                      fontWeight:600
                    }}>
                      ✓ Acknowledged
                    </span>
                  ) : (
                    <>
                      <span style={{
                        color:"#f0bd64",
                        fontSize:"12px"
                      }}>
                        Pending review
                      </span>

                      {alert.reminder_sent && (
                        <span style={{
                          color:"#f0bd64",
                          fontSize:"11px"
                        }}>
                          Reminder simulated
                        </span>
                      )}

                      {alert.escalated && (
                        <span style={{
                          color:"#ff7070",
                          fontSize:"11px"
                        }}>
                          Escalation simulated
                        </span>
                      )}

                      {alert.needs_review && (
                        <button
                          onClick={() => acknowledgeEvent(alert.id)}
                          disabled={processing === alert.id}
                          style={{
                            padding:"7px 10px",
                            borderRadius:"6px",
                            border:"1px solid #38b89a",
                            background:"#123e37",
                            color:"#8de5c4",
                            cursor:"pointer",
                            fontSize:"12px",
                            opacity:processing === alert.id ? 0.6 : 1
                          }}
                        >
                          {processing === alert.id
                            ? "Processing..."
                            : "Acknowledge"}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section
          className="panel"
          style={{marginTop:"20px", padding:"20px"}}
        >
          <div className="panel-heading">
            <div>
              <h3>Review workflow</h3>
              <p>Demo acknowledgment and escalation overview</p>
            </div>
          </div>

          <div style={{
            display:"flex",
            flexWrap:"wrap",
            gap:"24px"
          }}>
            <div>
              <small>Pending</small>
              <h2>{pendingReviews}</h2>
            </div>

            <div>
              <small>Acknowledged</small>
              <h2>{acknowledgedCount}</h2>
            </div>

            <div>
              <small>Escalated</small>
              <h2>{escalatedCount}</h2>
            </div>
          </div>

          <p style={{
            fontSize:"12px",
            opacity:.7,
            marginTop:"14px"
          }}>
            Reminder and escalation indicators are simulated.
            They do not send actual notifications.
          </p>
        </section>

        <footer>
          SENTRY MED <span>•</span> EMR security monitoring prototype
          <span>•</span> Synthetic demo data
        </footer>
      </main>
    </div>
  );
}