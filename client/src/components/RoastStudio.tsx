import { useState, useEffect } from "react";
import type { CSSProperties } from "react";
import { Download, Volume2, Sparkles, MessageSquare, ArrowRight, Flame } from "lucide-react";
import {
  getRoastTier,
  getAcademicTitle,
  getSituationalRoast,
  getSavageRoastParagraph,
  type RoastTier,
  type RoastTemplate,
} from "@/lib/roastBank";

type Subject = { name: string; total: number; attended: number; teacher: string };

const TIER_LABELS: Record<RoastTier, string> = {
  critical: "CRITICAL HAZARD",
  very_low: "COOKED BEYOND RECOGNITION",
  borderline: "THE DELULU ZONE",
  safe_low: "BARE MINIMUM",
  good: "LECTURE ADDICT",
  perfect: "ATTENDANCE FINAL BOSS",
};

const TIER_COLORS: Record<RoastTier, { text: string; bg: string; border: string; glow: string }> = {
  critical: {
    text: "#f43f5e", // Crimson
    bg: "rgba(244, 63, 94, 0.12)",
    border: "rgba(244, 63, 94, 0.45)",
    glow: "rgba(244, 63, 94, 0.35)",
  },
  very_low: {
    text: "#f97316", // Bright Orange
    bg: "rgba(249, 115, 22, 0.12)",
    border: "rgba(249, 115, 22, 0.4)",
    glow: "rgba(249, 115, 22, 0.28)",
  },
  borderline: {
    text: "#eab308", // Golden Yellow
    bg: "rgba(234, 179, 8, 0.12)",
    border: "rgba(234, 179, 8, 0.38)",
    glow: "rgba(234, 179, 8, 0.25)",
  },
  safe_low: {
    text: "#84cc16", // Lime Green
    bg: "rgba(132, 204, 22, 0.12)",
    border: "rgba(132, 204, 22, 0.38)",
    glow: "rgba(132, 204, 22, 0.25)",
  },
  good: {
    text: "#10b981", // Emerald
    bg: "rgba(16, 185, 129, 0.12)",
    border: "rgba(16, 185, 129, 0.4)",
    glow: "rgba(16, 185, 129, 0.3)",
  },
  perfect: {
    text: "#06b6d4", // Electric Cyan
    bg: "rgba(6, 182, 212, 0.14)",
    border: "rgba(6, 182, 212, 0.45)",
    glow: "rgba(6, 182, 212, 0.35)",
  },
};

// Verified high-uptime famous Gen-Z meme reaction GIFs + local backups
const TIER_MEMES: Record<RoastTier, { url: string; fallbackText: string; title: string; fallbackUrl?: string }[]> = {
  critical: [
    {
      url: "https://media.giphy.com/media/ObXgWWGHzMlVe/giphy.gif",
      fallbackText: "💀 WALTER WHITE FALLING",
      title: "Semester falling apart in 4K",
      fallbackUrl: "/meme-disaster-girl.jpg",
    },
    {
      url: "https://media.giphy.com/media/OPU6wzx8JrHna/giphy.gif",
      fallbackText: "😭 SOBBING CAT",
      title: "Looking at attendance portal",
      fallbackUrl: "/meme-panik.jpg",
    },
    {
      url: "https://media.giphy.com/media/9M5jK4GXmD5o1irGrF/giphy.gif",
      fallbackText: "🔥 THIS IS FINE",
      title: "Everything is fine (it's not)",
      fallbackUrl: "/khaby-lame.png",
    },
  ],
  very_low: [
    {
      url: "https://media.giphy.com/media/32mC2kXYWCsg0/giphy.gif",
      fallbackText: "😰 SWEATING BULLETS",
      title: "Jordan Peele sweating in 4K",
      fallbackUrl: "/meme-panik.jpg",
    },
    {
      url: "https://media.giphy.com/media/unQ3IJU2RG7DO/giphy.gif",
      fallbackText: "🌳 HOMER BUSHES",
      title: "Bro ghosting the entire department",
      fallbackUrl: "/meme-disaster-girl.jpg",
    },
    {
      url: "https://media.giphy.com/media/ISOckXUybVfQ4/giphy.gif",
      fallbackText: "😫 SPONGEBOB TIRED",
      title: "Fighting for life with a plastic spoon",
      fallbackUrl: "/khaby-lame.png",
    },
  ],
  borderline: [
    {
      url: "https://media.giphy.com/media/WRQBXSCnEFJIuxktnw/giphy.gif",
      fallbackText: "🧮 MATH LADY",
      title: "Calculating if 1 bunk is safe",
      fallbackUrl: "/meme-roll-safe.jpg",
    },
    {
      url: "https://media.giphy.com/media/vKHKDIdvxvN7vTAEOM/giphy.gif",
      fallbackText: "🤲 KHABY LAME",
      title: "Bro could have just shown up",
      fallbackUrl: "/khaby-lame.png",
    },
    {
      url: "https://media.giphy.com/media/kFgzrTt798d2w/giphy.gif",
      fallbackText: "🙅 DRAKE MEME",
      title: "Attending class vs Sleeping in",
      fallbackUrl: "/meme-drake.jpg",
    },
  ],
  safe_low: [
    {
      url: "https://media.giphy.com/media/26ghbWoXv3G6ypo8o/giphy.gif",
      fallbackText: "🤨 THE ROCK SUS",
      title: "Living on 1 safe bunk dangerously",
      fallbackUrl: "/meme-roll-safe.jpg",
    },
    {
      url: "https://media.giphy.com/media/vKHKDIdvxvN7vTAEOM/giphy.gif",
      fallbackText: "🤲 KHABY LAME",
      title: "Calculated jugaad achieved",
      fallbackUrl: "/khaby-lame.png",
    },
    {
      url: "https://media.giphy.com/media/ISOckXUybVfQ4/giphy.gif",
      fallbackText: "😫 BARE MINIMUM",
      title: "Barely crossed the 75% border",
      fallbackUrl: "/bunkrast-mascot.png",
    },
  ],
  good: [
    {
      url: "https://media.giphy.com/media/kwcRp24Wz4lZm/giphy.gif",
      fallbackText: "🎧 PATRICK BATEMAN",
      title: "Walking in completely unbothered",
      fallbackUrl: "/meme-buff-doge.jpg",
    },
    {
      url: "https://media.giphy.com/media/CAYVZA5NRb529kKQUc/giphy.gif",
      fallbackText: "🗿 GIGACHAD",
      title: "Academic weapon unlocked",
      fallbackUrl: "/bunkrast-mascot.png",
    },
    {
      url: "https://media.giphy.com/media/vKHKDIdvxvN7vTAEOM/giphy.gif",
      fallbackText: "🤲 KHABY LAME",
      title: "Safe bunks multimillionaire",
      fallbackUrl: "/khaby-lame.png",
    },
  ],
  perfect: [
    {
      url: "https://media.giphy.com/media/CAYVZA5NRb529kKQUc/giphy.gif",
      fallbackText: "👑 GIGACHAD BOSS",
      title: "Attendance Final Boss",
      fallbackUrl: "/meme-buff-doge.jpg",
    },
    {
      url: "https://media.giphy.com/media/kwcRp24Wz4lZm/giphy.gif",
      fallbackText: "🎧 UNTOUCHABLE",
      title: "Degree already guaranteed",
      fallbackUrl: "/bunkrast-mascot.png",
    },
    {
      url: "https://media.giphy.com/media/vKHKDIdvxvN7vTAEOM/giphy.gif",
      fallbackText: "🤲 KHABY LAME",
      title: "Zero fear of detention",
      fallbackUrl: "/khaby-lame.png",
    },
  ],
};

function playSfx(type?: RoastTemplate["sfx"]) {
  const AudioContextClass =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const master = context.createGain();
  master.gain.setValueAtTime(0.0001, context.currentTime);
  master.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02);
  master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.85);
  master.connect(context.destination);

  const selectedType = type || "vine_boom";
  const tones =
    selectedType === "sad_trombone" || selectedType === "emotional_damage"
      ? [392, 370, 349, 294]
      : selectedType === "airhorn"
      ? [440, 554, 659]
      : selectedType === "halo_choir"
      ? [523, 659, 784, 1046]
      : [160, 95];

  tones.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + index * (tones.length > 2 ? 0.11 : 0.055);
    oscillator.type =
      selectedType === "airhorn" || selectedType === "halo_choir"
        ? "sawtooth"
        : selectedType === "sad_trombone"
        ? "triangle"
        : "square";
    oscillator.frequency.setValueAtTime(frequency, start);
    if (selectedType === "vine_boom" || selectedType === "emotional_damage") {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(34, frequency * 0.32), start + 0.45);
    }
    gain.gain.setValueAtTime(index === 0 ? 0.55 : 0.35, start);
    gain.gain.exponentialRampToValueAtTime(0.01, start + (tones.length > 2 ? 0.16 : 0.54));
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + (tones.length > 2 ? 0.18 : 0.56));
  });
  window.setTimeout(() => void context.close(), 1100);
}

function wrapCanvasText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (context.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export default function RoastStudio({
  subject,
  target,
  pct,
  safe,
  mustAttend,
}: {
  subject: Subject;
  target: number;
  pct: number;
  safe: number;
  mustAttend: number;
}) {
  const tier = subject.total ? getRoastTier(pct, target) : "critical";
  const theme = TIER_COLORS[tier];
  const noHistory = !subject.total;
  const isSafe = !noHistory && pct >= target;

  const [offset, setOffset] = useState(0);
  const [imgError, setImgError] = useState(false);
  const [academicTitle, setAcademicTitle] = useState(() => getAcademicTitle(pct));

  // Reset or change title when subject changes
  useEffect(() => {
    setAcademicTitle(getAcademicTitle(pct));
    setImgError(false);
  }, [subject.name, pct, tier]);

  // Dynamic situational insight
  const situational = getSituationalRoast({
    pct,
    safeBunks: safe,
    mustAttend,
    subject: subject.name,
    total: subject.total,
  });

  // Current trending meme
  const memes = TIER_MEMES[tier] || TIER_MEMES.critical;
  const currentMeme = memes[offset % memes.length]!;

  // Dynamic Savage Roast Paragraph
  const roastParagraph = noHistory
    ? `${subject.name} currently has zero attendance records logged in the system. Drop an official timetable or tap '🤲 Quick Calibrate' to run the numbers and see if you're cooked.`
    : getSavageRoastParagraph(tier, offset, {
        subject: subject.name,
        pct,
        safeBunks: safe,
        mustAttend,
      });

  // Trigger Chill Guy chatbot
  const handleOpenChillGuy = () => {
    window.dispatchEvent(new CustomEvent("open-chill-guy"));
  };

  // Export share story card
  const shareStory = () => {
    const width = 1080;
    const height = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return;

    // Terminal Dark Background with neon gradients
    const bg = context.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#0c0d12");
    bg.addColorStop(0.5, "#13151f");
    bg.addColorStop(1, "#07080b");
    context.fillStyle = bg;
    context.fillRect(0, 0, width, height);

    // Glowing subtle radial mesh
    const rad = context.createRadialGradient(width / 2, 400, 50, width / 2, 400, 600);
    rad.addColorStop(0, theme.glow);
    rad.addColorStop(1, "transparent");
    context.fillStyle = rad;
    context.fillRect(0, 0, width, 1000);

    // Top Brand Tag
    context.fillStyle = theme.text;
    context.font = "800 32px 'Space Grotesk', monospace";
    context.fillText("BUNKANOMICS // CAMPUS ATTENDANCE VERDICT", 80, 120);

    // Academic Title
    context.fillStyle = "#94a3b8";
    context.font = "700 24px 'Space Grotesk', monospace";
    context.fillText(`ACADEMIC TITLE: ${academicTitle}`, 80, 170);

    // Headline badge
    context.fillStyle = "#ffffff";
    context.font = "900 64px 'Inter', sans-serif";
    const statusText = noHistory ? "DATA MISSING" : isSafe ? "SAFE TO GHOST" : "YOU ARE COOKED";
    context.fillText(statusText, 80, 260);

    // Ratio highlight box
    context.fillStyle = "rgba(255,255,255,0.05)";
    context.fillRect(80, 310, 920, 240);
    context.strokeStyle = theme.border;
    context.lineWidth = 3;
    context.strokeRect(80, 310, 920, 240);

    context.fillStyle = theme.text;
    context.font = "900 110px 'Space Grotesk', monospace";
    context.fillText(`${pct.toFixed(1)}%`, 120, 440);

    context.fillStyle = "#94a3b8";
    context.font = "600 32px 'Inter', sans-serif";
    context.fillText(`${subject.name} • ${subject.attended}/${subject.total} classes • Target ${target}%`, 120, 500);

    // Continuous Savage Verdict Paragraph on Canvas
    context.fillStyle = "#f8fafc";
    context.font = "500 40px 'Inter', sans-serif";
    const lines = wrapCanvasText(context, roastParagraph, 920);
    let y = 620;
    for (const line of lines.slice(0, 10)) {
      context.fillText(line, 80, y);
      y += 56;
    }

    // Bottom Stats
    y = 1600;
    context.fillStyle = "#1e293b";
    context.fillRect(80, y, 920, 160);
    context.fillStyle = theme.text;
    context.font = "800 40px 'Space Grotesk', monospace";
    context.fillText(`${safe} SAFE BUNKS BANKED  |  ${mustAttend} CLASSES TO RECOVER`, 120, y + 95);

    context.fillStyle = "#64748b";
    context.font = "600 24px 'Space Grotesk', monospace";
    context.fillText("THE MATH IS EXACT. ZERO MERCY.", 80, 1840);

    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `bunkanomics-${subject.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-verdict.png`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, "image/png");
  };

  return (
    <div className="terminal-verdict-container">
      {/* 1. Main 2-Column Split Hero Card */}
      <article
        className="terminal-roast-card"
        style={
          {
            "--theme-color": theme.text,
            "--theme-bg": theme.bg,
            "--theme-border": theme.border,
            "--theme-glow": theme.glow,
          } as CSSProperties
        }
      >
        <div className="terminal-roast-split">
          {/* Left Side: Trending Meme Reaction Card (Uncropped, Fully Visible) */}
          <div className="terminal-gif-col">
            <div className="terminal-gif-wrapper">
              {!imgError ? (
                <img
                  src={currentMeme.url}
                  alt={currentMeme.fallbackText}
                  className="terminal-reaction-gif"
                  onError={() => setImgError(true)}
                  loading="eager"
                  referrerPolicy="no-referrer"
                  style={{ maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", objectFit: "contain", display: "block" }}
                />
              ) : currentMeme.fallbackUrl ? (
                <img
                  src={currentMeme.fallbackUrl}
                  alt={currentMeme.fallbackText}
                  className="terminal-reaction-gif"
                  loading="eager"
                  style={{ maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto", objectFit: "contain", display: "block" }}
                />
              ) : (
                /* High-contrast Gen-Z Cyber Reaction Badge Fallback */
                <div className="terminal-gif-fallback is-fallback">
                  <div className="terminal-fallback-badge">
                    <span className="terminal-fallback-icon">
                      {tier === "critical"
                        ? "💀"
                        : tier === "very_low"
                        ? "😰"
                        : tier === "borderline"
                        ? "🧮"
                        : tier === "safe_low"
                        ? "☕"
                        : tier === "good"
                        ? "😎"
                        : "🗿"}
                    </span>
                    <span className="terminal-fallback-title">{currentMeme.fallbackText}</span>
                    <div className="terminal-eq-wave">
                      <span className="eq-bar eq-1" />
                      <span className="eq-bar eq-2" />
                      <span className="eq-bar eq-3" />
                      <span className="eq-bar eq-4" />
                    </div>
                  </div>
                </div>
              )}

              <div className="terminal-gif-overlay">
                <span className="terminal-live-badge">
                  <span className="terminal-live-dot" /> {currentMeme.title.toUpperCase()}
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Continuous Savage Gen-Z Verdict Monologue */}
          <div className="terminal-info-col">
            {/* Top Badge Strip + Neon Tilted Stamp */}
            <div className="terminal-header-row">
              <div className="terminal-pill-badge">
                <span className="terminal-pill-tier">{TIER_LABELS[tier]}</span>
                <span className="terminal-pill-sep">•</span>
                <span className="terminal-pill-pct">{pct.toFixed(1)}%</span>
                <span className="terminal-pill-sep">•</span>
                <span className="terminal-pill-title" title="Your Academic Title">
                  👑 {academicTitle}
                </span>
              </div>

              <div className={`terminal-neon-stamp ${isSafe ? "stamp-safe" : "stamp-cooked"}`}>
                {noHistory ? "NEED DATA" : isSafe ? "SAFE TO GHOST" : "YOU ARE COOKED"}
              </div>
            </div>

            {/* Subject Status Banner */}
            <div className="roast-header-bar">
              <div className="roast-header-left">
                <Flame size={15} className="text-amber animate-pulse" />
                <span className="roast-header-title">CAMPUS ATTENDANCE VERDICT // {subject.name.toUpperCase()}</span>
              </div>
              <span className="roast-header-status">
                {noHistory
                  ? "NO LOGS"
                  : isSafe
                  ? `🛡️ ${safe} SAFE BUNK(S)`
                  : `🚨 RECOVER +${mustAttend} CLASSES`}
              </span>
            </div>

            {/* The Big Text Box: Continuous Savage Verdict Paragraph */}
            <div className="savage-roast-paragraph-container">
              <div className="savage-quote-mark open">“</div>
              <p className="savage-roast-body">{roastParagraph}</p>
              <div className="savage-quote-mark close">”</div>

              <div className="savage-chips-row">
                <span className="savage-chip chip-burn">🔥 Campus Verdict</span>
                <span className="savage-chip chip-slang">💀 Brainrot Canon</span>
                <span className="savage-chip chip-math">
                  {isSafe ? `⚡ Margin: ${safe} Class(es)` : `⚠️ Deficit: -${mustAttend} Class(es)`}
                </span>
              </div>
            </div>

            {/* Compact Bottom Action Strip */}
            <div className="terminal-action-strip">
              <button
                className="terminal-pill-btn btn-sfx"
                onClick={() => playSfx("vine_boom")}
                aria-label="Play sound effect"
                title="Play sound effect"
              >
                <Volume2 size={13} /> SFX
              </button>

              <button
                className="terminal-pill-btn btn-share"
                onClick={shareStory}
                aria-label="Export Story Card"
                title="Download Instagram story verdict card"
              >
                <Download size={13} /> Share Card
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* 2. Situational Edge-Case Flash Alert */}
      {situational && (
        <div className="situational-verdict-alert">
          <div className="situational-badge">
            <Sparkles size={13} />
            <span>SITUATIONAL RADAR</span>
          </div>
          <p className="situational-text">{situational}</p>
        </div>
      )}

      {/* 3. Gen-Z Callout pointing to Chill Guy */}
      <div className="chill-cta-banner">
        <div className="chill-cta-left">
          <img src="/bunkrast-mascot.png" alt="Chill Guy Mascot" className="chill-cta-avatar" />
          <div className="chill-cta-text">
            <strong>💀 Attendance giving you anxiety? Ask the Chill Guy in the corner</strong>
            <span>Zero panic, 100% accurate VTU 2022 scheme math, nonchalant advice.</span>
          </div>
        </div>
        <button className="chill-cta-btn" onClick={handleOpenChillGuy} aria-label="Talk to Chill Guy">
          <MessageSquare size={14} />
          <span>Ask Chill Guy (Save Me)</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
