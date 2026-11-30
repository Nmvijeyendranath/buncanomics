import { useState, useEffect } from "react";
import { X, Check, AlertTriangle, ShieldCheck, HelpCircle, ChevronDown, ChevronUp, Sparkles, RefreshCw } from "lucide-react";
import { matchVtuCourse, calibrateSubjectAttendance, VTU_CONTACT_HOUR_RULES } from "@/lib/vtuData";

export interface Subject {
  id: string;
  name: string;
  type: "Theory" | "Lab";
  credits: number;
  creditSource?: "printed" | "estimated" | "unknown";
  weeklyClasses: number;
  day: string;
  start: string;
  end: string;
  teacher: string;
  attended: number;
  total: number;
  vtuCode?: string;
}

interface KhabyAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  target: number;
  onConfirm: (updatedSubjects: Subject[]) => void;
}

interface SubjectDraft {
  id: string;
  name: string;
  type: "Theory" | "Lab";
  credits: number;
  vtuCode?: string;
  vtuContactHours: number;
  vtuType: string;
  totalHeld: number;
  missed: number;
  attended: number;
  pct: number;
}

export default function KhabyAttendanceModal({
  isOpen,
  onClose,
  subjects,
  target,
  onConfirm,
}: KhabyAttendanceModalProps) {
  const [drafts, setDrafts] = useState<SubjectDraft[]>([]);
  const [globalHeld, setGlobalHeld] = useState<number>(25);
  const [showVtuGuide, setShowVtuGuide] = useState<boolean>(false);

  // Initialize draft states when modal opens
  useEffect(() => {
    if (!subjects.length) return;

    const initialDrafts: SubjectDraft[] = subjects.map(s => {
      const vtu = matchVtuCourse(s.name);
      const contactHours = vtu?.contactHours || (s.type === "Lab" ? 24 : 40);
      const existingHeld = s.total > 0 ? s.total : globalHeld;
      const existingAttended = s.total > 0 ? s.attended : Math.round(existingHeld * 0.84); // 84% starter
      const existingMissed = Math.max(0, existingHeld - existingAttended);
      const existingPct = Number(((existingAttended / existingHeld) * 100).toFixed(1));

      return {
        id: s.id,
        name: s.name,
        type: s.type,
        credits: s.credits || vtu?.credits || 3,
        vtuCode: vtu?.code,
        vtuContactHours: contactHours,
        vtuType: vtu?.type || s.type,
        totalHeld: existingHeld,
        missed: existingMissed,
        attended: existingAttended,
        pct: existingPct,
      };
    });

    setDrafts(initialDrafts);
  }, [subjects, isOpen]);

  if (!isOpen) return null;

  // Global Presets: Apply % across all subjects
  const applyGlobalPreset = (presetPct: number) => {
    setDrafts(prev =>
      prev.map(draft => {
        const attended = Math.round((presetPct / 100) * draft.totalHeld);
        const missed = Math.max(0, draft.totalHeld - attended);
        const pct = Number(((attended / draft.totalHeld) * 100).toFixed(1));
        return { ...draft, attended, missed, pct };
      })
    );
  };

  // Global update to total classes held
  const updateGlobalHeld = (newHeld: number) => {
    const valid = Math.max(5, Math.min(60, newHeld));
    setGlobalHeld(valid);
    setDrafts(prev =>
      prev.map(draft => {
        const ratio = draft.totalHeld > 0 ? draft.attended / draft.totalHeld : 0.84;
        const attended = Math.round(ratio * valid);
        const missed = Math.max(0, valid - attended);
        const pct = Number(((attended / valid) * 100).toFixed(1));
        return { ...draft, totalHeld: valid, attended, missed, pct };
      })
    );
  };

  // Update a single subject's missed count
  const handleMissedChange = (id: string, delta: number) => {
    setDrafts(prev =>
      prev.map(draft => {
        if (draft.id !== id) return draft;
        const nextMissed = Math.max(0, Math.min(draft.totalHeld, draft.missed + delta));
        const attended = draft.totalHeld - nextMissed;
        const pct = Number(((attended / draft.totalHeld) * 100).toFixed(1));
        return { ...draft, missed: nextMissed, attended, pct };
      })
    );
  };

  // Update a single subject's percentage directly
  const handlePercentageChange = (id: string, nextPct: number) => {
    const clampedPct = Math.max(0, Math.min(100, nextPct));
    setDrafts(prev =>
      prev.map(draft => {
        if (draft.id !== id) return draft;
        const attended = Math.round((clampedPct / 100) * draft.totalHeld);
        const missed = Math.max(0, draft.totalHeld - attended);
        return { ...draft, attended, missed, pct: clampedPct };
      })
    );
  };

  // Calculate safe bunks or recovery classes
  const getSubjectMetrics = (attended: number, total: number) => {
    const pct = total > 0 ? (attended / total) * 100 : 0;
    const isSafe = pct >= target;
    const safeBunks = isSafe ? Math.max(0, Math.floor((attended * 100) / target - total)) : 0;
    const recovery = !isSafe && total > 0 ? Math.max(0, Math.ceil((target * total - 100 * attended) / (100 - target))) : 0;
    return { isSafe, safeBunks, recovery, pct };
  };

  const handleSave = () => {
    const updated: Subject[] = subjects.map(s => {
      const match = drafts.find(d => d.id === s.id);
      if (!match) return s;
      return {
        ...s,
        credits: match.credits,
        creditSource: match.vtuCode ? ("estimated" as const) : s.creditSource,
        vtuCode: match.vtuCode,
        total: match.totalHeld,
        attended: match.attended,
      };
    });

    onConfirm(updated);
    onClose();
  };

  const avgPct = drafts.length
    ? (drafts.reduce((sum, d) => sum + d.attended, 0) / drafts.reduce((sum, d) => sum + d.totalHeld, 0)) * 100
    : 0;

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="khaby-modal-card">
        <button className="modal-close-icon" onClick={onClose} aria-label="Close calibrator">
          <X size={18} />
        </button>

        {/* 1. TOP KHABY LAME MEME BANNER */}
        <div className="khaby-meme-banner">
          <div className="khaby-img-wrap">
            <img src="/khaby-lame.png" alt="Khaby Lame It's That Simple" className="khaby-img" />
            <span className="khaby-stamp">IT'S THAT SIMPLE 🤲</span>
          </div>

          <div className="khaby-copy-wrap">
            <div className="khaby-tag-row">
              <span className="khaby-tag-badge">VTU 2022 SCHEME CALIBRATOR</span>
              <span className="khaby-threshold-pill">TARGET: {target}%</span>
            </div>
            <h2 className="khaby-title">
              Bro, a timetable tells us WHEN classes happen, not when you actually showed up 🤲
            </h2>
            <p className="khaby-subtitle">
              A timetable alone has <strong>0 attendance history</strong>. Dial in your current attendance % or how many classes you’ve bunked so far per subject, and we’ll run the exact VTU condonation math!
            </p>
          </div>
        </div>

        {/* 2. GLOBAL QUICK CONTROLS BAR */}
        <div className="khaby-global-bar">
          <div className="global-bar-left">
            <span className="global-bar-label">
              <Sparkles size={12} className="text-emerald" /> QUICK ATTENDANCE PRESETS:
            </span>
            <div className="global-presets-pills">
              <button className="preset-pill-btn preset-weapon" onClick={() => applyGlobalPreset(90)}>
                🗿 90% Weapon
              </button>
              <button className="preset-pill-btn preset-safe" onClick={() => applyGlobalPreset(85)}>
                🛡️ 85% VTU Safe
              </button>
              <button className="preset-pill-btn preset-warn" onClick={() => applyGlobalPreset(76)}>
                ⚠️ 76% Borderline
              </button>
              <button className="preset-pill-btn preset-danger" onClick={() => applyGlobalPreset(65)}>
                💀 65% Cooked
              </button>
            </div>
          </div>

          <div className="global-bar-right">
            <label className="global-held-label">
              <span>Classes Held So Far:</span>
              <input
                type="number"
                min={5}
                max={60}
                value={globalHeld}
                onChange={e => updateGlobalHeld(Number(e.target.value) || 20)}
                className="global-held-input"
              />
            </label>
          </div>
        </div>

        {/* 3. VTU CONTACT HOUR INFO TOGGLE */}
        <div className="khaby-vtu-accordion">
          <button
            className="vtu-accordion-trigger"
            onClick={() => setShowVtuGuide(prev => !prev)}
            aria-expanded={showVtuGuide}
          >
            <span className="vtu-trigger-label">
              <HelpCircle size={13} /> How VTU counts contact hours & condonation (2022 Scheme)
            </span>
            {showVtuGuide ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showVtuGuide && (
            <div className="vtu-guide-drawer">
              <div className="vtu-guide-grid">
                <div className="vtu-rule-card">
                  <strong>4-Credit Theory (3:2:0 / 4:0:0)</strong>
                  <p>50 hours (40 theory + 10 tutorial). 85% requirement = max 7 bunks.</p>
                </div>
                <div className="vtu-rule-card">
                  <strong>4-Credit IPCC (3:0:2 Integrated)</strong>
                  <p>60 hours (40 theory + 10 lab sessions). Attendance counted together.</p>
                </div>
                <div className="vtu-rule-card">
                  <strong>3-Credit Theory (3:0:0 / 2:2:0)</strong>
                  <p>40 contact hours. 85% requirement = max 6 bunks.</p>
                </div>
                <div className="vtu-rule-card">
                  <strong>1-Credit Lab (0:0:2)</strong>
                  <p>10–12 lab sessions (~24 hours). Max 1 missed lab permitted.</p>
                </div>
              </div>
              <p className="vtu-condonation-note">
                ⚠️ <strong>VTU Condonation Rule:</strong> Minimum 85% required for direct hall ticket. Condonation up to 10% (75% to 84%) allowed only with genuine medical certificates and condonation fee. Below 75% = detained (NSAR).
              </p>
            </div>
          )}
        </div>

        {/* 4. SUBJECT-BY-SUBJECT CALIBRATION LIST */}
        <div className="khaby-subjects-scroll">
          {drafts.map((draft, idx) => {
            const { isSafe, safeBunks, recovery } = getSubjectMetrics(draft.attended, draft.totalHeld);

            return (
              <div key={draft.id} className={`khaby-subject-card ${isSafe ? "card-safe" : "card-danger"}`}>
                <div className="sub-header-col">
                  <div className="sub-title-row">
                    <span className="sub-index">{String(idx + 1).padStart(2, "0")}</span>
                    <strong className="sub-name">{draft.name}</strong>
                  </div>
                  <div className="sub-pills-row">
                    {draft.vtuCode && <span className="sub-vtu-code">{draft.vtuCode}</span>}
                    <span className="sub-credit-pill">
                      {draft.credits} Credits • {draft.vtuContactHours} hrs {draft.vtuType === "IPCC" ? "(IPCC)" : draft.type}
                    </span>
                  </div>
                </div>

                {/* Percentage Slider Column */}
                <div className="sub-slider-col">
                  <div className="slider-top-label">
                    <span>Attendance Rate:</span>
                    <strong className={isSafe ? "text-emerald" : "text-crimson"}>
                      {draft.pct.toFixed(1)}%
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={100}
                    step={1}
                    value={Math.round(draft.pct)}
                    onChange={e => handlePercentageChange(draft.id, Number(e.target.value))}
                    className={`subject-pct-slider ${isSafe ? "slider-emerald" : "slider-crimson"}`}
                  />
                </div>

                {/* Stepper Column: Classes Missed */}
                <div className="sub-stepper-col">
                  <span className="stepper-label">Classes Missed:</span>
                  <div className="stepper-row">
                    <button
                      className="stepper-btn btn-minus"
                      onClick={() => handleMissedChange(draft.id, -1)}
                      title="Attended one more class"
                    >
                      -
                    </button>
                    <span className="stepper-value">{draft.missed}</span>
                    <button
                      className="stepper-btn btn-plus"
                      onClick={() => handleMissedChange(draft.id, 1)}
                      title="Bunked one more class"
                    >
                      +
                    </button>
                  </div>
                  <small className="stepper-held-count">out of {draft.totalHeld} held</small>
                </div>

                {/* Verdict Badge */}
                <div className="sub-verdict-col">
                  <span className={`verdict-pill ${isSafe ? "pill-safe" : "pill-danger"}`}>
                    {isSafe ? (
                      <>
                        <ShieldCheck size={13} /> {safeBunks} Safe Bunks
                      </>
                    ) : (
                      <>
                        <AlertTriangle size={13} /> +{recovery} to {target}%
                      </>
                    )}
                  </span>
                  <span className="verdict-ratio">{draft.attended} / {draft.totalHeld} attended</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 5. MODAL FOOTER */}
        <div className="khaby-modal-footer">
          <div className="footer-summary-wrap">
            <span>Overall Projected Attendance:</span>
            <strong className={`footer-avg ${avgPct >= target ? "text-emerald" : "text-crimson"}`}>
              {avgPct.toFixed(1)}%
            </strong>
            <small>({drafts.filter(d => d.pct >= target).length} of {drafts.length} safe)</small>
          </div>

          <div className="footer-actions-wrap">
            <button className="khaby-secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button className="khaby-primary-btn" onClick={handleSave}>
              <Check size={16} /> 🤲 Lock In Attendance & Check Hall Ticket Status
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
