import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Check,
  ChevronDown,
  CircleDot,
  Command,
  Fingerprint,
  Gauge,
  Menu,
  MessageSquareText,
  Radar,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Users,
  X,
  Zap,
  LockKeyhole,
  ArrowUpCircle,
  Mail,
  Eye,
  Briefcase,
  Rocket,
  Building2,
  Globe2
} from "lucide-react";

import "./New.css";

const dimensions = [
  { name: "Skill intelligence", value: 94, icon: BrainCircuit, color: "#CA061E", detail: "Maps demonstrated depth against role-critical capabilities." },
  { name: "Authenticity", value: 91, icon: Fingerprint, color: "#FFFFFF", detail: "Detects inconsistencies while preserving a human review layer." },
  { name: "Risk assessment", value: 84, icon: ShieldCheck, color: "#E0DEDF", detail: "Surfaces hiring risk with traceable, evidence-backed signals." },
  { name: "Negotiation", value: 88, icon: Gauge, color: "#E0DEDF", detail: "Models offer fit, motivation, and compensation alignment." },
  { name: "Market intelligence", value: 96, icon: Radar, color: "#FFFFFF", detail: "Benchmarks every profile against live talent-market context." },
  { name: "Role compatibility", value: 92, icon: CircleDot, color: "#CA061E", detail: "Scores the complete match, not just keyword overlap." },
];



const solutions = [
  { id: "01", title: "Tech & startups", text: "Move at product speed without compromising the signal.", metric: "3.2x", label: "faster shortlists", icon: Rocket },
  { id: "02", title: "Recruitment agencies", text: "Turn expertise into a repeatable, client-visible advantage.", metric: "41%", label: "more placements", icon: Briefcase },
  { id: "03", title: "In-house recruiting", text: "Give every stakeholder one trusted source of candidate truth.", metric: "62%", label: "less review time", icon: Building2 },
  { id: "04", title: "Enterprise teams", text: "Standardize evaluation across roles, regions, and permissions.", metric: "100%", label: "auditable decisions", icon: Globe2 },
];

function PieMark({ small = false }: { small?: boolean }) {
  return (
    <div className={`pie-mark ${small ? "pie-mark-small" : ""}`} aria-label="PIE Hire">
      <span />
      <span />
      <span />
    </div>
  );
}

function RadarChart({ candidates }: { candidates: any[] }) {
  const numPoints = candidates[0].values.length;

  return (
    <svg viewBox="0 0 200 200" className="radar-chart" aria-label="Candidate intelligence radar chart">
      {[30, 55, 80].map((radius) => (
        <polygon
          key={radius}
          points={candidates[0].values.map((_: any, index: number) => {
            const angle = (Math.PI * 2 * index) / numPoints - Math.PI / 2;
            return `${100 + Math.cos(angle) * radius},${100 + Math.sin(angle) * radius}`;
          }).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,.1)"
          strokeWidth="1"
        />
      ))}
      {candidates[0].values.map((_: any, index: number) => {
        const angle = (Math.PI * 2 * index) / numPoints - Math.PI / 2;
        return <line key={index} x1="100" y1="100" x2={100 + Math.cos(angle) * 80} y2={100 + Math.sin(angle) * 80} stroke="rgba(255,255,255,.08)" />;
      })}
      
      {candidates.map((c, i) => {
        const points = c.values.map((value: number, index: number) => {
          const angle = (Math.PI * 2 * index) / numPoints - Math.PI / 2;
          const radius = value * 0.76;
          return `${100 + Math.cos(angle) * radius},${100 + Math.sin(angle) * radius}`;
        }).join(" ");
        
        const id = `radar-grad-${i}`;
        
        return (
          <g key={c.name}>
            <defs>
              <linearGradient id={id} x1="0" x2="1">
                <stop stopColor={c.color} stopOpacity=".4" />
                <stop offset="1" stopColor={c.color} stopOpacity=".05" />
              </linearGradient>
            </defs>
            <motion.polygon
              initial={{ opacity: 0, scale: 0.3 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: "easeOut", delay: i * 0.2 }}
              viewport={{ once: true }}
              points={points}
              fill={`url(#${id})`}
              stroke={c.color}
              strokeWidth="2"
              style={{ transformOrigin: "center" }}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function NewWebsitePage() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("pie-theme");
    return saved ? saved === "dark" : false;
  });

  useEffect(() => {
    localStorage.setItem("pie-theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const [activeDimension, setActiveDimension] = useState(0);

  const candidates = [
    { name: "Maya Chen", role: "Staff Product Engineer", score: 94, match: "Perfect", initials: "MC", color: "#CA061E", values: [95, 91, 82, 92, 96, 94] },
    { name: "Noah Williams", role: "Senior Platform Engineer", score: 87, match: "Strong", initials: "NW", color: !isDarkMode ? "#0a0d0a" : "#FFFFFF", values: [88, 94, 90, 79, 84, 87] },
  ];
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const glowX = useSpring(mouseX, { stiffness: 80, damping: 25 });
  const glowY = useSpring(mouseY, { stiffness: 80, damping: 25 });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.9 });
    const updateLenis = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      gsap.from(".hero-word", {
        yPercent: 115,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "power4.out",
        delay: 0.15,
      });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.from(element, {
          y: 70,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: element, start: "top 85%" },
        });
      });
      gsap.to(".scan-line", {
        y: 390,
        repeat: -1,
        duration: 3.6,
        ease: "none",
      });
      gsap.to(".orbital", {
        rotate: 360,
        repeat: -1,
        duration: 28,
        ease: "none",
      });
    }, root);

    return () => {
      lenis.destroy();
      ctx.revert();
      gsap.ticker.remove(updateLenis);
    };
  }, []);

  return (
    <div
      ref={root}
      className={`site-shell ${!isDarkMode ? "light-mode" : ""}`}
      onMouseMove={(event) => {
        mouseX.set(event.clientX);
        mouseY.set(event.clientY);
      }}
    >
      <motion.div className="cursor-glow" style={{ left: glowX, top: glowY }} />
      <div className="noise" />

      <header className="site-header">
        <nav className="nav-wrap">
          <a className="brand" href="#top">
            <img src="/favicon.png" alt="PIE Hire Logo" style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: '8px' }} />
            <span>PIE <b>HIRE</b></span>
          </a>
          <div className="nav-links">
            <a href="#intelligence">Intelligence</a>
            <a href="#platform">Platform</a>
            <a href="#solutions">Solutions</a>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <button className="theme-toggle" onClick={() => setIsDarkMode(!isDarkMode)} aria-label="Toggle theme">
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link className="nav-cta" to="/login">Sign in <ArrowRight size={15} /></Link>
            <button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu /></button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
            <button onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>
            {["Intelligence", "Platform", "Solutions"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMenuOpen(false)}>{item}</a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <section className="hero" id="top">
          <div className="hero-grid" />
          <div className="hero-copy">
            <div className="eyebrow"><Sparkles size={14} /> PLUTUS INTELLIGENCE ENGINE <span>LIVE</span></div>
            <h1>
              <span className="word-mask"><span className="hero-word">See the signal.</span></span>
              <span className="word-mask"><span className="hero-word gradient-text">Hire with clarity.</span></span>
            </h1>
            <p>PIE turns fragmented candidate data into precise, evidence-backed intelligence your entire hiring team can trust.</p>
            <div className="hero-actions">
              <a href="#contact" className="primary-button">Explore PIE <ArrowRight size={17} /></a>
              <a href="#platform" className="text-button"><span className="play"><span /></span> See the intelligence layer</a>
            </div>
            <div className="trust-row">
              <div><span className="avatars"><i>AP</i><i>JM</i><i>SK</i></span></div>
              <div><strong>Built with hiring leaders</strong><small>For decisions that shape companies</small></div>
            </div>
          </div>

          <div className="engine-stage" aria-label="Live candidate intelligence engine">
            <div className="orbital orbit-one"><i /><i /><i /></div>
            <div className="orbital orbit-two"><i /><i /><i /></div>
            <motion.div className="float-card resume-card" animate={{ y: [0, -10, 0], rotateY: [-4, 1, -4] }} transition={{ duration: 7, repeat: Infinity }}>
              <div className="scan-line" />
              <div className="card-top"><span>PROFILE_0017</span><b>ANALYZING</b></div>
              <div className="profile-head"><div className="profile-avatar">MC</div><div><strong>Maya Chen</strong><small>Staff Product Engineer</small></div><BadgeCheck size={18} /></div>
              <div className="data-lines"><i /><i /><i /><i /></div>
              <div className="skill-tags"><span>Systems thinking</span><span>React</span><span>Leadership</span></div>
              <div className="processing"><span>Processing 34 evidence points</span><b>86%</b></div>
              <div className="progress"><i /></div>
            </motion.div>
            <motion.div className="float-card score-card" animate={{ y: [0, 12, 0], x: [0, -5, 0] }} transition={{ duration: 6, repeat: Infinity }}>
              <small>ROLE COMPATIBILITY</small><strong>94<span>/100</span></strong><div className="mini-bars"><i /><i /><i /><i /><i /></div><b>Exceptional match</b>
            </motion.div>
            <motion.div className="float-card signal-card" animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, delay: 1 }}>
              <Zap size={16} /><span><small>NEW SIGNAL</small><strong>High-impact operator</strong></span>
            </motion.div>
            <div className="engine-core"><PieMark /><span>PIE</span><small>INTELLIGENCE ACTIVE</small></div>
          </div>
          <div className="hero-footnote"><span>01</span><div /><p>One intelligence layer.<br />Every hiring decision.</p></div>
        </section>

        <section className="statement reveal">
          <p>Traditional hiring gives you <span>more data.</span></p>
          <h2>PIE gives you the <em>decision.</em></h2>
          <div className="statement-metrics">
            <div><strong>6</strong><span>intelligence<br />dimensions</span></div>
            <div><strong>360°</strong><span>candidate<br />context</span></div>
            <div><strong>1</strong><span>shared source<br />of truth</span></div>
          </div>
        </section>

        <section className="dimensions section-pad" id="intelligence">
          <div className="section-heading reveal">
            <span className="section-number">02 / INTELLIGENCE LAYER</span>
            <h2>Beyond the résumé.<br /><em>Into the signal.</em></h2>
            <p>Six connected systems turn scattered evidence into a complete view of every candidate.</p>
          </div>
          <div className="dimension-layout reveal">
            <div className="dimension-list">
              {dimensions.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button key={item.name} className={activeDimension === index ? "active" : ""} onClick={() => setActiveDimension(index)}>
                    <span>{String(index + 1).padStart(2, "0")}</span><Icon size={19} /><strong>{item.name}</strong><small>{item.value}</small><ArrowRight size={16} />
                  </button>
                );
              })}
            </div>
            <div className="dimension-display">
              <div className="display-grid" />
              <AnimatePresence mode="wait">
                <motion.div key={activeDimension} className="dimension-content" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.03 }}>
                  <div className="score-ring" style={{ "--score-color": dimensions[activeDimension].color } as React.CSSProperties}>
                    <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" /><motion.circle cx="60" cy="60" r="52" initial={{ pathLength: 0 }} animate={{ pathLength: dimensions[activeDimension].value / 100 }} transition={{ duration: 1 }} /></svg>
                    <span><strong>{dimensions[activeDimension].value}</strong><small>/100</small></span>
                  </div>
                  <div className="dimension-copy"><span>DIMENSION {activeDimension + 1}</span><h3>{dimensions[activeDimension].name}</h3><p>{dimensions[activeDimension].detail}</p><div className="confidence"><BadgeCheck size={15} /> High confidence · 18 signals</div></div>
                </motion.div>
              </AnimatePresence>
              <div className="signal-stream">{[72, 48, 86, 60, 91, 55, 78, 42, 68, 88, 52, 75].map((height, index) => <motion.i key={index} animate={{ height: [height / 2, height, height / 2] }} transition={{ duration: 1.8, delay: index * 0.08, repeat: Infinity }} />)}</div>
            </div>
          </div>
        </section>

        <section className="comparison section-pad" id="platform">
          <div className="section-heading centered reveal">
            <span className="section-number">03 / CANDIDATE INTELLIGENCE</span>
            <h2>Compare humans.<br /><em>Not keywords.</em></h2>
            <p>See the whole field, understand the tradeoffs, and move with conviction.</p>
          </div>
          <div className="terminal reveal">
            <div className="terminal-bar">
              <div className="terminal-brand" style={{ gap: '6px' }}>
                <img src="/favicon.png" alt="PIE Logo" style={{ width: 16, height: 16, objectFit: 'contain', borderRadius: '4px' }} />
                <span>PIE / COMPARE</span>
              </div>
              <div className="terminal-status"><i /> LIVE ANALYSIS</div>
            </div>
            <div className="terminal-body">
              {/* TOP: Shared Radar Section */}
              <div className="shared-radar-section">
                <div style={{ width: '100%', maxWidth: 220 }}>
                  <RadarChart candidates={candidates} />
                </div>
                <div className="radar-legend">
                  {candidates.map((c) => (
                    <span key={c.name}>
                      <i style={{ background: c.color }} /> {c.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* BOTTOM: Side-by-side Candidates */}
              <div className="candidates-compare-grid">
                {candidates.map((candidate, i) => (
                  <div key={candidate.name} className="candidate-compare-col" style={{ borderTop: `3px solid ${candidate.color}` }}>
                    <div className="candidate-header">
                      <h3>{candidate.name}</h3>
                      <div className="candidate-badge" style={{ color: candidate.color, backgroundColor: `${candidate.color}15` }}>
                        {candidate.match === "Perfect" || candidate.match === "Strong" ? <Sparkles /> : <ShieldCheck />}
                        {candidate.match} Match
                      </div>
                    </div>
                    
                    <div className="candidate-score-row">
                      <h4>{candidate.score}</h4>
                      <div>
                        <span className="overall">Overall</span>
                        <br />
                        <div className={`candidate-confidence ${!isDarkMode ? "light-mode" : ""}`}>
                          <Check size={10} color={candidate.color} /> 85% Confidence
                        </div>
                      </div>
                    </div>

                    <div className="score-table">
                      {dimensions.map((dim, index) => (
                        <div key={dim.name} className="score-row">
                          <span>{dim.name}</span>
                          <div className="score-bar-bg">
                            <motion.div 
                              className="score-bar-fill" 
                              style={{ 
                                backgroundColor: candidate.color,
                                width: 0 
                              }}
                              whileInView={{ width: `${candidate.values[index]}%` }}
                              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                            />
                          </div>
                          <b>{candidate.values[index]}</b>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="collaboration section-pad">
          <div className="collab-copy reveal">
            <span className="section-number">04 / ACCESS & ROLES</span>
            <h2>Structured teams.<br /><em>Controlled intelligence.</em></h2>
            <p>Administer your organization with precise access levels. Assign Viewers for oversight, Analyzers for active processing, and let roles evolve seamlessly with automated request workflows.</p>
            <div className="feature-list">
              <span><ShieldCheck size={17} /> Admin-controlled assignments</span>
              <span><LockKeyhole size={17} /> Secure Viewer & Analyzer permissions</span>
              <span><ArrowUpCircle size={17} /> Automated upgrade requests</span>
            </div>
          </div>
          <div className="workspace reveal">
            <div className="workspace-head"><span>TEAM MANAGEMENT / PIE HIRE</span><div><i>AD</i><i>V1</i><i>A1</i></div></div>
            <div className="workspace-content">
              <div className="pipeline">
                <small>ROLES</small>
                <div className="current"><span><ShieldCheck size={12} /></span>Admin (1)</div>
                <div><span><Briefcase size={12} /></span>Analyzer (2)</div>
                <div><span><Eye size={12} /></span>Viewer (3)</div>
              </div>
              <div className="activity">
                <div className="activity-head"><strong>Team Access</strong><span><i /> 5 active users</span></div>
                
                <div className="comment"><b style={{ background: "#CA061E", color: "#FFF" }}>AD</b><div><strong>Sarah K. (Admin)</strong><small>Owner</small><p>Full access. Can invite users and manage roles.</p></div></div>
                
                <div className="comment"><b style={{ background: "#333", color: "#FFF" }}>AN</b><div><strong>Alex M. (Analyzer)</strong><small>Joined 2d ago</small><p>Uploads JDs, analyzes resumes, and compares candidates.</p></div></div>
                
                <div className="comment"><b style={{ background: "#555", color: "#FFF" }}>VW</b><div><strong>Jamie L. (Viewer)</strong><small>Pending Upgrade</small><p>Reviews candidates and JDs. Has requested Admin access.</p><span className="recommendation" style={{ color: "#f5a623", borderColor: "rgba(245,166,35,0.2)" }}><ArrowUpCircle size={13} /> Requesting Upgrade</span></div></div>
                
                <div className="composer"><span>Approve Jamie's request?</span><button style={{ color: "var(--lime)" }}><Check size={15} /></button></div>
              </div>
            </div>
            <motion.div className="decision-toast" animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}><div><Mail size={16} /><span><small>NOTIFICATION</small><strong>Upgrade request approved</strong></span></div><Check /></motion.div>
          </div>
        </section>

        <section className="solutions section-pad" id="solutions">
          <div className="section-heading reveal"><span className="section-number">05 / BUILT FOR YOUR REALITY</span><h2>Intelligence that<br /><em>adapts to the mission.</em></h2></div>
          <div className="solution-grid reveal">
            {solutions.map((solution) => {
              const Icon = solution.icon;
              return (
                <motion.article key={solution.id} whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 250, damping: 20 }}>
                  <div className="solution-top">
                    <span className="solution-id">{solution.id}</span>
                    <div className="solution-icon-wrap"><Icon size={22} strokeWidth={1.5} /></div>
                  </div>
                  <div className="solution-content">
                    <h3>{solution.title}</h3>
                    <p>{solution.text}</p>
                    <div className="solution-metric">
                      <strong>{solution.metric}</strong>
                      <span>{solution.label}</span>
                    </div>
                  </div>
                  <div className="solution-glow" />
                  <div className="solution-bg-icon"><Icon size={160} strokeWidth={0.5} /></div>
                </motion.article>
              );
            })}
          </div>
        </section>

        <section className="cta-section" id="contact">
          <div className="cta-grid" />
          <div className="cta-orbit orbital"><i /><i /><i /></div>
          <div className="reveal">
            <PieMark />
            <span className="section-number">THE NEXT DECISION STARTS HERE</span>
            <h2>Hire for what&apos;s next.</h2>
            <p>See how PIE turns candidate complexity into your clearest competitive advantage.</p>
            <Link className="primary-button light" to="/login">Sign in <ArrowRight size={17} /></Link>
          </div>
        </section>
      </main>

      <footer><a className="brand" href="#top"><img src="/favicon.png" alt="PIE Hire Logo" style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: '8px' }} /><span>PIE <b>HIRE</b></span></a><p>Plutus Intelligence Engine © 2026</p><div><a href="#">Privacy</a><a href="#">LinkedIn</a><a href="mailto:hello@piehire.com">Contact</a></div></footer>
    </div>
  );
}
