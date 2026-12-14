"use client";

import { useEffect, useState } from "react";
import {
  Activity, ArrowUpRight, Bell, CalendarDays, CheckCircle2,
  ClipboardList, HeartPulse, MessageCircle, ShieldCheck,
  Sparkles, Utensils, Wind
} from "lucide-react";
import { getApiHealth } from "@/lib/api";

type ApiState = "checking" | "online" | "offline";

const quickLinks = [
  { icon: MessageCircle, title: "AI Health Assistant", description: "Talk through your health questions.", tag: "Coming next", color: "mint" },
  { icon: ClipboardList, title: "My Recovery Plan", description: "Keep your care activities organised.", tag: "Coming next", color: "lavender" },
  { icon: Utensils, title: "Diet Planner", description: "Explore meal guidance when available.", tag: "Coming next", color: "peach" },
  { icon: Wind, title: "Activity Planner", description: "Build a suitable activity routine.", tag: "Coming next", color: "blue" }
];

export default function Dashboard() {
  const [apiState, setApiState] = useState<ApiState>("checking");
  const [database, setDatabase] = useState("Checking");

  useEffect(() => {
    let active = true;
    getApiHealth()
      .then((data) => {
        if (!active) return;
        setApiState("online");
        setDatabase(data.database);
      })
      .catch(() => {
        if (!active) return;
        setApiState("offline");
        setDatabase("Unavailable");
      });
    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen">
      <header className="topbar">
        <a className="brand" href="/" aria-label="PraanaSakhi home">
          <span className="brand-mark"><HeartPulse size={23} /></span>
          <span>praana<span className="brand-accent">sakhi</span></span>
        </a>
        <div className="topbar-right">
          <span className="prototype-label">MVP · HEALTH COMPANION</span>
          <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
          <div className="avatar">PS</div>
        </div>
      </header>

      <div className="dashboard-shell">
        <section className="welcome-row">
          <div>
            <p className="eyebrow">YOUR PERSONAL HEALTH SPACE</p>
            <h1>A little care, <span>every day.</span></h1>
            <p className="welcome-copy">A calmer way to understand your health and organise your wellbeing journey.</p>
          </div>
          <div className="date-chip"><CalendarDays size={16} /> Your health dashboard</div>
        </section>

        <section className="hero-card">
          <div className="hero-content">
            <div className="hero-kicker"><Sparkles size={15} /> INTRODUCING YOUR HEALTH COMPANION</div>
            <h2>Understand your health.<br /><em>Take your next step.</em></h2>
            <p>PraanaSakhi is being built to bring health information, recovery guidance and everyday care into one supportive space.</p>
            <a className="primary-button" href="#features">Explore your dashboard <ArrowUpRight size={17} /></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="heart-orb"><HeartPulse size={66} strokeWidth={1.25} /></div>
            <div className="floating-note note-one"><ShieldCheck size={17} /> Thoughtful care</div>
            <div className="floating-note note-two"><Activity size={17} /> One step at a time</div>
          </div>
        </section>

        <section className="section-heading" id="features">
          <div><p className="eyebrow">YOUR SPACE</p><h2>What would you like to do?</h2></div>
          <span className="muted-small">More features are on the way</span>
        </section>

        <section className="feature-grid">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <article className={`feature-card ${item.color}`} key={item.title}>
                <div className="feature-icon"><Icon size={22} /></div>
                <span className="coming-tag">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <span className="card-arrow"><ArrowUpRight size={18} /></span>
              </article>
            );
          })}
        </section>

        <section className="bottom-grid">
          <article className="panel progress-panel">
            <div className="panel-heading"><div><p className="eyebrow">YOUR JOURNEY</p><h3>Small steps add up</h3></div><Activity size={20} /></div>
            <p className="panel-copy">Your recovery and progress tracking space will appear here once your plan is set up.</p>
            <div className="empty-progress"><div className="progress-line"><span /></div><span>Progress tracking is coming soon</span></div>
          </article>
          <article className="panel status-panel">
            <div className="panel-heading"><div><p className="eyebrow">SYSTEM STATUS</p><h3>Development checks</h3></div><CheckCircle2 size={20} /></div>
            <div className="status-row"><span>API service</span><span className={`status-pill ${apiState}`}>{apiState === "checking" ? "Checking" : apiState === "online" ? "Connected" : "Offline"}</span></div>
            <div className="status-row"><span>Database</span><span className={`status-pill ${database === "Connected" ? "online" : "checking"}`}>{database}</span></div>
            <p className="system-note">These checks confirm technical connectivity only, not medical readiness.</p>
          </article>
        </section>

        <footer className="footer">
          <span className="brand footer-brand"><span className="brand-mark"><HeartPulse size={17} /></span>praana<span className="brand-accent">sakhi</span></span>
          <span>Built with care. Designed for better-informed health journeys.</span>
        </footer>
      </div>
    </main>
  );
}
