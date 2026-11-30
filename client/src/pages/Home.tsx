import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight, ArrowRight, CalendarDays, Check, ChevronDown, Cloud,
  FileImage, GraduationCap, Info, LoaderCircle, Menu, Plus, Radio, ScanLine,
  Save, Sparkles, Target, Trash2, Upload, X, AlertTriangle, ShieldCheck,
  Volume2, VolumeX, Gift, Zap,
} from "lucide-react";
import { toast } from "sonner";
import RoastStudio from "@/components/RoastStudio";
import KhabyAttendanceModal from "@/components/KhabyAttendanceModal";
import BunkWrappedModal from "@/components/BunkWrappedModal";
import BunkTimeMachine from "@/components/BunkTimeMachine";
import { trpc } from "@/lib/trpc";

type Tab = "today" | "setup" | "bunk";
type Mode = "vtu" | "standard" | "custom";
type SubjectType = "Theory" | "Lab";
type Subject = {
  id: string;
  name: string;
  type: SubjectType;
  credits: number;
  creditSource?: "printed" | "estimated" | "unknown";
  weeklyClasses: number;
  day: string;
  start: string;
  end: string;
  attended: number;
  total: number;
  teacher: string;
};
type Profile = {
  program: string;
  semester: number;
  academicYear: string;
  section: string;
  totalCredits: number;
  targetMode: Mode;
  customTarget: number;
};

const DEFAULT_PROFILE: Profile = {
  program: "Computer Science & Engineering",
  semester: 5,
  academicYear: "2026–27",
  section: "CSE 5",
  totalCredits: 24,
  targetMode: "vtu",
  customTarget: 80,
};
const DEFAULT_SUBJECTS: Subject[] = [
  { id: "ds", name: "Data Structures", type: "Theory", credits: 4, weeklyClasses: 2, day: "Mon / Wed", start: "09:00", end: "10:00", attended: 39, total: 44, teacher: "Dr. Rao" },
  { id: "dbms", name: "Database Systems", type: "Theory", credits: 4, weeklyClasses: 2, day: "Tue / Thu", start: "11:00", end: "12:00", attended: 34, total: 40, teacher: "Prof. Menon" },
  { id: "os", name: "Operating Systems", type: "Theory", credits: 3, weeklyClasses: 2, day: "Mon / Fri", start: "14:00", end: "15:00", attended: 27, total: 35, teacher: "Dr. Shah" },
  { id: "cn", name: "Computer Networks Lab", type: "Lab", credits: 2, weeklyClasses: 1, day: "Friday", start: "10:00", end: "12:00", attended: 26, total: 30, teacher: "Prof. Iyer" },
];

function getVisitorKey() {
  try {
    const key = localStorage.getItem("bunkonomics-student-key");
    if (key) return key;
    const next = `student_${crypto.randomUUID()}`;
    localStorage.setItem("bunkonomics-student-key", next);
    return next;
  } catch {
    return `student_${Math.random().toString(36).slice(2)}`;
  }
}
function percentage(subject: Subject) {
  return subject.total ? (subject.attended / subject.total) * 100 : 0;
}
function creditsLabel(subject: Subject) {
  return `${subject.creditSource === "estimated" ? "~" : ""}${subject.credits} credit${subject.credits === 1 ? "" : "s"}`;
}
function targetFor(profile: Profile) {
  return profile.targetMode === "vtu" ? 85 : profile.targetMode === "standard" ? 75 : profile.customTarget;
}
function safeBunks(subject: Subject, target: number) {
  return percentage(subject) < target ? 0 : Math.max(0, Math.floor((subject.attended * 100) / target - subject.total));
}
function recoveryClasses(subject: Subject, target: number) {
  return percentage(subject) >= target ? 0 : Math.max(0, Math.ceil((target * subject.total - 100 * subject.attended) / (100 - target)));
}
function makeSubject(raw: any, index: number): Subject {
  const attended = Math.max(0, Number(raw?.attended) || 0);
  return {
    id: raw?.id || `imported-${Date.now()}-${index}`,
    name: raw?.name || `New subject ${index + 1}`,
    type: raw?.type === "Lab" ? "Lab" : "Theory",
    credits: Number(raw?.credits) || 0,
    creditSource: raw?.creditSource || (Number(raw?.credits) ? "printed" : "unknown"),
    weeklyClasses: Math.max(0, Number(raw?.weeklyClasses ?? raw?.classesPerWeek) || 0),
    day: raw?.day || "TBD",
    start: raw?.start || "09:00",
    end: raw?.end || "10:00",
    attended,
    total: Math.max(attended, Number(raw?.total) || 0),
    teacher: raw?.teacher || "Not listed",
  };
}
function roomCodeFor(section: string) {
  return section.toUpperCase().replace(/[^A-Z0-9]/g, "").padEnd(4, "0").slice(0, 8);
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("today");
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [subjects, setSubjects] = useState<Subject[]>(DEFAULT_SUBJECTS);
  const [selectedSubjectId, setSelectedSubjectId] = useState(DEFAULT_SUBJECTS[0].id);
  const [verdictSubjectId, setVerdictSubjectId] = useState<string | "worst">("worst");
  const [menuOpen, setMenuOpen] = useState(false);
  const [savedAt, setSavedAt] = useState("this device · just now");
  const [importOpen, setImportOpen] = useState(false);
  const [khabyOpen, setKhabyOpen] = useState(false);
  const [wrappedOpen, setWrappedOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(() => localStorage.getItem("bunkonomics-muted") === "true");
  const [particles, setParticles] = useState<{ id: number; text: string; x: number; y: number; isGain: boolean }[]>([]);
  const [fileData, setFileData] = useState<string | null>(null);
  const [fileName, setFileName] = useState("timetable.pdf");
  const visitorKey = useState(getVisitorKey)[0];
  const fileRef = useRef<HTMLInputElement>(null);
  const profileQuery = trpc.profile.get.useQuery({ browserKey: visitorKey }, { staleTime: Infinity });

  const toggleSound = () => {
    setSoundMuted(prev => {
      const next = !prev;
      localStorage.setItem("bunkonomics-muted", String(next));
      toast(next ? "🔇 Audio muted (quiet classroom mode)" : "🔊 Audio unmuted (full meme vibes)");
      return next;
    });
  };

  const playTactileTone = (isAttend: boolean) => {
    if (soundMuted) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isAttend ? "sine" : "sawtooth";
      osc.frequency.setValueAtTime(isAttend ? 587.33 : 220.0, ctx.currentTime);
      if (isAttend) {
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      } else {
        osc.frequency.exponentialRampToValueAtTime(110, ctx.currentTime + 0.22);
      }
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.26);
    } catch {}
  };

  const triggerAuraParticle = (e?: React.MouseEvent, text = "+100 AURA ⚡", isGain = true) => {
    const id = Date.now() + Math.random();
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    if (e) {
      const rect = e.currentTarget.getBoundingClientRect();
      x = e.clientX || rect.left + rect.width / 2;
      y = e.clientY || rect.top;
    }
    setParticles(prev => [...prev.slice(-8), { id, text, x, y, isGain }]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => p.id !== id));
    }, 1100);
  };

  const loadSampleTimetable = () => {
    const sampleVtuSubjects: Subject[] = [
      { id: "bcs501", name: "Software Engineering & Project Management", type: "Theory", credits: 3, weeklyClasses: 3, day: "Mon / Wed / Fri", start: "09:00", end: "10:00", attended: 32, total: 36, teacher: "Dr. K. S. Rao" },
      { id: "bcs502", name: "Computer Networks", type: "Theory", credits: 4, weeklyClasses: 4, day: "Tue / Wed / Thu / Fri", start: "10:00", end: "11:00", attended: 38, total: 42, teacher: "Prof. Ananya Sen" },
      { id: "bcs503", name: "Theory of Computation", type: "Theory", credits: 4, weeklyClasses: 4, day: "Mon / Tue / Thu / Fri", start: "11:15", end: "12:15", attended: 36, total: 40, teacher: "Dr. Vikram Seth" },
      { id: "bcsl504", name: "Computer Networks Laboratory", type: "Lab", credits: 1, weeklyClasses: 1, day: "Thursday", start: "14:00", end: "16:00", attended: 10, total: 11, teacher: "Prof. Priya Nair" },
      { id: "bcse505", name: "Professional Elective: Artificial Intelligence", type: "Theory", credits: 3, weeklyClasses: 3, day: "Mon / Wed / Thu", start: "14:00", end: "15:00", attended: 26, total: 32, teacher: "Dr. Arjun Verma" },
      { id: "bok556", name: "Research Methodology & IPR", type: "Theory", credits: 2, weeklyClasses: 2, day: "Tuesday", start: "15:00", end: "17:00", attended: 18, total: 20, teacher: "Dr. Swaminathan" },
      { id: "benv507", name: "Environmental Studies", type: "Theory", credits: 1, weeklyClasses: 1, day: "Saturday", start: "09:00", end: "10:00", attended: 12, total: 14, teacher: "Prof. Meenakshi" },
    ];
    setSubjects(sampleVtuSubjects);
    setProfile(current => ({
      ...current,
      program: "B.E. Computer Science & Engineering",
      semester: 5,
      section: "CSE 5",
      academicYear: "2026–27",
      totalCredits: sampleVtuSubjects.reduce((sum, s) => sum + s.credits, 0),
    }));
    setSelectedSubjectId(sampleVtuSubjects[0].id);
    setImportOpen(false);
    toast.success("Loaded flagship VTU 2022 Scheme Semester 5 sample coursework!");
  };

  const saveProfile = trpc.profile.save.useMutation({
    onSuccess: data => {
      setSavedAt(data.persisted ? "synced · safe from portal chaos" : "saved on this device");
      toast.success("Semester sheet saved. Receipts retained.");
    },
    onError: () => {
      setSavedAt("saved on this device");
      toast.success("Saved locally. Cloud can catch up when it gets its life together.");
    },
  });

  const analyzeTimetable = trpc.timetable.analyze.useMutation({
    onSuccess: data => {
      if (!data.subjects.length) {
        toast.error("The timetable chose mystery. Try a clearer image or PDF.");
        return;
      }
      const parsed = data.subjects.map(makeSubject);
      setSubjects(parsed);
      setProfile(current => ({ ...current, totalCredits: parsed.reduce((sum, subject) => sum + subject.credits, 0) }));
      setSelectedSubjectId(parsed[0]?.id || "");
      setImportOpen(false);
      setFileData(null);
      // Immediately open Khaby Lame attendance calibration modal so user isn't stuck at 0%
      setKhabyOpen(true);
      toast("🤲 Timetable scanned! Bro, now tell us your actual attendance % (Khaby style).");
    },
    onError: error => toast.error(error.message || "Timetable analysis failed. Check the server API key and image clarity."),
  });
  const timetableStatus = trpc.timetable.status.useQuery();

  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem("bunkonomics-profile");
      const storedSubjects = localStorage.getItem("bunkonomics-subjects-v3");
      const storedTab = localStorage.getItem("bunkonomics-tab");
      if (storedProfile) setProfile(JSON.parse(storedProfile));
      else if (profileQuery.data) {
        const server = profileQuery.data;
        setProfile({
          program: server.program,
          semester: server.semester,
          academicYear: server.academicYear,
          section: server.section,
          totalCredits: server.totalCredits,
          targetMode: server.targetMode as Mode,
          customTarget: server.customTarget,
        });
        setSubjects(JSON.parse(server.subjectsJson).map(makeSubject));
      }
      if (storedSubjects) setSubjects(JSON.parse(storedSubjects).map(makeSubject));
      if (storedTab === "today" || storedTab === "setup" || storedTab === "bunk") setTab(storedTab);
    } catch {
      /* keep the starter sheet if stored data is malformed */
    }
  }, [profileQuery.data]);

  useEffect(() => {
    localStorage.setItem("bunkonomics-profile", JSON.stringify(profile));
    localStorage.setItem("bunkonomics-subjects-v3", JSON.stringify(subjects));
    localStorage.setItem("bunkonomics-tab", tab);
  }, [profile, subjects, tab]);

  const target = targetFor(profile);
  const roomCode = useMemo(() => roomCodeFor(profile.section), [profile.section]);
  const totals = useMemo(() => subjects.reduce((sum, subject) => ({ attended: sum.attended + subject.attended, held: sum.held + subject.total }), { attended: 0, held: 0 }), [subjects]);
  const overall = totals.held ? (totals.attended / totals.held) * 100 : 0;
  const riskCount = subjects.filter(subject => subject.total > 0 && percentage(subject) < target).length;
  const selected = subjects.find(subject => subject.id === selectedSubjectId) || subjects[0];
  const worst = subjects.filter(subject => subject.total > 0).sort((a, b) => percentage(a) - percentage(b))[0] || selected;
  const safeTotal = subjects.reduce((sum, subject) => sum + safeBunks(subject, target), 0);
  const auraScore = Math.round((overall - 75) * 80) + (overall >= target ? 1000 : -2000);

  const changeTab = (next: Tab) => {
    setTab(next);
    setMenuOpen(false);
  };

  const updateSubject = (id: string, patch: Partial<Subject>) => {
    setSubjects(list => list.map(subject => subject.id === id ? { ...subject, ...patch } : subject));
  };

  const saveAll = () => saveProfile.mutate({ browserKey: visitorKey, ...profile, subjectsJson: JSON.stringify(subjects) });

  const addSubject = () => {
    const id = `subject-${Date.now()}`;
    setSubjects(list => [...list, makeSubject({ id, name: "New subject", day: "TBD" }, list.length)]);
    setSelectedSubjectId(id);
  };

  const resetData = () => {
    setProfile(DEFAULT_PROFILE);
    setSubjects(DEFAULT_SUBJECTS);
    setSelectedSubjectId(DEFAULT_SUBJECTS[0].id);
    localStorage.removeItem("bunkonomics-profile");
    localStorage.removeItem("bunkonomics-subjects-v3");
    toast("Demo data restored. Your chaotic attendance canon remains yours.");
  };

  const recordClass = (attended: boolean, e?: React.MouseEvent) => {
    if (!selected) return;
    updateSubject(selected.id, { attended: selected.attended + (attended ? 1 : 0), total: selected.total + 1 });
    playTactileTone(attended);
    triggerAuraParticle(e, attended ? "+100 AURA ⚡" : "-250 AURA 📉", attended);
    toast(attended ? "Attendance recorded. Character development." : "Absence logged. The spreadsheet has entered its villain era.");
  };

  const recordSubjectClass = (id: string, attended: boolean, e?: React.MouseEvent) => {
    const subject = subjects.find(item => item.id === id);
    if (!subject) return;
    const nextTotal = subject.total + 1;
    const nextAttended = subject.attended + (attended ? 1 : 0);
    const nextPct = (nextAttended / nextTotal) * 100;
    updateSubject(id, { attended: nextAttended, total: nextTotal });
    playTactileTone(attended);
    triggerAuraParticle(e, attended ? "+100 AURA ⚡" : "-250 AURA 📉", attended);
    if (attended) {
      toast.success(`+1 attended in ${subject.name} (${nextPct.toFixed(1)}%). Weaponized discipline!`);
    } else {
      toast.error(`Bunk logged in ${subject.name} (${nextPct.toFixed(1)}%). The attendance sheet felt that.`);
    }
  };

  const readTimetableFile = (file: File) => {
    const pdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!pdf && !["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      toast.error("Use a PDF, PNG, JPG or WEBP timetable.");
      return;
    }
    if (file.size > 18 * 1024 * 1024) {
      toast.error("That file is over 18 MB. Compress it or send a clearer crop.");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setFileData(pdf ? dataUrl.replace(/^data:[^;]+;base64,/, "data:application/pdf;base64,") : dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = () => {
    if (!fileData) {
      toast.error("Upload the timetable first. Telepathy is still in beta.");
      return;
    }
    analyzeTimetable.mutate({ fileDataUrl: fileData, fileName });
  };

  const renderToday = () => (
    <div className="terminal-page home-terminal-page">
      {/* 1. TOP KPI STRIP (No empty black boxes: Compact 96px, mesh gradient highlights) */}
      <section className="terminal-kpi-strip" aria-label="Attendance terminal summary">
        {/* KPI 1: Overall Pulse */}
        <div className="terminal-kpi-card kpi-pulse">
          <div className="kpi-top-line">
            <span className="kpi-title">OVERALL PULSE</span>
            <span className={`kpi-status-badge ${overall >= target ? "badge-good" : "badge-warn"}`}>
              {overall >= target ? "SAFE BUFFER" : "HOT SEAT"}
            </span>
          </div>
          <div className="kpi-metric-row">
            <strong className="kpi-big-number">{totals.held ? `${overall.toFixed(1)}%` : "—"}</strong>
            <span className="kpi-secondary-info">{totals.attended} / {totals.held} held</span>
          </div>
          <div className="kpi-bar-track">
            <div
              className={`kpi-bar-fill ${overall >= target ? "fill-emerald" : "fill-crimson"}`}
              style={{ width: `${Math.min(100, overall)}%` }}
            />
          </div>
        </div>

        {/* KPI 2: Safe Bunks Banked */}
        <div className="terminal-kpi-card kpi-safe">
          <div className="kpi-top-line">
            <span className="kpi-title">SAFE BUNKS BANKED</span>
            <span className="kpi-pill kpi-pill-emerald">Ready to skip</span>
          </div>
          <div className="kpi-metric-row">
            <strong className="kpi-big-number color-emerald">{safeTotal}</strong>
            <span className="kpi-secondary-info">across all subjects</span>
          </div>
          <p className="kpi-caption">Miss without breaching {target}% target</p>
        </div>

        {/* KPI 3: Danger Subjects */}
        <div className="terminal-kpi-card kpi-danger">
          <div className="kpi-top-line">
            <span className="kpi-title">DANGER SUBJECTS</span>
            <span className={`kpi-pill ${riskCount > 0 ? "kpi-pill-crimson" : "kpi-pill-emerald"}`}>
              {riskCount > 0 && worst ? `${worst.name} · +${recoveryClasses(worst, target)} classes` : "All clear"}
            </span>
          </div>
          <div className="kpi-metric-row">
            <strong className={`kpi-big-number ${riskCount > 0 ? "color-crimson" : "color-emerald"}`}>
              {riskCount}
            </strong>
            <span className="kpi-secondary-info">{riskCount === 1 ? "subject in trouble" : "subjects in trouble"}</span>
          </div>
          <p className="kpi-caption">
            {riskCount > 0 ? `Target threshold is ${target}%` : "All subjects strictly safe"}
          </p>
        </div>

        {/* KPI 4: Academic Aura & 2026 Wrapped */}
        <div className="terminal-kpi-card kpi-aura" onClick={() => setWrappedOpen(true)} style={{ cursor: "pointer" }}>
          <div className="kpi-top-line">
            <span className="kpi-title">ACADEMIC AURA</span>
            <span className="kpi-pill kpi-pill-cyan">
              <Gift size={10} /> 2026 Wrapped
            </span>
          </div>
          <div className="kpi-metric-row">
            <strong className={`kpi-big-number ${auraScore > 0 ? "color-cyan" : "color-crimson"}`}>
              {auraScore > 0 ? `+${auraScore}` : auraScore}
            </strong>
            <span className="kpi-secondary-info">Aura Points</span>
          </div>
          <p className="kpi-caption">
            Tap to open your Instagram Story Wrapped Card 🎁
          </p>
        </div>
      </section>

      {/* 2. HERO ROW: Sleek 2-column split (Verdict Card on Left, Live Radar on Right) */}
      <section className="terminal-hero-grid">
        <div className="terminal-roast-col">
          {/* Subject verdict picker pills */}
          {subjects.filter(s => s.total > 0).length > 0 && (() => {
            const activeSubjects = subjects.filter(s => s.total > 0);
            const verdictSub = verdictSubjectId === "worst"
              ? worst
              : (activeSubjects.find(s => s.id === verdictSubjectId) || worst);
            return (
              <>
                <div className="verdict-subject-selector">
                  <button
                    className={`verdict-subject-pill ${verdictSubjectId === "worst" ? "is-active is-worst" : ""}`}
                    onClick={() => setVerdictSubjectId("worst")}
                  >
                    <span className="vpill-icon">🔥</span>
                    <span className="vpill-name">Most Cooked</span>
                    {worst && (
                      <span className={`vpill-pct ${percentage(worst) < target ? "vpill-danger" : "vpill-safe"}`}>
                        {percentage(worst).toFixed(0)}%
                      </span>
                    )}
                  </button>
                  {activeSubjects.map(s => (
                    <button
                      key={s.id}
                      className={`verdict-subject-pill ${verdictSubjectId === s.id ? "is-active" : ""}`}
                      onClick={() => setVerdictSubjectId(s.id)}
                    >
                      <span className="vpill-name">{s.name}</span>
                      <span className={`vpill-pct ${percentage(s) < target ? "vpill-danger" : "vpill-safe"}`}>
                        {percentage(s).toFixed(0)}%
                      </span>
                    </button>
                  ))}
                </div>
                {verdictSub ? (
                  <RoastStudio
                    key={`${verdictSub.id}-${verdictSub.attended}-${verdictSub.total}-${target}`}
                    subject={verdictSub}
                    target={target}
                    pct={percentage(verdictSub)}
                    safe={safeBunks(verdictSub, target)}
                    mustAttend={recoveryClasses(verdictSub, target)}
                  />
                ) : null}
              </>
            );
          })()}
          {subjects.filter(s => s.total > 0).length === 0 && (
            <div className="no-subjects-terminal">
              <p>Zero subjects logged. Drop a timetable to unlock.</p>
              <button onClick={() => changeTab("setup")}>
                Upload Timetable <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="terminal-radar-col">
          <WarRoomCard
            code={roomCode}
            section={profile.section}
            label={`${profile.program} // ${profile.section}`}
            nextLecture={worst?.name || "Next Lecture"}
            voterKey={visitorKey}
          />
        </div>
      </section>

      {/* 2.5 UNMISSABLE KHABY MEME ATTENDANCE CALIBRATOR CARD */}
      <section
        className="khaby-hero-banner"
        onClick={() => setKhabyOpen(true)}
        role="button"
        tabIndex={0}
        aria-label="Open Khaby Lame Attendance Calibrator"
      >
        <div className="khaby-banner-left">
          <div className="khaby-banner-avatar-wrap">
            <img src="/khaby-lame.png" alt="Khaby Lame 🤲" className="khaby-banner-avatar" />
            <span className="khaby-pulse-ring" />
          </div>
          <div className="khaby-banner-content">
            <div className="khaby-banner-pills">
              <span className="khaby-mini-badge">🤲 IT'S THAT SIMPLE</span>
              <span className="khaby-vtu-badge">VTU 2022 SCHEME CALIBRATOR</span>
            </div>
            <h3 className="khaby-banner-heading">
              Didn't track every class? Just dial in your % here 🤲
            </h3>
            <p className="khaby-banner-description">
              No need to count class by class manually. Set your percentage or classes missed in 10 seconds.
            </p>
          </div>
        </div>

        <div className="khaby-banner-right">
          <button className="khaby-action-glow-btn" onClick={e => { e.stopPropagation(); setKhabyOpen(true); }}>
            <img src="/khaby-lame.png" alt="" className="khaby-btn-tiny-thumb" />
            <span>🤲 Calibrate Attendance</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* 3. FULL-WIDTH "SUBJECT COMMAND DECK" (Interactive Trading-Style Rows) */}
      <section className="terminal-deck-section" id="subject-cast">
        <div className="terminal-deck-header">
          <div>
            <div className="deck-tag-row">
              <span className="deck-live-dot" />
              <span className="deck-tag">SUBJECT COMMAND DECK</span>
            </div>
            <h2 className="deck-title">Interactive Pipeline</h2>
            <p className="deck-caption">
              Click <strong>+ Attend</strong> or <strong>+ Bunk</strong> below to instantly stress-test your hall ticket status.
            </p>
          </div>
          <div className="deck-head-actions">
            <button className="deck-config-btn khaby-trigger-deck" onClick={() => setKhabyOpen(true)}>
              <img src="/khaby-lame.png" alt="" className="khaby-btn-avatar" />
              <span>🤲 Calibrate Attendance</span>
            </button>
            <button className="deck-config-btn" onClick={() => changeTab("setup")}>
              Edit Semester <ArrowRight size={13} />
            </button>
          </div>
        </div>

        <div className="terminal-deck-table">
          {subjects.map((subject, index) => (
            <SubjectCommandRow
              key={subject.id}
              subject={subject}
              index={index}
              target={target}
              onRecord={recordSubjectClass}
              isWorst={subject.id === worst?.id}
            />
          ))}
        </div>

        <div className="terminal-deck-foot">
          <button className="deck-add-row-btn" onClick={() => { addSubject(); changeTab("setup"); }}>
            <Plus size={14} /> Add Subject to Deck
          </button>
          <span className="deck-receipt-note">
            <Cloud size={13} /> {savedAt}
          </span>
        </div>
      </section>

      <p className="terminal-disclaimer">
        <Info size={13} /> Attendance thresholds follow university ordinance. Math is calculated live to exact decimal places.
      </p>
    </div>
  );

  const renderSetup = () => (
    <div className="terminal-page setup-page">
      <section className="setup-hero-clean">
        <div className="deck-tag-row">
          <span className="deck-live-dot" />
          <span className="deck-tag">SEMESTER PIPELINE SETUP</span>
        </div>
        <h1>Configure Your Coursework</h1>
        <p className="hero-blurb">
          Drop your timetable image or PDF to extract subjects, weekly frequencies, and printed or calculated credits.
        </p>
      </section>

      <section className="setup-box">
        <div className="setup-box-head">
          <span className="step-badge">01</span>
          <div>
            <h2>Upload Timetable or Attendance Ledger</h2>
            <p>Our vision model parses subjects, credits, and weekly class slots automatically.</p>
          </div>
          <button className="terminal-primary-btn" onClick={() => setImportOpen(true)}>
            <Upload size={14} /> Choose File
          </button>
        </div>
      </section>

      <section className="setup-box">
        <div className="setup-box-head">
          <span className="step-badge">02</span>
          <div>
            <h2>Academic Profile</h2>
            <p>Target criteria and university rules dictate when warning states trigger.</p>
          </div>
        </div>
        <div className="setup-form-grid">
          <Field label="Program / Branch" value={profile.program} onChange={value => setProfile({ ...profile, program: value })} wide />
          <Field label="Semester" type="number" value={String(profile.semester)} onChange={value => setProfile({ ...profile, semester: Math.max(1, Number(value) || 1) })} />
          <Field label="Academic Year" value={profile.academicYear} onChange={value => setProfile({ ...profile, academicYear: value })} />
          <Field label="Section" value={profile.section} onChange={value => setProfile({ ...profile, section: value })} />
          <Field label="Total Credits" type="number" value={String(profile.totalCredits)} onChange={value => setProfile({ ...profile, totalCredits: Math.max(0, Number(value) || 0) })} />
        </div>
        <div className="setup-target-selector">
          <span className="setup-target-label"><Target size={13} /> Target Threshold</span>
          <div className="target-toggle-group">
            {([
              { id: "vtu", label: "VTU 85%" },
              { id: "standard", label: "Standard 75%" },
              { id: "custom", label: `Custom ${profile.customTarget}%` },
            ] as { id: Mode; label: string }[]).map(item => (
              <button
                key={item.id}
                className={`target-pill-btn ${profile.targetMode === item.id ? "active" : ""}`}
                onClick={() => setProfile({ ...profile, targetMode: item.id })}
              >
                {item.label}
              </button>
            ))}
          </div>
          {profile.targetMode === "custom" && (
            <input
              aria-label="Custom attendance target"
              type="range"
              min="50"
              max="95"
              value={profile.customTarget}
              onChange={event => setProfile({ ...profile, customTarget: Number(event.target.value) })}
              className="target-slider"
            />
          )}
        </div>
      </section>

      <section className="setup-box">
        <div className="setup-box-head">
          <span className="step-badge">03</span>
          <div>
            <h2>Subject Roster ({subjects.length})</h2>
            <p>Review contact hours, credits, and recorded attendance.</p>
          </div>
          <button className="terminal-secondary-btn" onClick={addSubject}>
            <Plus size={14} /> Add Subject
          </button>
        </div>

        {/* Khaby Quick Calibrate Callout Banner */}
        <div className="setup-khaby-banner" onClick={() => setKhabyOpen(true)}>
          <div className="setup-khaby-left">
            <img src="/khaby-lame.png" alt="" className="setup-khaby-avatar" />
            <div>
              <strong>Why type every subject attendance by hand? Calibrate all subjects with Khaby 🤲</strong>
              <p>1-click preset percentages (90%, 85%, 76%, 65%) or missed class steppers according to VTU contact hours.</p>
            </div>
          </div>
          <button className="setup-khaby-btn" onClick={e => { e.stopPropagation(); setKhabyOpen(true); }}>
            <span>🤲 Quick Calibrate</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="setup-roster-list">
          {subjects.map((subject, index) => (
            <div className="roster-item" key={subject.id}>
              <span className="roster-index">{String(index + 1).padStart(2, "0")}</span>
              <div className="roster-fields">
                <Field label="Subject Name" value={subject.name} onChange={value => updateSubject(subject.id, { name: value })} />
                <SelectField label="Type" value={subject.type} onChange={value => updateSubject(subject.id, { type: value as SubjectType })} options={["Theory", "Lab"]} />
                <Field label={subject.creditSource === "estimated" ? "Credits (Est.)" : "Credits"} type="number" value={String(subject.credits)} onChange={value => updateSubject(subject.id, { credits: Math.max(0, Number(value) || 0), creditSource: "printed" })} />
                <Field label="Weekly Classes" type="number" value={String(subject.weeklyClasses)} onChange={value => updateSubject(subject.id, { weeklyClasses: Math.max(0, Number(value) || 0) })} />
                <Field label="Faculty" value={subject.teacher} onChange={value => updateSubject(subject.id, { teacher: value })} />
                <Field label="Meeting Days" value={subject.day} onChange={value => updateSubject(subject.id, { day: value })} />
                <Field label="Attended" type="number" value={String(subject.attended)} onChange={value => updateSubject(subject.id, { attended: Math.max(0, Math.min(subject.total, Number(value) || 0)) })} />
                <Field label="Held Total" type="number" value={String(subject.total)} onChange={value => updateSubject(subject.id, { total: Math.max(subject.attended, Number(value) || 0) })} />
              </div>
              <button
                className="roster-delete-btn"
                aria-label={`Remove ${subject.name}`}
                onClick={() => setSubjects(list => list.filter(item => item.id !== subject.id))}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="setup-foot-actions">
        <button className="deck-config-btn khaby-trigger-deck" onClick={() => setKhabyOpen(true)}>
          <Sparkles size={13} className="text-emerald" /> 🤲 Calibrate Attendance (Khaby Style)
        </button>
        <button className="deck-config-btn text-muted" onClick={resetData}>
          Restore Demo Dataset
        </button>
        <button className="terminal-primary-btn" onClick={saveAll} disabled={saveProfile.isPending}>
          {saveProfile.isPending ? <LoaderCircle className="spin" size={14} /> : <Save size={14} />} Save Configuration
        </button>
      </div>
    </div>
  );

  const renderBunk = () =>
    subjects.length === 0 ? (
      <EmptySubjects onSetup={() => changeTab("setup")} />
    ) : (
      <BunkTimeMachine subjects={subjects} target={target} overall={overall} />
    );

  return (
    <>
      <div className="bunk-shell">
        <div className="sticky-header-stack">
          <header className="terminal-topbar">
            <button className="brand-lockup" onClick={() => changeTab("today")} aria-label="Bunkanomics home">
              <span className="brand-mark">B</span>
              <span className="brand-title">BUNKANOMICS</span>
            </button>
            <div className="topbar-context">
              <Sparkles size={13} /> {profile.section} • {profile.academicYear}
            </div>
            <button className="mobile-menu-toggle" onClick={() => setMenuOpen(val => !val)} aria-label="Open navigation">
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <nav className={`terminal-nav ${menuOpen ? "nav-open" : ""}`}>
              {([
                { id: "today", label: "Dashboard" },
                { id: "bunk", label: "⏳ Bunk Time Machine" },
                { id: "setup", label: "Semester Setup" },
              ] as { id: Tab; label: string }[]).map(item => (
                <button
                  key={item.id}
                  className={`nav-tab-btn ${tab === item.id ? "active" : ""}`}
                  onClick={() => changeTab(item.id)}
                >
                  {item.label}
                </button>
              ))}
              <button
                className="wrapped-nav-pill"
                onClick={() => setWrappedOpen(true)}
                title="View your 2026 Academic Wrapped Story Card"
              >
                <Gift size={12} className="text-cyan" />
                <span>🎁 Wrapped</span>
              </button>
              <button
                className="khaby-nav-pill"
                onClick={() => setKhabyOpen(true)}
                title="Calibrate attendance using Khaby Lame quick presets"
              >
                <img src="/khaby-lame.png" alt="" className="khaby-nav-avatar" />
                <span>🤲 Calibrate %</span>
              </button>
              <button
                className="sound-toggle-btn"
                onClick={toggleSound}
                title={soundMuted ? "Unmute audio" : "Mute audio (silent classroom mode)"}
              >
                {soundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                <span>{soundMuted ? "Muted" : "SFX"}</span>
              </button>
              <button
                className="warroom-nav-pill"
                onClick={() => document.getElementById("section-war-room")?.scrollIntoView({ behavior: "smooth", block: "center" })}
              >
                <Radio size={12} /> RADAR • {roomCode}
              </button>
            </nav>
          </header>
          {tab === "today" && (
            <TargetRuleBar
              profile={profile}
              onChange={patch => setProfile(current => ({ ...current, ...patch }))}
            />
          )}
        </div>

        <main>{tab === "today" ? renderToday() : tab === "setup" ? renderSetup() : renderBunk()}</main>

        {importOpen && (
          <TimetableModal
            fileData={fileData}
            fileName={fileName}
            fileRef={fileRef}
            loading={analyzeTimetable.isPending}
            configured={timetableStatus.data?.configured}
            onClose={() => {
              setImportOpen(false);
              setFileData(null);
            }}
            onFile={readTimetableFile}
            onAnalyze={analyzeImage}
            onLoadSample={loadSampleTimetable}
          />
        )}

        <KhabyAttendanceModal
          isOpen={khabyOpen}
          onClose={() => setKhabyOpen(false)}
          subjects={subjects}
          target={target}
          onConfirm={updated => {
            setSubjects(updated);
            setProfile(current => ({ ...current, totalCredits: updated.reduce((sum, s) => sum + s.credits, 0) }));
            setTab("today");
            toast.success("Attendance locked in! Your hall ticket verdict is live.");
          }}
        />

        <BunkWrappedModal
          isOpen={wrappedOpen}
          onClose={() => setWrappedOpen(false)}
          subjects={subjects}
          profile={profile}
          target={target}
        />
      </div>

      {/* Floating Aura Particles */}
      {particles.map(p => (
        <div
          key={p.id}
          className={`floating-aura-particle ${p.isGain ? "particle-gain" : "particle-loss"}`}
          style={{ left: p.x, top: p.y }}
        >
          {p.text}
        </div>
      ))}

      <AttendanceChat subjects={subjects} target={target} overall={overall} />
    </>
  );
}

function TargetRuleBar({ profile, onChange }: { profile: Profile; onChange: (patch: Partial<Profile>) => void }) {
  const rules: { id: Mode; label: string }[] = [
    { id: "vtu", label: "VTU 85%" },
    { id: "standard", label: "Standard 75%" },
    { id: "custom", label: `Custom ${profile.customTarget}%` },
  ];
  return (
    <div className="terminal-target-bar">
      <span className="target-bar-label">
        <Target size={12} /> THRESHOLD:
      </span>
      <div className="target-bar-pills">
        {rules.map(rule => (
          <button
            key={rule.id}
            className={`target-bar-btn ${profile.targetMode === rule.id ? "selected" : ""}`}
            onClick={() => onChange({ targetMode: rule.id })}
          >
            {rule.label}
          </button>
        ))}
      </div>
      {profile.targetMode === "custom" && (
        <input
          aria-label="Custom attendance target"
          type="range"
          min="50"
          max="95"
          value={profile.customTarget}
          onChange={event => onChange({ customTarget: Number(event.target.value) })}
          className="target-slider-inline"
        />
      )}
    </div>
  );
}

function WarRoomCard({
  code,
  section,
  label,
  nextLecture,
  voterKey,
}: {
  code: string;
  section: string;
  label: string;
  nextLecture: string;
  voterKey: string;
}) {
  const pulse = trpc.room.pulse.useQuery({ code }, { refetchInterval: 5000 });
  const room = trpc.room.get.useQuery({ code }, { refetchInterval: 30000 });

  // Optimistic voting state
  const [localVote, setLocalVote] = useState<"bunk" | "attend" | null>(null);

  const vote = trpc.room.vote.useMutation({
    onSuccess: () => {
      void pulse.refetch();
      toast.success("Your vote registered on section radar.");
    },
  });
  const report = trpc.room.report.useMutation({
    onSuccess: () => {
      void pulse.refetch();
      toast("Class status updated across the section.");
    },
  });

  const rawCounts = pulse.data?.counts ?? { bunk: 0, attend: 0, wait: 0 };
  const counts = {
    bunk: rawCounts.bunk + (localVote === "bunk" ? 1 : 0),
    attend: rawCounts.attend + (localVote === "attend" ? 1 : 0),
    wait: rawCounts.wait,
  };
  const decided = counts.bunk + counts.attend;
  const bunkPct = decided ? Math.round((counts.bunk / decided) * 100) : 74; // friendly default demo
  const classCancelled = Boolean(pulse.data && pulse.data.reports.cancelled > pulse.data.reports.on);

  const handleVote = (choice: "bunk" | "attend") => {
    setLocalVote(choice);
    vote.mutate({ code, voterKey, choice });
  };

  return (
    <section className="terminal-radar-card" id="section-war-room">
      <div className="radar-head">
        <div>
          <span className="radar-tag">
            <Radio size={12} className="spin-slow" /> LIVE MASS BUNK RADAR
          </span>
          <h2 className="radar-title">Section {section}</h2>
          <p className="radar-next-class">Next: <strong>{room.data?.nextLecture || nextLecture}</strong></p>
        </div>
        <span className="radar-room-code">ROOM • {code}</span>
      </div>

      {/* Big Percentage Readout */}
      <div className="radar-readout-box">
        <div className="radar-pct-row">
          <strong className="radar-pct-number">{bunkPct}%</strong>
          <span className="radar-pct-label">VOTED MASS BUNK</span>
        </div>
        <span className="radar-count-pill">{decided || 1} vote{(decided || 1) === 1 ? "" : "s"} logged</span>
      </div>

      {/* Glowing Dual-Color Tug-Of-War Bar */}
      <div className="radar-tug-track" role="img" aria-label={`${bunkPct}% voted bunk, ${100 - bunkPct}% attend`}>
        <div className="radar-tug-bunk" style={{ width: `${bunkPct}%` }} />
        <div className="radar-tug-attend" style={{ width: `${100 - bunkPct}%` }} />
      </div>

      {/* Two Tactile Vote Buttons */}
      <div className="radar-vote-actions">
        <button
          className={`radar-btn btn-vote-bunk ${localVote === "bunk" ? "voted" : ""}`}
          disabled={vote.isPending}
          onClick={() => handleVote("bunk")}
        >
          🔥 Vote Mass Bunk
        </button>
        <button
          className={`radar-btn btn-vote-attend ${localVote === "attend" ? "voted" : ""}`}
          disabled={vote.isPending}
          onClick={() => handleVote("attend")}
        >
          📚 Vote Attend
        </button>
      </div>

      {/* Live Prof / Class Status Toggle Pill */}
      <div className="radar-footer-status">
        <span className={`radar-status-indicator ${classCancelled ? "status-cancelled" : "status-on"}`}>
          {classCancelled ? "🚨 Prof Absent / Cancelled" : "🟢 Class is ON"}
        </span>
        <button
          className="radar-toggle-status-btn"
          disabled={report.isPending}
          onClick={() => report.mutate({ code, reporterKey: voterKey, status: classCancelled ? "on" : "cancelled" })}
        >
          {classCancelled ? "Confirm Class Is On" : "Report Prof Absent"}
        </button>
      </div>
    </section>
  );
}

function SubjectCommandRow({
  subject,
  index,
  target,
  onRecord,
  isWorst,
}: {
  subject: Subject;
  index: number;
  target: number;
  onRecord: (id: string, attended: boolean, e?: React.MouseEvent) => void;
  isWorst?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [bunks, setBunks] = useState(1);
  const pct = percentage(subject);
  const projected = subject.total + bunks ? (subject.attended / (subject.total + bunks)) * 100 : 0;
  const safe = safeBunks(subject, target);
  const danger = subject.total > 0 && pct < target;

  return (
    <div className={`terminal-subject-row ${danger ? "row-danger" : "row-safe"} ${isWorst ? "row-spotlight" : ""}`}>
      {/* Left Column: Name, Type, Faculty, Ratio */}
      <div className="col-subject-info">
        <span className="row-index">#{String(index + 1).padStart(2, "0")}</span>
        <div className="row-titles">
          <div className="row-name-line">
            <h3 className="row-subject-name">{subject.name}</h3>
            <span className={`row-type-pill ${subject.type === "Lab" ? "pill-lab" : "pill-theory"}`}>
              {subject.type}
            </span>
            <span className="row-credit-pill">{creditsLabel(subject)}</span>
          </div>
          <span className="row-faculty-meta">
            {subject.teacher !== "Not listed" ? subject.teacher : "Faculty TBD"} • {subject.day}
          </span>
        </div>
      </div>

      {/* Center Column: Sparkline Progress Bar with 85%/75% target line */}
      <div className="col-subject-metric">
        <div className="metric-header-line">
          <span className={`metric-percentage ${danger ? "text-crimson" : "text-emerald"}`}>
            {subject.total ? `${pct.toFixed(1)}%` : "—"}
          </span>
          <span className="metric-ratio">
            {subject.attended} / {subject.total} classes
          </span>
          <span className={`metric-delta-badge ${danger ? "badge-danger" : "badge-safe"}`}>
            {danger ? `Needs +${recoveryClasses(subject, target)} classes` : `${safe} safe bunks`}
          </span>
        </div>

        {/* Progress bar with vertical target line */}
        <div className="row-progress-container" aria-label={`Attendance ${pct.toFixed(1)}% vs target ${target}%`}>
          <div
            className={`row-progress-bar ${danger ? "fill-crimson" : "fill-emerald"}`}
            style={{ width: `${Math.min(100, pct)}%` }}
          />
          <div
            className="row-target-marker"
            style={{ left: `${target}%` }}
            title={`Target threshold: ${target}%`}
          />
        </div>
      </div>

      {/* Right Column: Instant Tactile +Attend & +Bunk Buttons */}
      <div className="col-subject-actions">
        <button
          className="tactile-btn btn-attend"
          onClick={e => onRecord(subject.id, true, e)}
          title="Log 1 attended class"
        >
          + Attend
        </button>
        <button
          className="tactile-btn btn-bunk"
          onClick={e => onRecord(subject.id, false, e)}
          title="Log 1 skipped class"
        >
          + Bunk
        </button>
        <button
          className={`tactile-btn btn-expand ${expanded ? "active" : ""}`}
          onClick={() => setExpanded(val => !val)}
          title="Toggle what-if calculator"
        >
          <ChevronDown size={14} className={`chevron-icon ${expanded ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Expanded What-If Simulation Strip */}
      {expanded && (
        <div className="row-whatif-strip">
          <div className="whatif-left">
            <span className="whatif-title">WHAT-IF ENGINE:</span>
            <span>Simulate skipping next <strong>{bunks}</strong> class{bunks === 1 ? "" : "es"}</span>
          </div>
          <div className="whatif-center">
            <input
              type="range"
              min="1"
              max="6"
              value={bunks}
              onChange={e => setBunks(Number(e.target.value))}
              className="whatif-slider"
            />
          </div>
          <div className="whatif-right">
            <span className="whatif-projected-label">Projected:</span>
            <strong className={`whatif-projected-value ${projected < target ? "text-crimson" : "text-emerald"}`}>
              {projected.toFixed(1)}%
            </strong>
            <span className="whatif-target-label">(target: {target}%)</span>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = "text", wide = false }: { label: string; value: string; onChange: (value: string) => void; type?: string; wide?: boolean }) {
  return (
    <label className={`terminal-field ${wide ? "field-wide" : ""}`}>
      <span className="field-label">{label}</span>
      <input type={type} value={value} onChange={event => onChange(event.target.value)} className="field-input" />
    </label>
  );
}

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <label className="terminal-field">
      <span className="field-label">{label}</span>
      <div className="select-wrap">
        <select value={value} onChange={event => onChange(event.target.value)} className="field-select">
          {options.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
        <ChevronDown size={13} className="select-arrow" />
      </div>
    </label>
  );
}

function EmptySubjects({ onSetup }: { onSetup: () => void }) {
  return (
    <div className="empty-subjects-terminal">
      <GraduationCap size={32} />
      <h3>No Coursework Loaded</h3>
      <p>Upload a timetable PDF or image to generate your live attendance terminal.</p>
      <button className="terminal-primary-btn" onClick={onSetup}>
        Upload Timetable <ArrowRight size={14} />
      </button>
    </div>
  );
}

function TypewriterMessage({ text, onDone }: { text: string; onDone?: () => void }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    let index = 0;
    setDisplayed("");
    setDone(false);

    // Fast-typing typewriter effect (~12ms per character)
    const interval = window.setInterval(() => {
      if (index < text.length) {
        setDisplayed(text.slice(0, index + 1));
        index++;
      } else {
        setDone(true);
        window.clearInterval(interval);
        onDone?.();
      }
    }, 12);

    return () => window.clearInterval(interval);
  }, [text]);

  const handleSkip = () => {
    setDisplayed(text);
    setDone(true);
    onDone?.();
  };

  return (
    <span onClick={handleSkip} title="Click to display full text" style={{ cursor: done ? "text" : "pointer" }}>
      {displayed}
      {!done && <span className="typewriter-cursor">▋</span>}
    </span>
  );
}

function AttendanceChat({ subjects, target, overall }: { subjects: Subject[]; target: number; overall: number }) {
  const [question, setQuestion] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string; id: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const worst = subjects.filter(subject => subject.total > 0).sort((a, b) => percentage(a) - percentage(b))[0];

  // Listen to external triggers to open chat (like Chill Guy CTA in RoastStudio)
  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("open-chill-guy", handleOpen);
    return () => window.removeEventListener("open-chill-guy", handleOpen);
  }, []);

  const ask = trpc.attendance.ask.useMutation({
    onSuccess: data => {
      setMessages(previous => [
        ...previous,
        { role: "assistant", text: data.answer, id: `bot-${Date.now()}` },
      ]);
      setQuestion("");
    },
    onError: () => {
      const worstSubject = subjects.filter(s => s.total > 0).sort((a, b) => percentage(a) - percentage(b))[0];
      const safeTotal = subjects.reduce((sum, s) => sum + safeBunks(s, target), 0);
      let calculatedAnswer = "";

      if (worstSubject && percentage(worstSubject) < target) {
        calculatedAnswer = `look bro, not gonna lie, ${worstSubject.name} is sitting at ${percentage(worstSubject).toFixed(1)}%. you need ${recoveryClasses(worstSubject, target)} straight classes just to breathe above ${target}%. if you bunk this week, your hall ticket is gone fr.`;
      } else if (safeTotal > 0) {
        calculatedAnswer = `you got ${safeTotal} safe bunks banked across the board, so we chillin'. ${worstSubject ? `${worstSubject.name} is your tightest at ${percentage(worstSubject).toFixed(1)}%.` : ""} you can slip away once, but stay humble or VTU condonation will humble you.`;
      } else {
        calculatedAnswer = `overall pulse is ${overall.toFixed(1)}% against your ${target}% target. ${worstSubject ? `${worstSubject.name} is at ${percentage(worstSubject).toFixed(1)}% (needs +${recoveryClasses(worstSubject, target)} classes).` : ""} stay relaxed and attend what you need to.`;
      }

      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          text: calculatedAnswer,
          id: `bot-fallback-${Date.now()}`,
        },
      ]);
    },
  });

  const suggestions = [
    "Can I bunk this week?",
    "How many classes till target?",
    "Which class is closest to danger?",
  ];

  const submit = (text = question) => {
    const clean = text.trim();
    if (!clean || ask.isPending) return;
    setMessages(previous => [
      ...previous,
      { role: "user", text: clean, id: `user-${Date.now()}` },
    ]);
    setQuestion("");
    ask.mutate({
      question: clean,
      target: Math.round(target),
      overall: Number(overall.toFixed(1)),
      subjects: subjects.map(({ name, attended, total, teacher }) => ({
        name: (name || "Subject").slice(0, 96),
        attended: Math.round(attended || 0),
        total: Math.round(total || 0),
        teacher: (teacher || "Faculty").slice(0, 96),
      })),
    });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, ask.isPending, isOpen]);

  const welcomeText = worst
    ? `sup bro. ${worst.name} is sitting at ${percentage(worst).toFixed(1)}%. ${
        recoveryClasses(worst, target) > 0
          ? `need ${recoveryClasses(worst, target)} straight pull-ups to reach ${target}%. we can lock in.`
          : `you got ${safeBunks(worst, target)} safe bunks banked. we chillin' fr.`
      }`
    : "sup bro. calibrate your attendance numbers or drop a timetable, then let me audit your chances.";

  return (
    <div className={`attendance-chat-dock ${isOpen ? "chat-open" : ""}`}>
      {!isOpen ? (
        <button
          className="chat-launcher-terminal chill-launcher-btn"
          onClick={() => setIsOpen(true)}
          aria-label="Open Chill Guy AI"
          title="Ask the Chill Guy"
        >
          <img src="/bunkrast-mascot.png" alt="Chill Guy Mascot" />
          <span className="chat-launcher-status" />
          <span className="chill-launcher-pill">🧊 Chill Guy</span>
        </button>
      ) : (
        <section className="terminal-chat-popout chill-chat-window" aria-label="Chill Guy AI Assistant">
          <header className="chat-terminal-head chill-chat-head">
            <div className="chat-avatar-wrap">
              <img src="/bunkrast-mascot.png" alt="Chill Guy" />
              <span className="chat-status-dot" />
            </div>
            <div className="chat-head-titles">
              <div className="chill-head-badge">
                <strong>Chill Guy AI</strong>
                <span className="chill-online-tag">ONLINE</span>
              </div>
              <small>Zero panic, pure VTU math 🧊</small>
            </div>
            <button className="chat-close-btn" onClick={() => setIsOpen(false)} aria-label="Close assistant">
              <X size={16} />
            </button>
          </header>

          <div className="chat-terminal-body">
            {/* Thought Cloud Welcome Bubble */}
            <div className="chill-thought-cloud welcome-cloud">
              <div className="thought-cloud-meta">
                <span className="msg-tag">🧊 CHILL GUY</span>
                <span className="thought-cloud-vibe">UNBOTHERED</span>
              </div>
              <p className="thought-cloud-text">{welcomeText}</p>
              <div className="thought-puffs">
                <span className="puff puff-1" />
                <span className="puff puff-2" />
              </div>
            </div>

            {messages.length === 0 && (
              <div className="chat-quick-suggestions">
                {suggestions.map(prompt => (
                  <button key={prompt} onClick={() => submit(prompt)} className="suggestion-pill">
                    <span>{prompt}</span>
                    <ArrowRight size={12} />
                  </button>
                ))}
              </div>
            )}

            {messages.map((message, index) => {
              const isLatestBotMsg =
                message.role === "assistant" && index === messages.length - 1;

              return message.role === "assistant" ? (
                <div className="chill-thought-cloud" key={message.id}>
                  <div className="thought-cloud-meta">
                    <span className="msg-tag">🧊 CHILL GUY</span>
                  </div>
                  <p className="thought-cloud-text">
                    {isLatestBotMsg ? (
                      <TypewriterMessage
                        text={message.text}
                        onDone={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })}
                      />
                    ) : (
                      message.text
                    )}
                  </p>
                  <div className="thought-puffs">
                    <span className="puff puff-1" />
                    <span className="puff puff-2" />
                  </div>
                </div>
              ) : (
                <div className="terminal-msg msg-user" key={message.id}>
                  <span className="msg-tag">YOU</span>
                  <p>{message.text}</p>
                </div>
              );
            })}

            {ask.isPending && (
              <div className="chill-thought-cloud msg-thinking">
                <div className="thought-cloud-meta">
                  <span className="msg-tag">🧊 THINKING...</span>
                </div>
                <p className="thought-cloud-text">auditing the VTU math, hold up bro…</p>
                <div className="thought-puffs">
                  <span className="puff puff-1" />
                  <span className="puff puff-2" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            className="chat-input-bar"
            onSubmit={e => {
              e.preventDefault();
              submit();
            }}
          >
            <input
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Ask anything, zero panic..."
              maxLength={600}
              className="chat-field-input"
            />
            <button disabled={!question.trim() || ask.isPending} className="chat-submit-btn" aria-label="Send message">
              {ask.isPending ? "..." : <ArrowRight size={15} />}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

function TimetableModal({
  fileData,
  fileName,
  fileRef,
  loading,
  configured,
  onClose,
  onFile,
  onAnalyze,
  onLoadSample,
}: {
  fileData: string | null;
  fileName: string;
  fileRef: React.RefObject<HTMLInputElement | null>;
  loading: boolean;
  configured?: boolean;
  onClose: () => void;
  onFile: (file: File) => void;
  onAnalyze: () => void;
  onLoadSample?: () => void;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="terminal-modal-card">
        <button className="modal-close-icon" onClick={onClose} aria-label="Close upload modal">
          <X size={18} />
        </button>
        <span className="modal-badge"><FileImage size={13} /> OCR TIMETABLE INGESTION</span>
        <h2 className="modal-title">Upload Timetable Receipts</h2>
        <p className="modal-desc">
          Drop an image (PNG, JPG) or PDF. Our vision engine will extract subjects, contact hours, and calculate credits.
        </p>

        {fileData ? (
          fileData.startsWith("data:application/pdf;") ? (
            <div className="pdf-preview-box">
              <iframe title="Timetable PDF preview" src={fileData} />
              <strong>{fileName}</strong>
            </div>
          ) : (
            <img className="modal-preview-img" src={fileData} alt="Uploaded timetable preview" />
          )
        ) : (
          <button className="modal-dropzone" onClick={() => fileRef.current?.click()}>
            <Upload size={32} className="text-emerald" />
            <strong>Select timetable file from device</strong>
            <span>PDF, PNG, JPEG or WebP up to 18MB</span>
          </button>
        )}

        {/* 1-Click VTU Demo Loader for Judges / Quick Testing */}
        {onLoadSample && (
          <div className="modal-sample-trigger-strip">
            <span className="modal-sample-hint">Don't have a timetable file handy?</span>
            <button type="button" className="btn-load-sample-vtu" onClick={onLoadSample}>
              <Zap size={13} className="text-amber" /> Load VTU 2022 CSE Sem 5 Demo (1-Click)
            </button>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,application/pdf,.pdf"
          hidden
          onChange={e => e.target.files?.[0] && onFile(e.target.files[0])}
        />

        <div className="modal-actions-strip">
          <button className="modal-cancel-link" onClick={() => fileRef.current?.click()}>
            Change File
          </button>
          <button className="terminal-primary-btn" disabled={!fileData || loading} onClick={onAnalyze}>
            {loading ? (
              <>
                <LoaderCircle className="spin" size={14} /> Parsing Coursework...
              </>
            ) : (
              <>
                <ScanLine size={14} /> Analyze & Extract
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
