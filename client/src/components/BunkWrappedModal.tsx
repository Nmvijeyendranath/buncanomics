import { useState, useRef } from "react";
import { X, Download, Share2, Copy, Check, Sparkles, Flame, ShieldAlert, Award } from "lucide-react";
import { toast } from "sonner";
import { getAcademicTitle } from "@/lib/roastBank";

type Subject = { name: string; total: number; attended: number; credits: number; teacher: string };
type Profile = { program: string; semester: number; section: string; academicYear: string; targetMode: string; customTarget: number };

export default function BunkWrappedModal({
  isOpen,
  onClose,
  subjects,
  profile,
  target,
}: {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  profile: Profile;
  target: number;
}) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!isOpen) return null;

  const totalHeld = subjects.reduce((sum, s) => sum + s.total, 0);
  const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
  const totalMissed = Math.max(0, totalHeld - totalAttended);
  const overall = totalHeld ? (totalAttended / totalHeld) * 100 : 0;

  // Best and worst subjects
  const sorted = [...subjects].filter(s => s.total > 0).sort((a, b) => (b.attended / b.total) - (a.attended / a.total));
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];

  // Hours reclaimed & Chai breaks
  const hoursReclaimed = totalMissed; // 1 contact hour per class avg
  const chaiBreaks = Math.round(hoursReclaimed * 2);
  const netflixEpisodes = (hoursReclaimed / 0.75).toFixed(1);

  // Aura calculation
  let aura = Math.round((overall - 75) * 80);
  if (overall >= target) aura += 1000;
  else aura -= 2000;

  // Student Archetype Title
  const archetype =
    overall >= 95
      ? { title: "THE ATTENDANCE FINAL BOSS", icon: "👑", desc: "Top 0.1% Academic Weapon. Professors ask YOU for permission." }
      : overall >= 85
      ? { title: "SAFE BUNK MULTIMILLIONAIRE", icon: "☕", desc: "Casual Overachiever. Banked enough buffer to hibernate." }
      : overall >= 75
      ? { title: "CALCULATED JUGAAD ARCHITECT", icon: "🧠", desc: "Tightrope Master. You treat the 75% line like personal art." }
      : overall >= 60
      ? { title: "THE DELUSION MERCHANT", icon: "🎭", desc: "One rainy Monday away from detention. Held by vibes and duct tape." }
      : { title: "CAMPUS FOLKLORE (GHOST)", icon: "💀", desc: "Your classroom bench has filed a missing person report." };

  // Survival probability
  const survivalPct = overall >= target ? 99 : overall >= 75 ? 88 : Math.max(12, Math.round((overall / 75) * 60));

  const downloadCard = () => {
    setDownloading(true);
    const width = 1080;
    const height = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Dark cyber mesh gradient background
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#08090d");
    bg.addColorStop(0.35, "#10131e");
    bg.addColorStop(0.7, "#161b2e");
    bg.addColorStop(1, "#050608");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Glowing mesh orbs
    const rad1 = ctx.createRadialGradient(width * 0.8, 300, 50, width * 0.8, 300, 500);
    rad1.addColorStop(0, "rgba(16, 185, 129, 0.25)");
    rad1.addColorStop(1, "transparent");
    ctx.fillStyle = rad1;
    ctx.fillRect(0, 0, width, 800);

    const rad2 = ctx.createRadialGradient(width * 0.2, 1300, 50, width * 0.2, 1300, 600);
    rad2.addColorStop(0, "rgba(244, 63, 94, 0.2)");
    rad2.addColorStop(1, "transparent");
    ctx.fillStyle = rad2;
    ctx.fillRect(0, 800, width, 1100);

    // Top Brand Tag
    ctx.fillStyle = "#10b981";
    ctx.font = "800 32px 'Space Grotesk', monospace";
    ctx.fillText("BUNKANOMICS // SEMESTER WRAPPED", 80, 130);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 24px 'Space Grotesk', monospace";
    ctx.fillText(`${profile.program.toUpperCase()} • ${profile.section} • ${profile.academicYear}`, 80, 180);

    // Hero Archetype Box
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    ctx.fillRect(80, 240, 920, 280);
    ctx.strokeStyle = "rgba(16, 185, 129, 0.4)";
    ctx.lineWidth = 3;
    ctx.strokeRect(80, 240, 920, 280);

    ctx.fillStyle = "#10b981";
    ctx.font = "800 24px 'Space Grotesk', monospace";
    ctx.fillText("YOUR 2026 ACADEMIC ARCHETYPE:", 120, 300);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 52px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`${archetype.icon} ${archetype.title}`, 120, 375);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "500 28px 'Inter', sans-serif";
    ctx.fillText(archetype.desc, 120, 440);

    // 4 Big Stat Cards Grid
    const stats = [
      { label: "OVERALL PULSE", val: `${overall.toFixed(1)}%`, sub: `${totalAttended}/${totalHeld} classes`, color: overall >= target ? "#10b981" : "#f43f5e" },
      { label: "ACADEMIC AURA", val: `${aura > 0 ? "+" : ""}${aura}`, sub: aura > 0 ? "Untouchable Rizzer" : "Generational Debt", color: aura > 0 ? "#38bdf8" : "#f43f5e" },
      { label: "LIFE RECLAIMED", val: `${hoursReclaimed}h`, sub: `~${chaiBreaks} chai / canteen sessions`, color: "#f59e0b" },
      { label: "HALL TICKET ODDS", val: `${survivalPct}%`, sub: survivalPct >= 75 ? "Exam Hall Clearance" : "Condonation Required", color: survivalPct >= 75 ? "#10b981" : "#f43f5e" },
    ];

    stats.forEach((s, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 80 + col * 480;
      const y = 560 + row * 260;

      ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
      ctx.fillRect(x, y, 440, 220);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 440, 220);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 20px 'Space Grotesk', monospace";
      ctx.fillText(s.label, x + 35, y + 55);

      ctx.fillStyle = s.color;
      ctx.font = "900 68px 'Space Grotesk', monospace";
      ctx.fillText(s.val, x + 35, y + 140);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "500 22px 'Inter', sans-serif";
      ctx.fillText(s.sub, x + 35, y + 185);
    });

    // Best vs Worst Subject Highlights
    let cy = 1140;
    ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
    ctx.fillRect(80, cy, 920, 260);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;
    ctx.strokeRect(80, cy, 920, 260);

    ctx.fillStyle = "#10b981";
    ctx.font = "800 22px 'Space Grotesk', monospace";
    ctx.fillText("🛡️ STRONGEST FORTRESS:", 120, cy + 60);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(best ? `${best.name} (${((best.attended / best.total) * 100).toFixed(1)}%)` : "None logged", 120, cy + 105);

    ctx.fillStyle = "#f43f5e";
    ctx.font = "800 22px 'Space Grotesk', monospace";
    ctx.fillText("⚠️ TIGHTEST ROPE:", 120, cy + 170);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 32px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(worst ? `${worst.name} (${((worst.attended / worst.total) * 100).toFixed(1)}%) • Target: ${target}%` : "None", 120, cy + 215);

    // Bottom Savage Stamp
    cy = 1450;
    ctx.fillStyle = "#111827";
    ctx.fillRect(80, cy, 920, 200);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(80, cy, 920, 200);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "800 24px 'Space Grotesk', monospace";
    ctx.fillText("🧊 CHILL GUY AUDIT VERDICT:", 120, cy + 60);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 28px 'Inter', sans-serif";
    const quote =
      overall >= target
        ? '"Zero detention risk detected. You could literally vanish for a week and VTU still owes you a degree."'
        : overall >= 75
        ? '"You survived on sheer jugaad and luck. Do not turn this into a generational habit bro."'
        : '"Bro is spiritually enrolled in college. Get your medical certificates notarized immediately."';
    ctx.fillText(quote, 120, cy + 120);

    // Footer Watermark
    ctx.fillStyle = "#64748b";
    ctx.font = "600 22px 'Space Grotesk', monospace";
    ctx.fillText("BUNKANOMICS.COM • LIVE ATTENDANCE & BUNK RADAR • VTU 2022 SCHEME", 80, 1840);

    canvas.toBlob(blob => {
      setDownloading(false);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `bunkanomics-wrapped-${profile.section.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Bunk Wrapped HD Card downloaded! Ready for Instagram Story.");
    }, "image/png");
  };

  const copySummary = () => {
    const text = `📊 BUNKANOMICS WRAPPED 2026\n👤 Archetype: ${archetype.icon} ${archetype.title}\n⚡ Overall Pulse: ${overall.toFixed(1)}% (Target: ${target}%)\n💤 Life Reclaimed: ${hoursReclaimed} Hours (~${chaiBreaks} Chai Sessions)\n🔥 Academic Aura: ${aura > 0 ? "+" : ""}${aura}\n🛡️ Safest: ${best?.name || "N/A"}\n⚠️ Danger: ${worst?.name || "N/A"}\nCalculated at Bunkanomics.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied your Wrapped breakdown to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="terminal-modal-card wrapped-modal-card">
        <button className="modal-close-icon" onClick={onClose} aria-label="Close Wrapped Modal">
          <X size={18} />
        </button>

        {/* Modal Top Branding */}
        <div className="wrapped-header-strip">
          <div className="wrapped-brand-tag">
            <Sparkles size={14} className="text-emerald" />
            <span>BUNKANOMICS // 2026 SEMESTER WRAPPED</span>
          </div>
          <span className="wrapped-audit-badge">OFFICIAL RECEIPT</span>
        </div>

        {/* Hero Identity Banner */}
        <div className="wrapped-hero-box">
          <span className="wrapped-kicker">YOUR ACADEMIC ARCHETYPE</span>
          <div className="wrapped-title-row">
            <span className="wrapped-hero-icon">{archetype.icon}</span>
            <h2 className="wrapped-hero-title">{archetype.title}</h2>
          </div>
          <p className="wrapped-hero-desc">{archetype.desc}</p>
        </div>

        {/* 4 Core Stat Tiles */}
        <div className="wrapped-stats-grid">
          <div className="wrapped-stat-card">
            <span className="stat-label">OVERALL PULSE</span>
            <strong className={`stat-value ${overall >= target ? "text-emerald" : "text-crimson"}`}>
              {overall.toFixed(1)}%
            </strong>
            <span className="stat-sub">{totalAttended}/{totalHeld} classes held</span>
          </div>

          <div className="wrapped-stat-card">
            <span className="stat-label">ACADEMIC AURA</span>
            <strong className={`stat-value ${aura > 0 ? "text-cyan" : "text-crimson"}`}>
              {aura > 0 ? `+${aura}` : aura}
            </strong>
            <span className="stat-sub">{aura > 0 ? "Untouchable Sigma" : "Generational Deficit"}</span>
          </div>

          <div className="wrapped-stat-card">
            <span className="stat-label">LIFE RECLAIMED</span>
            <strong className="stat-value text-amber">{hoursReclaimed} hrs</strong>
            <span className="stat-sub">~{chaiBreaks} Chai & Samosa breaks</span>
          </div>

          <div className="wrapped-stat-card">
            <span className="stat-label">HALL TICKET ODDS</span>
            <strong className={`stat-value ${survivalPct >= 75 ? "text-emerald" : "text-crimson"}`}>
              {survivalPct}%
            </strong>
            <span className="stat-sub">{survivalPct >= 75 ? "Exam Hall Clearance" : "Condonation Required"}</span>
          </div>
        </div>

        {/* Best vs Worst Subject */}
        <div className="wrapped-extremes-row">
          <div className="extreme-box extreme-best">
            <span className="extreme-tag">🛡️ STRONGEST FORTRESS</span>
            <strong>{best?.name || "N/A"}</strong>
            <small>{best ? `${((best.attended / best.total) * 100).toFixed(1)}%` : "—"}</small>
          </div>
          <div className="extreme-box extreme-worst">
            <span className="extreme-tag">⚠️ TIGHTEST ROPE</span>
            <strong>{worst?.name || "N/A"}</strong>
            <small>{worst ? `${((worst.attended / worst.total) * 100).toFixed(1)}%` : "—"}</small>
          </div>
        </div>

        {/* Action Buttons: Download Story / Copy */}
        <div className="wrapped-actions-strip">
          <button className="wrapped-btn btn-download-story" onClick={downloadCard} disabled={downloading}>
            <Download size={15} />
            <span>{downloading ? "Rendering HD Story..." : "Download Story Card (PNG)"}</span>
          </button>
          <button className="wrapped-btn btn-copy-summary" onClick={copySummary}>
            {copied ? <Check size={14} className="text-emerald" /> : <Copy size={14} />}
            <span>{copied ? "Copied!" : "Copy Summary"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
