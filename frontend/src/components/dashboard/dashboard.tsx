
"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Activity, CalendarDays, Check, ChevronRight, ClipboardList,
  HeartPulse, Home, LogOut, Menu, Plus, ShieldAlert, Sparkles,
  Stethoscope, UserRound, X, LoaderCircle, Trash2, Pencil, LockKeyhole,
  RefreshCw
} from "lucide-react";

import {
  api,
  clearToken,
  getToken,
  type Allergy,
  type MedicalRecord,
  type PatientProfile,
  type User
} from "@/lib/api";

type Tab = "overview" | "profile" | "allergies" | "history";
type AuthMode = "login" | "register";

function Field({
  label,
  ...props
}: {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        {...props}
        onChange={(e) => props.onChange(e.target.value)}
      />
    </label>
  );
}

export default function Dashboard() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  const [tab, setTab] = useState<Tab>("overview");
  const [authMode, setAuthMode] = useState<AuthMode>("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [mobileNav, setMobileNav] = useState(false);

  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [allergies, setAllergies] = useState<Allergy[]>([]);
  const [history, setHistory] = useState<MedicalRecord[]>([]);

  const [profileForm, setProfileForm] = useState({
    full_name: "",
    date_of_birth: "",
    gender: "",
    contact_number: ""
  });

  const [allergyForm, setAllergyForm] = useState({
    allergen: "",
    reaction: "",
    notes: ""
  });

  const [historyForm, setHistoryForm] = useState({
    condition: "",
    diagnosed_on: "",
    notes: ""
  });

  const [showAllergyForm, setShowAllergyForm] = useState(false);
  const [showHistoryForm, setShowHistoryForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);

  // Fetch the authenticated user's data from the backend.
  const loadData = useCallback(async () => {
    if (!getToken()) return;

    setLoadingRecords(true);
    setError("");

    try {
      // First validate the authenticated session.
      const me = await api.me();
      setUser(me);

      // Fetch each resource independently so one failure
      // does not prevent the other records from loading.
      const [profileResult, allergyResult, historyResult] =
        await Promise.allSettled([
          api.getProfile(),
          api.getAllergies(),
          api.getMedicalHistory()
        ]);

      const errors: string[] = [];

      // Patient profile
      if (profileResult.status === "fulfilled") {
        const p = profileResult.value;

        setProfile(p);

        setProfileForm({
          full_name: p.full_name,
          date_of_birth: p.date_of_birth,
          gender: p.gender || "",
          contact_number: p.contact_number || ""
        });
      } else {
        setProfile(null);
        errors.push(
          `Profile: ${profileResult.reason instanceof Error
            ? profileResult.reason.message
            : "Unable to load profile"}`
        );
      }

      // Allergies
      if (allergyResult.status === "fulfilled") {
        setAllergies(
          Array.isArray(allergyResult.value)
            ? allergyResult.value
            : []
        );
      } else {
        errors.push(
          `Allergies: ${allergyResult.reason instanceof Error
            ? allergyResult.reason.message
            : "Unable to load allergies"}`
        );
      }

      // Medical history
      if (historyResult.status === "fulfilled") {
        setHistory(
          Array.isArray(historyResult.value)
            ? historyResult.value
            : []
        );
      } else {
        errors.push(
          `Medical history: ${historyResult.reason instanceof Error
            ? historyResult.reason.message
            : "Unable to load medical history"}`
        );
      }

      if (errors.length > 0) {
        setError(errors.join(" | "));
      }
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "Session expired. Please sign in again.";

      setError(message);

      // Authentication failure: clear the invalid session.
      clearToken();
      setToken(null);
      setUser(null);
      setProfile(null);
      setAllergies([]);
      setHistory([]);
    } finally {
      setLoadingRecords(false);
    }
  }, []);

  // Restore the existing session when the dashboard opens.
  useEffect(() => {
    const existing = getToken();

    if (existing) {
      setToken(existing);
      void loadData();
    }
  }, [loadData]);

  // Login and registration
  async function handleAuth(e: FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (authMode === "register") {
        await api.register(email.trim(), password);
        await api.login(email.trim(), password);
        setNotice("Your account has been created.");
      } else {
        await api.login(email.trim(), password);
      }

      setToken(getToken());

      await loadData();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Authentication failed."
      );
    } finally {
      setBusy(false);
    }
  }

  // Logout
  function logout() {
    clearToken();

    setToken(null);
    setUser(null);
    setProfile(null);
    setAllergies([]);
    setHistory([]);

    setTab("overview");
    setError("");
    setNotice("You have signed out.");
  }

  // Save patient profile
  async function saveProfile(e: FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = {
        ...profileForm,
        gender: profileForm.gender || null,
        contact_number: profileForm.contact_number || null
      };

      const saved = profile
        ? await api.updateProfile(data)
        : await api.createProfile(data);

      setProfile(saved);
      setEditingProfile(false);

      setProfileForm({
        full_name: saved.full_name,
        date_of_birth: saved.date_of_birth,
        gender: saved.gender || "",
        contact_number: saved.contact_number || ""
      });

      setNotice("Profile saved successfully.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not save profile."
      );
    } finally {
      setBusy(false);
    }
  }

  // Add allergy and refresh from database.
  async function addAllergy(e: FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError("");

    try {
      await api.addAllergy({
        allergen: allergyForm.allergen.trim(),
        reaction: allergyForm.reaction.trim() || null,
        notes: allergyForm.notes.trim() || null
      });

      setAllergyForm({
        allergen: "",
        reaction: "",
        notes: ""
      });

      setShowAllergyForm(false);

      await loadData();

      setNotice("Allergy added successfully.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not add allergy."
      );
    } finally {
      setBusy(false);
    }
  }

  // Delete allergy and refresh from database.
  async function removeAllergy(id: string) {
    if (!confirm("Delete this allergy record?")) return;

    setError("");

    try {
      await api.deleteAllergy(id);

      setAllergies((current) =>
        current.filter((item) => item.id !== id)
      );

      setNotice("Allergy deleted successfully.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not delete allergy."
      );
    }
  }

  // Add medical history and refresh from database.
  async function addHistory(e: FormEvent) {
    e.preventDefault();

    setBusy(true);
    setError("");

    try {
      await api.addMedicalRecord({
        condition: historyForm.condition.trim(),
        diagnosed_on: historyForm.diagnosed_on || null,
        notes: historyForm.notes.trim() || null
      });

      setHistoryForm({
        condition: "",
        diagnosed_on: "",
        notes: ""
      });

      setShowHistoryForm(false);

      await loadData();

      setNotice("Medical history record added successfully.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not add medical history record."
      );
    } finally {
      setBusy(false);
    }
  }

  // Delete medical history and refresh from database.
  async function removeHistory(id: string) {
    if (!confirm("Delete this medical history record?")) return;

    setError("");

    try {
      await api.deleteMedicalRecord(id);

      setHistory((current) =>
        current.filter((item) => item.id !== id)
      );

      setNotice("Medical history record deleted successfully.");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not delete medical history record."
      );
    }
  }

  const nav = [
    { id: "overview" as Tab, label: "Overview", icon: Home },
    { id: "profile" as Tab, label: "My profile", icon: UserRound },
    { id: "allergies" as Tab, label: "Allergies", icon: ShieldAlert },
    { id: "history" as Tab, label: "Medical history", icon: ClipboardList }
  ];

  // Authentication screen
  if (!token || !user) {
    return (
      <main className="auth-page">
        <section className="auth-brand-panel">
          <a className="brand brand-light" href="/">
            <span className="brand-mark">
              <HeartPulse size={23} />
            </span>
            <span>
              praana<span className="brand-accent">sakhi</span>
            </span>
          </a>

          <div className="auth-message">
            <span className="eyebrow eyebrow-light">
              <Sparkles size={14} /> YOUR PERSONAL HEALTH SPACE
            </span>

            <h1>
              Care that starts with <em>understanding.</em>
            </h1>

            <p>
              Keep your health information organised and take
              informed steps towards your wellbeing.
            </p>

            <div className="auth-art">
              <div className="auth-ring ring-a" />
              <div className="auth-ring ring-b" />
              <HeartPulse size={76} />
            </div>
          </div>

          <p className="auth-foot">
            A supportive companion for your health journey.
          </p>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-wrap">
            <div className="mobile-brand">
              <HeartPulse /> PraanaSakhi
            </div>

            <span className="eyebrow">
              WELCOME TO PRAANASAKHI
            </span>

            <h2>
              {authMode === "login"
                ? "Welcome back"
                : "Create your account"}
            </h2>

            <p className="muted">
              {authMode === "login"
                ? "Sign in to continue to your health dashboard."
                : "Create an account to organise your personal health information."}
            </p>

            {error && (
              <div className="alert alert-error">{error}</div>
            )}

            {notice && (
              <div className="alert alert-success">{notice}</div>
            )}

            <form onSubmit={handleAuth} className="stack-form">
              <Field
                label="Email address"
                name="email"
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="you@example.com"
                required
              />

              <Field
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={setPassword}
                placeholder="At least 8 characters"
                required
              />

              <button
                className="button button-primary button-wide"
                disabled={busy}
              >
                {busy ? (
                  <LoaderCircle className="spin" size={17} />
                ) : (
                  <LockKeyhole size={17} />
                )}

                {authMode === "login"
                  ? "Sign in"
                  : "Create account"}
              </button>
            </form>

            <p className="auth-switch">
              {authMode === "login"
                ? "New to PraanaSakhi?"
                : "Already have an account?"}

              <button
                onClick={() => {
                  setAuthMode(
                    authMode === "login" ? "register" : "login"
                  );
                  setError("");
                }}
              >
                {authMode === "login"
                  ? "Create an account"
                  : "Sign in"}
              </button>
            </p>

            <p className="security-note">
              <ShieldAlert size={14} />
              Use synthetic information while this application is in development.
            </p>
          </div>
        </section>
      </main>
    );
  }

  // Main dashboard
  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <a className="brand sidebar-brand" href="#">
          <span className="brand-mark">
            <HeartPulse size={22} />
          </span>
          <span>
            praana<span className="brand-accent">sakhi</span>
          </span>
        </a>

        <div className="nav-caption">WORKSPACE</div>

        <nav className="side-nav">
          {nav.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  tab === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setTab(item.id);
                  setMobileNav(false);
                  setError("");
                  setNotice("");
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>

                {tab === item.id && (
                  <ChevronRight
                    size={15}
                    className="nav-chevron"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">
              <HeartPulse size={18} />
            </div>
            <strong>Your health matters</strong>
            <p>
              Keep your information updated for a more useful
              health experience.
            </p>
          </div>

          <button className="nav-item logout" onClick={logout}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {mobileNav && (
        <button
          aria-label="Close menu"
          className="mobile-scrim"
          onClick={() => setMobileNav(false)}
        />
      )}

      <section className="main-area">
        <header className="app-topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileNav(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </button>

          <div className="crumb">
            Workspace <ChevronRight size={14} />
            <strong>
              {nav.find((n) => n.id === tab)?.label}
            </strong>
          </div>

          <div className="top-actions">
            <span className="secure-label">
              <span /> Secure session
            </span>

            <div className="user-chip">
              <div className="user-avatar">
                {(profile?.full_name || user.email)
                  .slice(0, 1)
                  .toUpperCase()}
              </div>
              <span>{profile?.full_name || user.email}</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div className="alert alert-error">
              {error}
              <button onClick={() => setError("")}>
                <X size={15} />
              </button>
            </div>
          )}

          {notice && (
            <div className="alert alert-success">
              <Check size={16} />
              {notice}
              <button onClick={() => setNotice("")}>
                <X size={15} />
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "overview" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    YOUR PERSONAL HEALTH SPACE
                  </span>
                  <h1>
                    A little care, <em>every day.</em>
                  </h1>
                  <p>
                    Welcome to your health dashboard. Your
                    information, organised in one place.
                  </p>
                </div>

                <div className="today-chip">
                  <CalendarDays size={16} />
                  {new Date().toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  })}
                </div>
              </div>

              <section className="welcome-banner">
                <div>
                  <span className="banner-kicker">
                    <Sparkles size={14} /> YOUR HEALTH COMPANION
                  </span>

                  <h2>
                    Understand your health.
                    <br />
                    <em>Take your next step.</em>
                  </h2>

                  <p>
                    Keep track of your personal details, allergies
                    and medical history.
                  </p>

                  <button
                    className="button button-light"
                    onClick={() => setTab("profile")}
                  >
                    Complete your profile
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="banner-symbol">
                  <div>
                    <HeartPulse size={58} />
                  </div>
                </div>
              </section>

              <div className="section-title">
                <div>
                  <span className="eyebrow">YOUR RECORDS</span>
                  <h2>Health at a glance</h2>
                </div>

                <button
                  className="button button-outline"
                  onClick={() => void loadData()}
                  disabled={loadingRecords}
                >
                  <RefreshCw
                    size={15}
                    className={loadingRecords ? "spin" : ""}
                  />
                  Refresh records
                </button>
              </div>

              <div className="stat-grid">
                <button
                  className="stat-card"
                  onClick={() => setTab("profile")}
                >
                  <div className="stat-icon mint">
                    <UserRound />
                  </div>
                  <span className="stat-label">
                    Patient profile
                  </span>
                  <strong>
                    {profile ? "Complete" : "Not added"}
                  </strong>
                  <span className="stat-foot">
                    {profile ? "View your details" : "Add your details"}
                    <ChevronRight size={14} />
                  </span>
                </button>

                <button
                  className="stat-card"
                  onClick={() => setTab("allergies")}
                >
                  <div className="stat-icon peach">
                    <ShieldAlert />
                  </div>
                  <span className="stat-label">
                    Allergy records
                  </span>
                  <strong>
                    {loadingRecords ? "..." : allergies.length}
                  </strong>
                  <span className="stat-foot">
                    Saved records <ChevronRight size={14} />
                  </span>
                </button>

                <button
                  className="stat-card"
                  onClick={() => setTab("history")}
                >
                  <div className="stat-icon lilac">
                    <ClipboardList />
                  </div>
                  <span className="stat-label">
                    Medical history
                  </span>
                  <strong>
                    {loadingRecords ? "..." : history.length}
                  </strong>
                  <span className="stat-foot">
                    Saved records <ChevronRight size={14} />
                  </span>
                </button>
              </div>

              <div className="section-title">
                <div>
                  <span className="eyebrow">COMING NEXT</span>
                  <h2>Your wellbeing tools</h2>
                </div>
              </div>

              <div className="future-grid">
                <article className="future-card">
                  <div className="stat-icon mint">
                    <Activity />
                  </div>
                  <h3>Symptom assessment</h3>
                  <p>
                    Share symptoms and receive structured health
                    information.
                  </p>
                  <span>Planned for next milestone</span>
                </article>

                <article className="future-card">
                  <div className="stat-icon lilac">
                    <Stethoscope />
                  </div>
                  <h3>Recovery planning</h3>
                  <p>
                    Organise clinician-informed recovery guidance
                    and routines.
                  </p>
                  <span>Planned for a later milestone</span>
                </article>
              </div>
            </>
          )}

          {/* PROFILE */}
          {tab === "profile" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">
                    PERSONAL INFORMATION
                  </span>
                  <h1>
                    My <em>profile.</em>
                  </h1>
                  <p>
                    Your basic information, linked to your account.
                  </p>
                </div>
              </div>

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Patient details</h2>
                    <p>
                      Keep your personal information accurate.
                    </p>
                  </div>

                  {profile && !editingProfile && (
                    <button
                      className="button button-outline"
                      onClick={() => setEditingProfile(true)}
                    >
                      <Pencil size={15} /> Edit profile
                    </button>
                  )}
                </div>

                {!profile || editingProfile ? (
                  <form
                    className="form-grid"
                    onSubmit={saveProfile}
                  >
                    <Field
                      label="Full name"
                      name="full_name"
                      value={profileForm.full_name}
                      onChange={(v) =>
                        setProfileForm((p) => ({
                          ...p,
                          full_name: v
                        }))
                      }
                      placeholder="Your full name"
                      required
                    />

                    <Field
                      label="Date of birth"
                      name="date_of_birth"
                      type="date"
                      value={profileForm.date_of_birth}
                      onChange={(v) =>
                        setProfileForm((p) => ({
                          ...p,
                          date_of_birth: v
                        }))
                      }
                      required
                    />

                    <label className="field">
                      <span>Gender (optional)</span>
                      <select
                        value={profileForm.gender}
                        onChange={(e) =>
                          setProfileForm((p) => ({
                            ...p,
                            gender: e.target.value
                          }))
                        }
                      >
                        <option value="">
                          Prefer not to say
                        </option>
                        <option>Female</option>
                        <option>Male</option>
                        <option>Non-binary</option>
                        <option>Other</option>
                      </select>
                    </label>

                    <Field
                      label="Contact number"
                      name="contact_number"
                      value={profileForm.contact_number}
                      onChange={(v) =>
                        setProfileForm((p) => ({
                          ...p,
                          contact_number: v
                        }))
                      }
                      placeholder="Contact number"
                    />

                    <div className="form-actions">
                      <button
                        className="button button-primary"
                        disabled={busy}
                      >
                        {busy
                          ? "Saving..."
                          : profile
                            ? "Save changes"
                            : "Create profile"}
                      </button>

                      {profile && (
                        <button
                          type="button"
                          className="button button-ghost"
                          onClick={() =>
                            setEditingProfile(false)
                          }
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                ) : (
                  <div className="detail-grid">
                    <div>
                      <span>Full name</span>
                      <strong>{profile.full_name}</strong>
                    </div>

                    <div>
                      <span>Date of birth</span>
                      <strong>{profile.date_of_birth}</strong>
                    </div>

                    <div>
                      <span>Gender</span>
                      <strong>
                        {profile.gender || "Not provided"}
                      </strong>
                    </div>

                    <div>
                      <span>Contact number</span>
                      <strong>
                        {profile.contact_number || "Not provided"}
                      </strong>
                    </div>

                    <div>
                      <span>Email address</span>
                      <strong>{user.email}</strong>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {/* ALLERGIES */}
          {tab === "allergies" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">HEALTH RECORDS</span>
                  <h1>
                    My <em>allergies.</em>
                  </h1>
                  <p>
                    Maintain a record of known allergies and
                    reported reactions.
                  </p>
                </div>

                <button
                  className="button button-primary"
                  onClick={() => setShowAllergyForm((v) => !v)}
                >
                  <Plus size={17} /> Add allergy
                </button>
              </div>

              {showAllergyForm && (
                <section className="content-card form-card">
                  <div className="card-heading">
                    <div>
                      <h2>Add an allergy</h2>
                      <p>
                        Enter information you know. Do not use
                        this as a diagnosis.
                      </p>
                    </div>

                    <button
                      className="icon-close"
                      onClick={() => setShowAllergyForm(false)}
                    >
                      <X />
                    </button>
                  </div>

                  <form
                    className="form-grid"
                    onSubmit={addAllergy}
                  >
                    <Field
                      label="Allergen"
                      name="allergen"
                      value={allergyForm.allergen}
                      onChange={(v) =>
                        setAllergyForm((p) => ({
                          ...p,
                          allergen: v
                        }))
                      }
                      placeholder="e.g. Peanuts"
                      required
                    />

                    <Field
                      label="Reaction"
                      name="reaction"
                      value={allergyForm.reaction}
                      onChange={(v) =>
                        setAllergyForm((p) => ({
                          ...p,
                          reaction: v
                        }))
                      }
                      placeholder="e.g. Skin rash"
                    />

                    <label className="field field-full">
                      <span>Additional notes</span>
                      <textarea
                        value={allergyForm.notes}
                        onChange={(e) =>
                          setAllergyForm((p) => ({
                            ...p,
                            notes: e.target.value
                          }))
                        }
                        placeholder="Optional details"
                      />
                    </label>

                    <div className="form-actions">
                      <button
                        className="button button-primary"
                        disabled={busy}
                      >
                        {busy ? "Saving..." : "Save allergy"}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Saved allergies</h2>
                    <p>
                      {allergies.length} record
                      {allergies.length === 1 ? "" : "s"} associated
                      with your profile.
                    </p>
                  </div>

                  <button
                    className="button button-outline"
                    onClick={() => void loadData()}
                    disabled={loadingRecords}
                  >
                    <RefreshCw
                      size={15}
                      className={loadingRecords ? "spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {loadingRecords ? (
                  <div className="empty-state">
                    <LoaderCircle className="spin" />
                    <strong>Loading allergies...</strong>
                    <p>Fetching your saved records.</p>
                  </div>
                ) : allergies.length === 0 ? (
                  <Empty
                    icon={<ShieldAlert />}
                    title="No allergy records yet"
                    text="Add a known allergy to keep your health information together."
                  />
                ) : (
                  <div className="record-list">
                    {allergies.map((a) => (
                      <article
                        className="record-row"
                        key={a.id}
                      >
                        <div className="record-icon peach">
                          <ShieldAlert />
                        </div>

                        <div className="record-main">
                          <strong>{a.allergen}</strong>
                          <span>
                            Reaction: {a.reaction || "Not specified"}
                          </span>
                          {a.notes && <p>{a.notes}</p>}
                        </div>

                        <button
                          className="icon-action danger"
                          onClick={() => removeAllergy(a.id)}
                          aria-label="Delete allergy"
                        >
                          <Trash2 size={17} />
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* MEDICAL HISTORY */}
          {tab === "history" && (
            <>
              <div className="page-heading">
                <div>
                  <span className="eyebrow">HEALTH RECORDS</span>
                  <h1>
                    Medical <em>history.</em>
                  </h1>
                  <p>
                    Keep a personal record of previously diagnosed
                    conditions.
                  </p>
                </div>

                <button
                  className="button button-primary"
                  onClick={() => setShowHistoryForm((v) => !v)}
                >
                  <Plus size={17} /> Add condition
                </button>
              </div>

              {showHistoryForm && (
                <section className="content-card form-card">
                  <div className="card-heading">
                    <div>
                      <h2>Add a medical record</h2>
                      <p>
                        Only enter information provided or confirmed
                        by a healthcare professional.
                      </p>
                    </div>

                    <button
                      className="icon-close"
                      onClick={() => setShowHistoryForm(false)}
                    >
                      <X />
                    </button>
                  </div>

                  <form
                    className="form-grid"
                    onSubmit={addHistory}
                  >
                    <Field
                      label="Condition"
                      name="condition"
                      value={historyForm.condition}
                      onChange={(v) =>
                        setHistoryForm((p) => ({
                          ...p,
                          condition: v
                        }))
                      }
                      placeholder="e.g. Asthma"
                      required
                    />

                    <Field
                      label="Diagnosed on"
                      name="diagnosed_on"
                      type="date"
                      value={historyForm.diagnosed_on}
                      onChange={(v) =>
                        setHistoryForm((p) => ({
                          ...p,
                          diagnosed_on: v
                        }))
                      }
                    />

                    <label className="field field-full">
                      <span>Notes</span>
                      <textarea
                        value={historyForm.notes}
                        onChange={(e) =>
                          setHistoryForm((p) => ({
                            ...p,
                            notes: e.target.value
                          }))
                        }
                        placeholder="Optional notes"
                      />
                    </label>

                    <div className="form-actions">
                      <button
                        className="button button-primary"
                        disabled={busy}
                      >
                        {busy ? "Saving..." : "Save record"}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              <section className="content-card">
                <div className="card-heading">
                  <div>
                    <h2>Medical records</h2>
                    <p>
                      {history.length} record
                      {history.length === 1 ? "" : "s"} associated
                      with your profile.
                    </p>
                  </div>

                  <button
                    className="button button-outline"
                    onClick={() => void loadData()}
                    disabled={loadingRecords}
                  >
                    <RefreshCw
                      size={15}
                      className={loadingRecords ? "spin" : ""}
                    />
                    Refresh
                  </button>
                </div>

                {loadingRecords ? (
                  <div className="empty-state">
                    <LoaderCircle className="spin" />
                    <strong>Loading medical history...</strong>
                    <p>Fetching your saved records.</p>
                  </div>
                ) : history.length === 0 ? (
                  <Empty
                    icon={<ClipboardList />}
                    title="No medical history yet"
                    text="Add a diagnosed condition to build your personal record."
                  />
                ) : (
                  <div className="record-list">
                    {history.map((r) => (
                      <article
                        className="record-row"
                        key={r.id}
                      >
                        <div className="record-icon lilac">
                          <ClipboardList />
                        </div>

                        <div className="record-main">
                          <strong>{r.condition}</strong>
                          <span>
                            Diagnosed:{" "}
                            {r.diagnosed_on || "Date not provided"}
                          </span>
                          {r.notes && <p>{r.notes}</p>}
                        </div>

                        <button
                          className="icon-action danger"
                          onClick={() => removeHistory(r.id)}
                          aria-label="Delete medical record"
                        >
                          <Trash2 size={17} />
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          <footer className="app-footer">
            <span>
              PraanaSakhi · Your personal health companion
            </span>
            <span>
              Development version · Use synthetic data only
            </span>
          </footer>
        </div>
      </section>
    </main>
  );
}

function Empty({
  icon,
  title,
  text
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="empty-state">
      <div>{icon}</div>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}
