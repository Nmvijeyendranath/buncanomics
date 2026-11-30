import { useState } from "react";
import {
  CalendarDays,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Send,
  Zap,
  ArrowRight,
  ShieldAlert,
  Flame,
  MessageSquare,
  Clock,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type Subject = {
  id: string;
  name: string;
  total: number;
  attended: number;
  credits: number;
  teacher: string;
  day: string;
  start?: string;
  end?: string;
  type: "Theory" | "Lab";
};

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
type DayName = typeof DAYS[number];

const EXCUSE_STYLES = [
  { id: "desi_family", label: "🙏 Desi Family Pooja", icon: "🙏" },
  { id: "tech_traffic", label: "🚗 Silk Board / Metro Traffic", icon: "🚗" },
  { id: "corporate_formal", label: "💼 Corporate Professional", icon: "💼" },
  { id: "medical_emergency", label: "🏥 Medical Bed Rest (VTU)", icon: "🏥" },
  { id: "unbothered_chill", label: "🧊 Unbothered Chill Guy", icon: "🧊" },
] as const;

export default function BunkTimeMachine({
  subjects,
  target,
  overall,
}: {
  subjects: Subject[];
  target: number;
  overall: number;
}) {
  const [selectedDay, setSelectedDay] = useState<DayName>("Friday");
  const [simulatedBunks, setSimulatedBunks] = useState<Record<string, number>>({});
  const [copiedExcuse, setCopiedExcuse] = useState(false);

  // Excuse state
  const [excuseSubjectId, setExcuseSubjectId] = useState<string>(subjects[0]?.id || "");
  const [excuseStyle, setExcuseStyle] = useState<typeof EXCUSE_STYLES[number]["id"]>("desi_family");
  const [generatedExcuse, setGeneratedExcuse] = useState<string>("");

  const generateExcuseMutation = trpc.attendance.generateExcuse.useMutation({
    onSuccess: data => {
      setGeneratedExcuse(data.excuse);
      toast.success("Excuse generated! Ready to copy to WhatsApp.");
    },
    onError: err => {
      toast.error("Failed to generate excuse: " + err.message);
    },
  });

  // Filter subjects that meet on selectedDay
  const daySubjects = subjects.filter(s => {
    const d = (s.day || "").toLowerCase();
    const sel = selectedDay.toLowerCase();
    const abbrev = sel.slice(0, 3);
    return d.includes(sel) || d.includes(abbrev);
  });

  // Calculate project metrics
  const getSubjectImpact = (subject: Subject, extraBunks: number) => {
    const newTotal = subject.total + extraBunks;
    const newAttended = subject.attended;
    const currentPct = subject.total ? (subject.attended / subject.total) * 100 : 0;
    const projectedPct = newTotal ? (newAttended / newTotal) * 100 : 0;
    const isDetained = projectedPct < 75;
    const isCondonation = projectedPct >= 75 && projectedPct < target;
    const isSafe = projectedPct >= target;

    return {
      currentPct,
      projectedPct,
      diff: projectedPct - currentPct,
      status: isSafe ? "safe" : isCondonation ? "condonation" : "detained",
    };
  };

  // Total projected overall attendance
  const totalHeld = subjects.reduce((sum, s) => sum + s.total, 0);
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalSimulatedExtraBunks = Object.values(simulatedBunks).reduce((sum, n) => sum + n, 0);
  const projectedOverall = totalHeld + totalSimulatedExtraBunks
    ? (totalAttended / (totalHeld + totalSimulatedExtraBunks)) * 100
    : 0;

  // Simulate whole day bunk
  const simulateWholeDay = () => {
    const next: Record<string, number> = {};
    daySubjects.forEach(s => {
      next[s.id] = (simulatedBunks[s.id] || 0) + 1;
    });
    setSimulatedBunks(next);
    toast("Simulating skipping all classes on " + selectedDay);
  };

  const resetSimulation = () => {
    setSimulatedBunks({});
    toast("Simulation reset to live values.");
  };

  const handleGenerateExcuse = () => {
    const sub = subjects.find(s => s.id === excuseSubjectId) || subjects[0];
    if (!sub) return;
    const pct = sub.total ? (sub.attended / sub.total) * 100 : 80;
    generateExcuseMutation.mutate({
      subject: sub.name,
      teacher: sub.teacher,
      style: excuseStyle,
      currentPct: pct,
    });
  };

  const copyExcuse = () => {
    if (!generatedExcuse) return;
    navigator.clipboard.writeText(generatedExcuse);
    setCopiedExcuse(true);
    toast.success("Excuse copied to clipboard!");
    setTimeout(() => setCopiedExcuse(false), 2000);
  };

  return (
    <div className="terminal-page time-machine-page">
      {/* 1. Header Banner */}
      <section className="setup-hero-clean">
        <div className="deck-tag-row">
          <span className="deck-live-dot" />
          <span className="deck-tag">BUNK TIME MACHINE & WEEKEND SIMULATOR</span>
        </div>
        <h1>Can I Bunk Today?</h1>
        <p className="hero-blurb">
          Pick a day of the week or test a long weekend. The math projects your exact hall ticket risk before you turn off your morning alarm.
        </p>
      </section>

      {/* 2. Day Selector Tabs */}
      <div className="tm-day-selector">
        {DAYS.map(day => (
          <button
            key={day}
            className={`tm-day-btn ${selectedDay === day ? "active" : ""}`}
            onClick={() => {
              setSelectedDay(day);
              setSimulatedBunks({});
            }}
          >
            <span>{day}</span>
            <small>
              {
                subjects.filter(s =>
                  s.day?.toLowerCase().includes(day.toLowerCase().slice(0, 3))
                ).length
              }{" "}
              classes
            </small>
          </button>
        ))}
      </div>

      {/* 3. Overall Projection Banner */}
      <div className="tm-projection-card">
        <div className="tm-proj-left">
          <span className="tm-proj-tag">SIMULATED OVERALL IMPACT</span>
          <div className="tm-numbers-row">
            <span className="tm-curr-pct">{overall.toFixed(1)}%</span>
            <ArrowRight size={18} className="tm-arrow" />
            <strong
              className={`tm-proj-pct ${
                projectedOverall >= target
                  ? "text-emerald"
                  : projectedOverall >= 75
                  ? "text-amber"
                  : "text-crimson"
              }`}
            >
              {projectedOverall.toFixed(1)}%
            </strong>
          </div>
          <span className="tm-proj-caption">
            {totalSimulatedExtraBunks === 0
              ? `Select classes on ${selectedDay} to see your projected drop.`
              : `Skipping ${totalSimulatedExtraBunks} class${totalSimulatedExtraBunks === 1 ? "" : "es"} drops overall by ${(overall - projectedOverall).toFixed(1)}%.`}
          </span>
        </div>

        <div className="tm-proj-actions">
          {daySubjects.length > 0 && (
            <button className="tm-quick-action-btn btn-bunk-all" onClick={simulateWholeDay}>
              <Flame size={14} /> Skip All {selectedDay} Classes
            </button>
          )}
          {totalSimulatedExtraBunks > 0 && (
            <button className="tm-quick-action-btn btn-reset" onClick={resetSimulation}>
              Reset Simulation
            </button>
          )}
        </div>
      </div>

      {/* 4. Subject Cards for Selected Day */}
      <div className="tm-schedule-section">
        <div className="tm-section-head">
          <div className="tm-head-left">
            <Clock size={15} className="text-emerald" />
            <h3>Classes Scheduled on {selectedDay} ({daySubjects.length})</h3>
          </div>
          <span className="tm-head-hint">Click +Bunk on any class to stress-test</span>
        </div>

        {daySubjects.length === 0 ? (
          <div className="tm-no-classes-box">
            <Sparkles size={28} className="text-emerald" />
            <h4>No Classes Scheduled on {selectedDay}!</h4>
            <p>You have a natural free day. No attendance risk for {selectedDay}.</p>
          </div>
        ) : (
          <div className="tm-subject-grid">
            {daySubjects.map(sub => {
              const extra = simulatedBunks[sub.id] || 0;
              const impact = getSubjectImpact(sub, extra);

              return (
                <div key={sub.id} className={`tm-card ${impact.status}`}>
                  <div className="tm-card-top">
                    <div>
                      <span className="tm-card-type">{sub.type} • {sub.credits} credits</span>
                      <h4 className="tm-card-name">{sub.name}</h4>
                      <span className="tm-card-faculty">{sub.teacher} • {sub.start || "Time TBD"}</span>
                    </div>

                    <span className={`tm-status-pill pill-${impact.status}`}>
                      {impact.status === "safe"
                        ? "SAFE TO GHOST"
                        : impact.status === "condonation"
                        ? "CONDONATION"
                        : "DETENTION RISK"}
                    </span>
                  </div>

                  {/* Impact Readout */}
                  <div className="tm-impact-row">
                    <div className="tm-impact-col">
                      <span className="tm-col-label">CURRENT</span>
                      <strong>{impact.currentPct.toFixed(1)}%</strong>
                    </div>
                    <ArrowRight size={14} className="text-muted" />
                    <div className="tm-impact-col">
                      <span className="tm-col-label">IF BUNKED (+{extra})</span>
                      <strong className={`val-${impact.status}`}>{impact.projectedPct.toFixed(1)}%</strong>
                    </div>
                    <div className="tm-impact-col col-diff">
                      <span className="tm-col-label">DELTA</span>
                      <span className="diff-pill">{impact.diff === 0 ? "0.0%" : `${impact.diff.toFixed(1)}%`}</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="tm-card-controls">
                    <button
                      className="tm-btn-sub-bunk"
                      onClick={() =>
                        setSimulatedBunks(curr => ({
                          ...curr,
                          [sub.id]: (curr[sub.id] || 0) + 1,
                        }))
                      }
                    >
                      + Simulate Bunk ({extra})
                    </button>
                    {extra > 0 && (
                      <button
                        className="tm-btn-sub-clear"
                        onClick={() =>
                          setSimulatedBunks(curr => {
                            const next = { ...curr };
                            delete next[sub.id];
                            return next;
                          })
                        }
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. AI Excuse Crafter (Emergency Kit) */}
      <section className="tm-excuse-generator-box">
        <div className="tm-excuse-head">
          <div className="tm-excuse-title-wrap">
            <span className="excuse-mini-badge">⚡ GROQ LPU AI ENGINE</span>
            <h2>Emergency Bunk Excuse Crafter</h2>
            <p>Bunked anyway? Generate a believable, polite WhatsApp or Email excuse for your professor in seconds.</p>
          </div>
        </div>

        <div className="tm-excuse-form">
          <div className="tm-excuse-selectors">
            <label className="tm-select-label">
              <span>Target Subject & Faculty:</span>
              <select
                value={excuseSubjectId}
                onChange={e => setExcuseSubjectId(e.target.value)}
                className="tm-form-select"
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.teacher})
                  </option>
                ))}
              </select>
            </label>

            <div className="tm-style-picker">
              <span className="tm-style-label">Select Excuse Tone:</span>
              <div className="tm-style-pills">
                {EXCUSE_STYLES.map(style => (
                  <button
                    key={style.id}
                    className={`tm-style-pill ${excuseStyle === style.id ? "active" : ""}`}
                    onClick={() => setExcuseStyle(style.id)}
                  >
                    <span>{style.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            className="tm-craft-btn"
            disabled={generateExcuseMutation.isPending}
            onClick={handleGenerateExcuse}
          >
            <Zap size={15} />
            <span>{generateExcuseMutation.isPending ? "Crafting with AI..." : "Generate Professor Excuse"}</span>
          </button>

          {/* Generated Result Box */}
          {generatedExcuse && (
            <div className="tm-excuse-result-card">
              <div className="excuse-result-header">
                <span className="excuse-ready-tag">READY TO SEND (WHATSAPP / EMAIL)</span>
                <button className="excuse-copy-btn" onClick={copyExcuse}>
                  {copiedExcuse ? <Check size={13} className="text-emerald" /> : <Copy size={13} />}
                  <span>{copiedExcuse ? "Copied!" : "Copy Text"}</span>
                </button>
              </div>
              <p className="excuse-result-text">{generatedExcuse}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
