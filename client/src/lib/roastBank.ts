// ============================================================
//  BUNKANOMICS — 6-Tier Gen-Z Brainrot Verdict Engine v2.0
// ============================================================

export type RoastTier =
  | "critical"       // 0–30%
  | "very_low"       // 30–50%
  | "borderline"     // 50–74%
  | "safe_low"       // 75–85%
  | "good"           // 85–95%
  | "perfect";       // 95–100%

export type RoastPersonality =
  | "savage"
  | "brainrot"
  | "sarcastic"
  | "corporate"
  | "villain"
  | "motivational_toxic";

export type RoastTemplate = {
  tag: string;
  headline: string;
  subtext: string;
  memeTemplate: string;
  sfx: "vine_boom" | "airhorn" | "sad_trombone" | "emotional_damage" | "sus_sound" | "bruh" | "halo_choir";
  personality?: RoastPersonality;
};

// ─────────────────────────────────────────────────────────────
// ACADEMIC TITLES per tier (shown as badge)
// ─────────────────────────────────────────────────────────────
export const ACADEMIC_TITLES: Record<RoastTier, string[]> = {
  critical: [
    "THE CAMPUS MYTH",
    "PROFESSIONAL DISAPPEARANCE ACT",
    "GHOST OF SEMESTER PAST",
    "MAJORING IN APPLIED ABSENCE",
    "ATTENDANCE: WITNESS PROTECTION",
  ],
  very_low: [
    "ACADEMIC CRIME LORD",
    "CERTIFIED HALL TICKET HAZARD",
    "CONDONATION SPEEDRUN LEGEND",
    "NEGATIVE ACADEMIC AURA",
    "POKÉMON ABSENCE COLLECTOR",
  ],
  borderline: [
    "THE DELUSION MERCHANT",
    "TEMPORARY UNEXPOSED UNIT",
    "ATTENDANCE JENGA CHAMPION",
    "DUCT TAPE & DELUSION HOLDER",
    "LIVING PAYCHECK TO PAYCHECK (ATTENDANCE)",
  ],
  safe_low: [
    "BARE MINIMUM MERCHANT",
    "CALCULATED JUGAAD ARCHITECT",
    "STRATEGIC ABSENCE MANAGER",
    "THE ATTENDANCE TIGHTROPE WALKER",
    "HALL TICKET PENDING REVIEW",
  ],
  good: [
    "LECTURE ADDICT",
    "SAFE BUNK MULTIMILLIONAIRE",
    "HALL TICKET GUARANTEED UNIT",
    "ACADEMIC BACKBONE OF THE CLASS",
    "FULLY COOKED (IN A GOOD WAY)",
  ],
  perfect: [
    "THE ATTENDANCE FINAL BOSS",
    "HALL TICKET CERTIFIED GOD",
    "ZERO BUNK GIVEN, MAXIMUM RESPECT",
    "FRONT ROW FINAL BOSS",
    "ACADEMIC WEAPON UNLOCKED",
  ],
};

// ─────────────────────────────────────────────────────────────
// 6-TIER ROAST DATABASE
// ─────────────────────────────────────────────────────────────
export const ROAST_DATABASE: Record<RoastTier, RoastTemplate[]> = {

  // ░░░ TIER 1: CRITICAL (0–30%) — ACADEMIC CRIME SCENE ░░░
  critical: [
    { tag: "ACADEMIC CRIME SCENE 🚨", headline: "Bro has a college ID card but no college attendance.", subtext: "Your attendance is lower than my expectations for humanity. {subject}: {pct}%. This is not a bunk. This is ghosting an institution.", memeTemplate: "crying_cat_thumbsup", sfx: "emotional_damage", personality: "savage" },
    { tag: "AIRTIME: ZERO 📡", headline: "Even the security guard has seen you more than your professors.", subtext: "You're not bunking {subject}. You're spiritually present. {pct}% — the portal has started a missing-person report.", memeTemplate: "ishowspeed_panic", sfx: "vine_boom", personality: "brainrot" },
    { tag: "GUEST LECTURER ENERGY 🎤", headline: "At {pct}% in {subject}, you're a guest lecturer in your own classroom.", subtext: "Your attendance certificate would qualify as fiction. Even your shadow stopped following you to college.", memeTemplate: "screaming_cat", sfx: "emotional_damage", personality: "sarcastic" },
    { tag: "SUBSCRIPTION EXPIRED 📵", headline: "You're not a student. You're a subscription that expired.", subtext: "{pct}% in {subject}. Your classroom seat has filed a missing person report. Renew immediately or face academic consequences.", memeTemplate: "this_is_fine_dog", sfx: "sad_trombone", personality: "corporate" },
    { tag: "RUNNING ON AIRPLANE MODE ✈️", headline: "Bro's {subject} attendance is running on airplane mode.", subtext: "Google Maps thinks you've moved out of campus. {pct}% — the professor doesn't mark you absent anymore. They mark you missing.", memeTemplate: "crying_cat_thumbsup", sfx: "sad_trombone", personality: "villain" },
    { tag: "PREMIUM ABSENT PASS 👻", headline: "Bro unlocked the Premium Absent Pass.", subtext: "{pct}% in {subject}. Your timetable is basically a fan fiction. The college has more evidence of your admission than your existence.", memeTemplate: "ishowspeed_panic", sfx: "vine_boom", personality: "brainrot" },
    { tag: "CAMPUS FOLKLORE 🏚️", headline: "You're one more bunk away from becoming campus folklore.", subtext: "{pct}% in {subject} — at this point, your attendance needs CPR. Need {mustAttend} attended classes to reach target. That's not a suggestion.", memeTemplate: "screaming_cat", sfx: "emotional_damage", personality: "savage" },
    { tag: "FAN FICTION TIMETABLE 📋", headline: "Your timetable is a creative writing exercise. {subject}: {pct}%.", subtext: "The professor has officially adopted a new favourite student. Your seat misses you. Attend {mustAttend} straight classes, NOW.", memeTemplate: "this_is_fine_dog", sfx: "vine_boom", personality: "sarcastic" },
    { tag: "CAMPUS MYTH 🌫️", headline: "Seniors tell first years about the {subject} legend who never showed up. That's you.", subtext: "{pct}%. Even ChatGPT can't generate a valid excuse for this level of disappearance. Lock in {mustAttend} straight attendances.", memeTemplate: "crying_cat_thumbsup", sfx: "emotional_damage", personality: "villain" },
    { tag: "WITNESSING PROTECTION PROGRAM 🕵️", headline: "Your attendance has entered witness protection. {subject}: {pct}%.", subtext: "No amount of medical certificates can fix this. Need {mustAttend} consecutive classes to even enter the danger zone.", memeTemplate: "ishowspeed_panic", sfx: "sad_trombone", personality: "corporate" },
    { tag: "DEGREE IN ABSENCE 🎓", headline: "Bro is majoring in Applied Disappearance with a minor in {subject} at {pct}%.", subtext: "Your professors don't mark you absent anymore. They mark you missing. {mustAttend} classes to reach target — start immediately.", memeTemplate: "screaming_cat", sfx: "vine_boom", personality: "brainrot" },
    { tag: "PHANTOM ENROLLMENT 👁️", headline: "The college has more evidence of your admission than your existence. {pct}% in {subject}.", subtext: "You're attending {subject} through spiritual presence. The portal is not impressed. Attend {mustAttend} classes straight.", memeTemplate: "this_is_fine_dog", sfx: "emotional_damage", personality: "savage" },
  ],

  // ░░░ TIER 2: VERY LOW (30–50%) — COOKED BEYOND RECOGNITION ░░░
  very_low: [
    { tag: "PLASTIC SPOON FIGHTER 🥄", headline: "Bro is fighting for his academic life with a plastic spoon. {subject}: {pct}%.", subtext: "Your attendance is on life support. You're not beating the detention allegations. Need {mustAttend} classes to escape this trench.", memeTemplate: "crying_cat_thumbsup", sfx: "sad_trombone", personality: "savage" },
    { tag: "POKÉMON ABSENCES 🃏", headline: "You're collecting absences in {subject} like Pokémon cards. {pct}% and counting.", subtext: "Even ChatGPT can't generate a valid excuse for this. Your attendance is giving unemployment. Attend {mustAttend} classes immediately.", memeTemplate: "ishowspeed_panic", sfx: "vine_boom", personality: "brainrot" },
    { tag: "INTERVENTION REQUIRED 🚨", headline: "You don't need a timetable for {subject}. You need an intervention. {pct}%.", subtext: "The only thing consistent about you is your inconsistency. Your attendance has more red flags than a toxic situationship.", memeTemplate: "screaming_cat", sfx: "emotional_damage", personality: "sarcastic" },
    { tag: "SPEEDRUNNING BANKRUPTCY 📉", headline: "Bro is speedrunning academic bankruptcy. {subject} at {pct}%.", subtext: "Your attendance graph looks like a stock market crash. Need {mustAttend} attended classes to reach target.", memeTemplate: "this_is_fine_dog", sfx: "sad_trombone", personality: "corporate" },
    { tag: "SKIPPING THE FUTURE DLC 🎮", headline: "You're not skipping {subject} lectures. You're skipping your future DLC. {pct}%.", subtext: "The semester is halfway done and so is your academic career. {mustAttend} classes needed. Divine intervention recommended.", memeTemplate: "crying_cat_thumbsup", sfx: "vine_boom", personality: "villain" },
    { tag: "ENTIRE KITCHEN 🍳", headline: "You're not cooked. You're the entire kitchen. {subject}: {pct}%.", subtext: "Even the bunk calculator is scared of your numbers. Attend {mustAttend} straight classes or start practising your apology speech.", memeTemplate: "ishowspeed_panic", sfx: "emotional_damage", personality: "brainrot" },
    { tag: "NEGATIVE AURA 💀", headline: "Bro has negative academic aura. {subject}: {pct}% with {mustAttend} classes needed.", subtext: "Your classroom has become a mythical location. Even the projector forgot your face.", memeTemplate: "screaming_cat", sfx: "sad_trombone", personality: "savage" },
    { tag: "LIFE SUPPORT 🏥", headline: "{subject} attendance at {pct}% is on life support and you're asking to bunk?", subtext: "Your professors have officially given up on your character development. {mustAttend} classes to rescue the hall ticket.", memeTemplate: "this_is_fine_dog", sfx: "vine_boom", personality: "sarcastic" },
    { tag: "ACADEMIC COMEBACK: DIVINE INTERVENTION 🙏", headline: "Your {subject} comeback at {pct}% needs divine intervention.", subtext: "One class won't fix generational attendance damage. {mustAttend} straight classes required. No more negotiating with the universe.", memeTemplate: "crying_cat_thumbsup", sfx: "emotional_damage", personality: "corporate" },
    { tag: "CORPORATE DISAPPOINTMENT 📊", headline: "Your professors have submitted a formal review of your {subject} attendance: {pct}%. Classification: Corporate-Level Disappointment.", subtext: "Recommendation: attend {mustAttend} consecutive classes. No PTO, no excuses, no extensions.", memeTemplate: "ishowspeed_panic", sfx: "sad_trombone", personality: "villain" },
    { tag: "SITUATIONSHIP RED FLAGS 🚩", headline: "Your {subject} attendance at {pct}% has more red flags than a toxic situationship.", subtext: "You need {mustAttend} attended classes. The portal has seen your true colours and is not impressed.", memeTemplate: "screaming_cat", sfx: "vine_boom", personality: "brainrot" },
  ],

  // ░░░ TIER 3: BORDERLINE (50–74%) — THE DELULU ZONE ░░░
  borderline: [
    { tag: "ATTENDANCE JENGA 🃏", headline: "Bro is playing attendance Jenga with their degree. {subject}: {pct}%.", subtext: "One unexpected holiday away from disaster. One more bunk and it's curtains. Need {mustAttend} classes to reach safe zone.", memeTemplate: "sweating_peele", sfx: "sus_sound", personality: "savage" },
    { tag: "TEMPORARILY UNEXPOSED 🕶️", headline: "You're not safe. You're just temporarily unexposed. {subject}: {pct}%.", subtext: "Your {subject} attendance is held together by duct tape and delusion. {mustAttend} classes to get to safety. Don't delude yourself.", memeTemplate: "math_lady_chaos", sfx: "vine_boom", personality: "sarcastic" },
    { tag: "PAYCHECK TO PAYCHECK 💸", headline: "Living attendance paycheck to paycheck in {subject}. {pct}% and barely surviving.", subtext: "One professor's mood swing away from detention. Need {mustAttend} classes. The maths is not in your favour, bestie.", memeTemplate: "sweating_peele", sfx: "sus_sound", personality: "brainrot" },
    { tag: "CONDONATION PENDING ⏳", headline: "You're applying for a government scheme called Condonation. Proof: {subject} at {pct}%.", subtext: "Need {mustAttend} attended classes to reach safety. Put the confidence down and pick up the attendance register.", memeTemplate: "math_lady_chaos", sfx: "sad_trombone", personality: "corporate" },
    { tag: "DELULU ENERGY ✨", headline: "Telling everyone you're 'basically fine' at {pct}% in {subject}. The delusion is real.", subtext: "Your attendance is a house of cards in a room with fans on. {mustAttend} classes needed. The portal knows the truth.", memeTemplate: "sweating_peele", sfx: "vine_boom", personality: "villain" },
    { tag: "CURTAINS INCOMING 🎭", headline: "You say 'one more won't hurt' at {pct}% in {subject}. Sir, the curtains are already on fire.", subtext: "Every bunk from this point is a calculated gamble with your hall ticket. Attend {mustAttend} classes to get to safety.", memeTemplate: "math_lady_chaos", sfx: "sus_sound", personality: "brainrot" },
    { tag: "TEETERING ON THE EDGE 🏄", headline: "Bro is surfing the edge of academic disaster. {subject}: {pct}%.", subtext: "Needs {mustAttend} classes to get to 75%. One bad week and the hall ticket gets denied. Wake up, bestie.", memeTemplate: "sweating_peele", sfx: "vine_boom", personality: "savage" },
    { tag: "VIBE-BASED STRATEGY 🎲", headline: "Using vibes to navigate {subject} at {pct}%. Bold and frankly terrifying strategy.", subtext: "Need {mustAttend} attended classes to reach target. Vibes are not a valid attendance strategy in the VTU portal.", memeTemplate: "math_lady_chaos", sfx: "sus_sound", personality: "sarcastic" },
    { tag: "THE MATH ISN'T MATHING 🔢", headline: "The math isn't mathing for {subject} at {pct}%. You need {mustAttend} to even sniff safety.", subtext: "You're not safe. You're one cancelled holiday from panic mode. Wake up before the portal sends you a final notice.", memeTemplate: "sweating_peele", sfx: "vine_boom", personality: "corporate" },
    { tag: "DELUSIONALLY CONFIDENT 🦁", headline: "The confidence of a 95% student walking into {subject} at {pct}% is unmatched and illegal.", subtext: "{mustAttend} classes to reach safe zone. The overconfidence is noted and will not be tolerated by the VTU portal.", memeTemplate: "math_lady_chaos", sfx: "sus_sound", personality: "villain" },
  ],

  // ░░░ TIER 4: SAFE LOW (75–85%) — BARE MINIMUM MERCHANT ░░░
  safe_low: [
    { tag: "CALCULATED JUGAAD 🧠", headline: "{pct}% in {subject}: {safeBunks} safe bunk(s) banked. One rainy morning and it's over.", subtext: "25 din mein attendance double karne ki scheme mat dhoondh. The math has already seen your search history.", memeTemplate: "hera_pheri_math", sfx: "sus_sound", personality: "sarcastic" },
    { tag: "THIN LINE SURVIVOR 🕸️", headline: "{pct}% in {subject}. Walking a thinner line than college Wi-Fi bandwidth.", subtext: "You can skip {safeBunks} more class(es). After that, the gulag is a faculty meeting. Use wisely.", memeTemplate: "sweating_peele", sfx: "vine_boom", personality: "savage" },
    { tag: "FREE TRIAL LUCK 🎰", headline: "{subject}: {pct}%. You may skip {safeBunks} class(es), but your luck is on a free trial.", subtext: "Renew the subscription by attending the next one. The fine print is attendance policy, not vibes.", memeTemplate: "math_lady_chaos", sfx: "sus_sound", personality: "brainrot" },
    { tag: "ABBA NAHI MANENGE 👨‍👦", headline: "{pct}% in {subject}. You are safe to bunk {safeBunks} time(s), pending parental audit.", subtext: "If your dad asks, this was a strategic rest day. If the portal asks, show up next time.", memeTemplate: "sweating_peele", sfx: "sus_sound", personality: "villain" },
    { tag: "PERFECTLY BALANCED ⚖️", headline: "Thanos couldn't balance {subject} at {pct}% any closer to the edge.", subtext: "{safeBunks} safe bunk(s) left before your hall ticket gets snapped. Infinity Bunk is real and you're 1 away.", memeTemplate: "hera_pheri_math", sfx: "sus_sound", personality: "sarcastic" },
    { tag: "STONKS (BARELY) 📈", headline: "{pct}% in {subject} — thinner margin than your phone battery at 1%.", subtext: "You have {safeBunks} safe bunk(s). Use wisely, professor of bad decisions.", memeTemplate: "sweating_peele", sfx: "sus_sound", personality: "corporate" },
    { tag: "SWEATING BULLETS 💦", headline: "One rainy morning and this {pct}% {subject} empire collapses.", subtext: "{safeBunks} skip(s) left, then straight to the trenches. Sleep with one eye open.", memeTemplate: "math_lady_chaos", sfx: "vine_boom", personality: "savage" },
    { tag: "CHILL GUY ENERGY 🐕", headline: "{pct}% in {subject}. Chill guy who likes sleeping meets attendance policy.",  subtext: "Buffer remaining: {safeBunks} class(es). Don't turn a free pass into a personality trait.", memeTemplate: "hera_pheri_math", sfx: "sus_sound", personality: "brainrot" },
    { tag: "RUBBER BAND STRATEGY 🪢", headline: "Stretching {subject} to {pct}% like a rubber band. {safeBunks} skips before it snaps.", subtext: "Every bunk from here on is a calculated flex. No more yolo decisions, strategist.", memeTemplate: "sweating_peele", sfx: "sus_sound", personality: "villain" },
  ],

  // ░░░ TIER 5: GOOD (85–95%) — LECTURE ADDICT ░░░
  good: [
    { tag: "SAFE BUNK MILLIONAIRE 💰", headline: "{pct}% in {subject}? Bro has {safeBunks} safe bunks BANKED. Living rent free in the safety zone.", subtext: "You're one of the few people here who could actually afford to disappear for a week. Use the privilege wisely.", memeTemplate: "gigachad_cat", sfx: "airhorn", personality: "savage" },
    { tag: "ATTENDANCE FLEXER 💪", headline: "{pct}% in {subject}. The class average cries while you sleep.", subtext: "{safeBunks} safe bunks available. Touch grass. You've earned it. The portal will be fine without you for a day.", memeTemplate: "smug_cat", sfx: "halo_choir", personality: "brainrot" },
    { tag: "FRONT ROW FINAL BOSS 🏆", headline: "Gordon Ramsay himself couldn't find a flaw in {pct}% {subject} attendance.", subtext: "Front-row final boss. Even the projector knows your full name. {safeBunks} calculated skips available. Use one.", memeTemplate: "gigachad_cat", sfx: "halo_choir", personality: "sarcastic" },
    { tag: "SUFFERING FROM SUCCESS 🎖️", headline: "{pct}% in {subject}? Carrying the class average must be exhausting.", subtext: "You can skip {safeBunks} classes in {subject} and still stay safe. Use the cheat code, nerd.", memeTemplate: "smug_cat", sfx: "airhorn", personality: "corporate" },
    { tag: "AURA: +10,000 ⚡", headline: "Bro shows up to {subject} just for the love of the game. {pct}% is insane.", subtext: "Zero detention risk. {safeBunks} safe bunks in the vault. Touch some grass immediately.", memeTemplate: "gigachad_cat", sfx: "vine_boom", personality: "villain" },
    { tag: "BUILT DIFFERENT 🗿", headline: "Alarm goes off at 7 AM and this {pct}% {subject} menace actually gets up.", subtext: "Safe bunks available: {safeBunks}. Use one before your friends start charging you attendance tax.", memeTemplate: "smug_cat", sfx: "vine_boom", personality: "motivational_toxic" },
    { tag: "CERTIFIED HALL TICKET 🎫", headline: "{pct}% in {subject}. Hall ticket is not just granted — it's GUARANTEED.", subtext: "{safeBunks} strategic skips available. You've unlocked the rare 'actually prepared' achievement.", memeTemplate: "gigachad_cat", sfx: "halo_choir", personality: "savage" },
    { tag: "HOD'S NOTIFICATION 🔔", headline: "{pct}% in {subject}?! Bro has more campus appearances than the fest DJ.", subtext: "{safeBunks} safe bunks in your pocket. Use one before your friends start calling you class rep.", memeTemplate: "smug_cat", sfx: "airhorn", personality: "brainrot" },
  ],

  // ░░░ TIER 6: PERFECT (95–100%) — ATTENDANCE FINAL BOSS ░░░
  perfect: [
    { tag: "NAH, I'D ATTEND 🤞", headline: "{pct}% in {subject}?! Bro looked at an 8 AM lecture and said 'Nah, I'd win.'", subtext: "{safeBunks} safe bunks banked. Take a day off before the professor puts you on payroll.", memeTemplate: "gojo_nah_id_win", sfx: "halo_choir", personality: "savage" },
    { tag: "NOTES APP LEGEND 📓", headline: "{pct}% in {subject}. Your notes have a notes app. Your notes app has a backup.", subtext: "You can miss {safeBunks} class(es) and still hold the line. Please develop one unserious hobby.", memeTemplate: "gigachad_cat", sfx: "halo_choir", personality: "sarcastic" },
    { tag: "PADHAI PAGLU 📚", headline: "{pct}% in {subject}?! Bro is trying to unlock the secret HOD achievement.", subtext: "You have {safeBunks} safe bunks banked. Use one before your friends disown you for loving an 8 AM lecture.", memeTemplate: "smug_cat", sfx: "halo_choir", personality: "brainrot" },
    { tag: "ATTENDANCE DEITY 🌟", headline: "100% attendance in {subject}. The professor has started calling you by first name. You are the class.", subtext: "The classroom bench has claimed you as a dependent. Take a day off. The institution will survive.", memeTemplate: "gigachad_cat", sfx: "airhorn", personality: "villain" },
    { tag: "ACADEMIC FINAL BOSS 👑", headline: "Built different. {pct}% in {subject} is not attendance. It's a lifestyle, a commitment, a flex.", subtext: "{safeBunks} strategic skips available. You've unlocked: Exam Immunity Mode.", memeTemplate: "smug_cat", sfx: "halo_choir", personality: "motivational_toxic" },
    { tag: "ZERO BUNK GIVEN 🫡", headline: "Every single day. Every single lecture. {pct}% in {subject}. This is the way.", subtext: "The portal sends you appreciation notifications. {safeBunks} safe bunks saved up. Respect 🫡", memeTemplate: "gigachad_cat", sfx: "halo_choir", personality: "corporate" },
  ],
};

// ─────────────────────────────────────────────────────────────
// DYNAMIC / SITUATIONAL ROASTS (computed from live data)
// ─────────────────────────────────────────────────────────────
export function getSituationalRoast(params: {
  pct: number;
  safeBunks: number;
  mustAttend: number;
  subject: string;
  total: number;
}): string | null {
  const { pct, safeBunks, mustAttend, subject, total } = params;

  if (total === 0) return `${subject} has zero classes logged. The portal is as empty as your effort.`;
  if (pct === 100) return `100% in ${subject}. Bro doesn't skip. Bro transcends.`;
  if (pct === 0) return `0% in ${subject}. This is not attendance. This is an enrollment confirmation.`;
  if (safeBunks === 0 && pct >= 75) return `${subject} at ${pct.toFixed(1)}% — zero bunks left. You're in debt to the classroom.`;
  if (safeBunks === 1 && pct >= 75) return `One bunk left in ${subject}. Use it like your last life in Mario.`;
  if (Math.abs(pct - 74.9) < 0.5) return `${pct.toFixed(1)}% in ${subject}. You're living at the knife's edge of 75%. The portal is judging you.`;
  if (Math.abs(pct - 75) < 0.5) return `Exactly 75% in ${subject}. Zero margin. One bunk and you're cooked. The math is merciless.`;
  if (mustAttend >= 10) return `${mustAttend} consecutive classes to recover ${subject}. That's basically a full week of showing up. Start today.`;

  return null;
}

// ─────────────────────────────────────────────────────────────
// NOTIFICATION-STYLE SHORT MESSAGES (for toasts / alerts)
// ─────────────────────────────────────────────────────────────
export const NOTIFICATION_ROASTS: Record<RoastTier, string[]> = {
  critical: [
    "🚨 Hall ticket threat level: CRITICAL",
    "👻 Attendance has entered witness protection",
    "📉 Bro is speedrunning academic expulsion",
    "💀 The portal has stopped recognising your name",
  ],
  very_low: [
    "⚠️ Academic life support activated",
    "🃏 Collecting absences like Pokémon cards",
    "📛 Condonation form incoming",
    "🩴 Emotional damage confirmed",
  ],
  borderline: [
    "⏳ One bunk away from disaster",
    "🎲 Attendance Jenga: very much ongoing",
    "🕶️ Temporarily unexposed. For now.",
    "💸 Living attendance paycheck to paycheck",
  ],
  safe_low: [
    "🧠 Calculated jugaad in progress",
    "⚖️ Hall ticket: pending",
    "🎰 Luck on free trial. Use wisely.",
    "💦 One rainy morning from disaster",
  ],
  good: [
    "💰 Safe bunk millionaire vibes",
    "🏆 Hall ticket: guaranteed",
    "⚡ Carrying the class average",
    "🎖️ Lecture addict status confirmed",
  ],
  perfect: [
    "👑 Attendance final boss unlocked",
    "🫡 Zero bunk given, maximum respect",
    "🌟 Portal sends appreciation notifications",
    "🤞 Nah, I'd attend",
  ],
};

// ─────────────────────────────────────────────────────────────
// BRAINROT SPECIAL POOL (random sprinkle)
// ─────────────────────────────────────────────────────────────
export const BRAINROT_POOL = [
  "Real sigma attendance grindset.",
  "Bro has no choice but to attend. The maths said so.",
  "Bombardino crocodilo but make it attendance.",
  "Tralalero tralala in the classroom every day.",
  "No cap, the portal has receipts.",
  "The delusion is REAL and so is the detention.",
  "Main character? Wrong genre. This is a documentary.",
  "Skibidi toilet? No. Skibidi attendance portal.",
  "Brain: sleeping. Hall ticket: in danger.",
  "Rizz: 0. Attendance: also 0. Correlation? Yes.",
];

// ─────────────────────────────────────────────────────────────
// SAVAGE GEN-Z ROAST PARAGRAPHS DATABASE (Continuous Monologue)
// ─────────────────────────────────────────────────────────────
export const SAVAGE_ROAST_PARAGRAPHS: Record<RoastTier, string[]> = {
  critical: [
    "Bro has an active college ID card but zero physical presence in the institution. You're out here attending {subject} through pure spiritual telepathy while your classroom seat has already filed an FIR missing persons report with the campus police. The semester is halfway cooked and you're speedrunning academic bankruptcy with negative aura points. Your attendance certificate literally qualifies as mythological fiction, and Google Maps thinks you moved out of the state. At {pct}%, you're not even a student anymore, you're an expired subscription. You owe the university {mustAttend} consecutive classes before your hall ticket enters witness protection.",
    "At {pct}% in {subject}, you're officially a guest lecturer in your own classroom. Even the security guard at the gate has seen your face more often than your professor. Your shadow stopped following you to lectures three weeks ago because it was embarrassed of your attendance record. Bro unlocked the Premium Absent Pass and treats the syllabus like optional background lore. You need {mustAttend} straight attendances just to get out of the academic crime scene. Stop ghosting the institution, bestie.",
    "The college has more evidence of your admission than your physical existence. You're attending {subject} strictly through astral projection and vibes. At {pct}%, your attendance needs immediate CPR and a defibrillator. Seniors are going to tell first-year batches mythological folklore about the legend who never showed up to class. You owe the universe {mustAttend} straight attendances before your exam hall ticket evaporates into thin air.",
  ],
  very_low: [
    "Bro is out here fighting for his academic life with a plastic spoon. Your attendance in {subject} is sitting at {pct}%, which has more red flags than a toxic situationship. You're collecting absences like Pokémon cards, thinking one random Monday morning appearance will fix generational attendance damage. The classroom has officially become a mythical DLC location that you haven't unlocked yet. Even ChatGPT couldn't hallucinate a valid medical certificate that beats these detention allegations. You're not just cooked, bro, you're the entire kitchen. You need {mustAttend} straight classes immediately.",
    "Your professors have submitted a formal review of your {subject} attendance: Corporate-Level Disappointment. At {pct}%, your attendance graph looks like a crypto rug pull in slow motion. The only thing consistent about your college journey is your inconsistency. You're not skipping lectures, you're skipping your future career milestones. Need {mustAttend} consecutive attendances or start practicing your apology speech for the HOD.",
    "Bro has negative academic aura right now. Sitting at {pct}% in {subject}, even the bunk calculator is scared of your numbers. You don't need a timetable, you need a full intervention from your family and friends. One more unexcused sleep-in and your hall ticket is getting exported straight to detention. Lock in {mustAttend} straight classes before VTU portal shuts the door permanently.",
  ],
  borderline: [
    "Bro is living attendance paycheck to paycheck and genuinely believes he's safe. At {pct}% in {subject}, your academic survival is held together by pure delusion, double-sided duct tape, and prayer. You're playing high-stakes attendance Jenga with your degree—one unexpected viral fever or one rainy morning and the entire house of cards collapses. The 75% VTU threshold is looking at you like an Elden Ring final boss. You're one professor's bad mood away from the condonation gulag. Stop doing mathematical gymnastics to justify sleeping through first period and attend {mustAttend} straight classes.",
    "You're not safe, bro. You're just temporarily unexposed. Sitting at {pct}% in {subject}, your attendance is giving situationship: technically alive, but emotionally unstable. Bro is doing Olympic-level mental gymnastics convincing himself that 'condonation forms are cheap anyway'. Need {mustAttend} attended classes to enter the actual green zone. Put down the confidence and pick up your college bag tomorrow.",
    "The margin of error in {subject} is smaller than your patience for 8:30 AM lectures. At {pct}%, you are balancing your degree like India's economy. One more casual bunk and it's curtains for your semester end exams. Stop betting your academic career on whether the professor takes attendance at the beginning or end of class. Lock in {mustAttend} classes.",
  ],
  safe_low: [
    "Bro unlocked 75% and immediately got dangerously comfortable. At {pct}% in {subject}, you're walking a thinner tightrope than college Wi-Fi bandwidth during placement season. You've got {safeBunks} safe bunk(s) banked, but your margin of error is smaller than your phone battery at 1%. You're academically employed but emotionally retired. Don't burn your only lifeline on a random Tuesday nap or VTU condonation will humble you in 4K. Protect that {pct}% like your life depends on it.",
    "Congratulations on meeting the absolute bare minimum, want a trophy? At {pct}% in {subject}, you have {safeBunks} safe bunk(s) left. You are basically living on a free trial of academic safety. One surprise faculty meeting or one rescheduled class and you slip right into the danger zone. Use your {safeBunks} bunk(s) wisely, professor of bad decisions.",
    "Thanos couldn't balance your {subject} attendance closer to the edge than {pct}%. You're surviving on calculated jugaad and pure luck. You have {safeBunks} bunk(s) banked before your hall ticket gets snapped out of existence. Don't let your inner demon convince you to sleep in tomorrow morning.",
  ],
  good: [
    "Bro is out here acting like a certified academic weapon. Sitting pretty at {pct}% in {subject} with {safeBunks} safe bunks banked, you're a high-roller in a classroom full of desperate gamblers. The professor looks at you and sees the chosen one who carries the class average. While your classmates are writing dramatic essays to the HOD, you can casually ghost class for a week and still walk into exams completely unbothered. Respect the grind.",
    "Safe bunk multimillionaire vibes in {subject}. At {pct}%, you've got {safeBunks} safe classes to skip without breaking a sweat. Your attendance record is so clean the portal probably sends you thank-you letters. You're academically secure, emotionally stable, and your hall ticket is guaranteed.",
    "You have unlocked academic immunity in {subject}. At {pct}%, you are the pillar holding up the department's pass percentage. You have {safeBunks} bunks in the bank—feel free to take a tactical mental health day without checking the portal every ten minutes.",
  ],
  perfect: [
    "Bro is the Attendance Final Boss. At {pct}% in {subject}, you have attended more classes than the actual professor. You probably remind the teacher about assignments and arrive before the classroom doors are even unlocked. Bro has infinite academic aura, zero fear of detention, and {safeBunks} safe bunks to burn whenever you feel like going into hibernation. The university should honestly just print your degree right now. Go touch some grass, you've beaten the syllabus.",
    "Certified Front Row Demon. 95%+ attendance in {subject}? Bro never caught a cold, never missed a bus, and never felt tiredness in his life. You have {safeBunks} safe bunks and an unshakeable academic legacy. Your professors consider you a personal friend at this point.",
    "Zero bunks given, maximum respect unlocked. At {pct}% in {subject}, your hall ticket is engraved in platinum. You can sleep through the next {safeBunks} classes and still graduate with honors. Ultimate academic weapon.",
  ],
};

export function getSavageRoastParagraph(
  tier: RoastTier,
  index: number,
  values: { subject: string; pct: number; safeBunks: number; mustAttend: number }
): string {
  const pool = SAVAGE_ROAST_PARAGRAPHS[tier] || SAVAGE_ROAST_PARAGRAPHS.borderline;
  const raw = pool[((index % pool.length) + pool.length) % pool.length]!;
  return raw
    .replaceAll("{subject}", values.subject)
    .replaceAll("{pct}", values.pct.toFixed(1))
    .replaceAll("{safeBunks}", String(values.safeBunks))
    .replaceAll("{mustAttend}", String(values.mustAttend));
}

// ─────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────
export function getRoastTier(pct: number, _target: number): RoastTier {
  if (pct >= 95) return "perfect";
  if (pct >= 85) return "good";
  if (pct >= 75) return "safe_low";
  if (pct >= 50) return "borderline";
  if (pct >= 30) return "very_low";
  return "critical";
}

export function getAcademicTitle(pct: number): string {
  const tier = getRoastTier(pct, 75);
  const titles = ACADEMIC_TITLES[tier];
  return titles[Math.floor(Math.random() * titles.length)] ?? titles[0]!;
}

export function getRoast(tier: RoastTier, index: number): RoastTemplate {
  const templates = ROAST_DATABASE[tier];
  return templates[((index % templates.length) + templates.length) % templates.length]!;
}

/** Pick N unique roasts from a tier (wraps around if pool smaller than N) */
export function pickRoasts(tier: RoastTier, offset: number, count = 5): RoastTemplate[] {
  const pool = ROAST_DATABASE[tier];
  const result: RoastTemplate[] = [];
  for (let i = 0; i < count; i++) {
    result.push(pool[((offset + i) % pool.length + pool.length) % pool.length]!);
  }
  return result;
}

export function fillRoast(values: { pct: string; subject: string; safeBunks: number; mustAttend: number }) {
  return (text: string) =>
    text
      .replaceAll("{pct}", values.pct)
      .replaceAll("{subject}", values.subject)
      .replaceAll("{safeBunks}", String(values.safeBunks))
      .replaceAll("{mustAttend}", String(values.mustAttend));
}

export function getRandomBrainrot(): string {
  return BRAINROT_POOL[Math.floor(Math.random() * BRAINROT_POOL.length)] ?? BRAINROT_POOL[0]!;
}

export function getNotificationRoast(tier: RoastTier): string {
  const pool = NOTIFICATION_ROASTS[tier];
  return pool[Math.floor(Math.random() * pool.length)] ?? pool[0]!;
}
