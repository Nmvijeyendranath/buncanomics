import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import { ENV } from "./_core/env";
import { matchVtuCourse } from "./vtuData";
import {
  castRoomVote,
  createRoom,
  createRoast,
  getRoom,
  getRoomPulse,
  listRoasts,
  reportLecture,
  upvoteRoast,
  getStudentProfile,
  saveStudentProfile,
} from "./db";

const voterKey = z.string().min(8).max(96);
const roomCode = z.string().regex(/^[A-Za-z0-9]{4,8}$/);

const VTU_ABBR_MAP: Record<string, { fullName: string; credits: number; type: "Theory" | "Lab"; ltp: string }> = {
  bda: { fullName: "Big Data Analytics (BDA)", credits: 4, type: "Theory", ltp: "3-0-1" },
  tsa: { fullName: "Time Series Analysis (TSA)", credits: 3, type: "Theory", ltp: "2-1-0" },
  dl: { fullName: "Deep Learning (DL)", credits: 5, type: "Theory", ltp: "4-0-1" },
  otml: { fullName: "Optimization Techniques in Machine Learning (OTML)", credits: 3, type: "Theory", ltp: "3-0-0" },
  pwr: { fullName: "Programming with R (PWR)", credits: 1, type: "Lab", ltp: "0-0-1" },
  sna: { fullName: "Social Network Analysis (SNA)", credits: 2, type: "Lab", ltp: "0-0-2" },
  rm: { fullName: "Research Methodology (RM)", credits: 3, type: "Theory", ltp: "3-0-0" },
  evs: { fullName: "Environmental Studies (EVS)", credits: 1, type: "Theory", ltp: "1-0-0" },
  os: { fullName: "Operating Systems (OS)", credits: 4, type: "Theory", ltp: "3-0-2" },
  dbms: { fullName: "Database Management Systems (DBMS)", credits: 4, type: "Theory", ltp: "3-0-2" },
  cn: { fullName: "Computer Networks (CN)", credits: 4, type: "Theory", ltp: "3-0-2" },
  dsa: { fullName: "Data Structures and Applications (DSA)", credits: 3, type: "Theory", ltp: "3-0-0" },
  daa: { fullName: "Analysis & Design of Algorithms (DAA)", credits: 3, type: "Theory", ltp: "3-0-0" },
  ddco: { fullName: "Digital Design & Computer Organization (DDCO)", credits: 4, type: "Theory", ltp: "3-0-2" },
  sepm: { fullName: "Software Engineering & Project Management (SEPM)", credits: 3, type: "Theory", ltp: "3-0-0" },
  toc: { fullName: "Theory of Computation (TOC)", credits: 4, type: "Theory", ltp: "3-2-0" },
  ml: { fullName: "Machine Learning (ML)", credits: 4, type: "Theory", ltp: "3-0-2" },
  cloud: { fullName: "Cloud Computing (CC)", credits: 4, type: "Theory", ltp: "3-0-2" },
  iot: { fullName: "Internet of Things (IoT)", credits: 4, type: "Theory", ltp: "3-0-2" },
};

function normalizeVtuSubject(s: any) {
  const rawName = String(s.name || "").trim();
  const lower = rawName.toLowerCase();
  const cleanKey = lower.replace(/[^a-z0-9]/g, "");

  // Check abbreviation map first
  const mapped = VTU_ABBR_MAP[lower] || VTU_ABBR_MAP[cleanKey];
  const vtu = matchVtuCourse(rawName);

  let name = rawName;
  if (mapped) {
    name = mapped.fullName;
  } else if (vtu) {
    name = `${vtu.title} (${vtu.code})`;
  }

  // Filter out room numbers if accidentally captured as teacher
  let teacher = String(s.teacher || "TBD").trim();
  if (/^c-?\d+/i.test(teacher) || /^room\s*\d+/i.test(teacher) || /^ai&ds\s*lab/i.test(teacher)) {
    teacher = "Faculty";
  }

  const credits = typeof s.credits === "number" && s.credits > 0
    ? s.credits
    : (mapped?.credits || vtu?.credits || (s.type === "Lab" ? 1 : 3));

  const type = mapped?.type || (vtu?.type === "Lab" ? "Lab" : s.type === "Lab" ? "Lab" : "Theory");
  const creditSource = typeof s.credits === "number" && s.credits > 0 ? s.creditSource : (mapped || vtu ? "printed" : "estimated");

  return {
    ...s,
    name,
    teacher,
    type,
    credits,
    creditSource,
    vtuCode: vtu?.code || mapped?.ltp,
  };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  room: router({
    get: publicProcedure.input(z.object({ code: roomCode })).query(({ input }) => getRoom(input.code)),
    pulse: publicProcedure.input(z.object({ code: roomCode })).query(({ input }) => getRoomPulse(input.code)),
    create: publicProcedure.input(z.object({ code: roomCode, label: z.string().min(2).max(96), nextLecture: z.string().min(2).max(96) })).mutation(({ input }) => createRoom(input.code, input.label, input.nextLecture)),
    vote: publicProcedure.input(z.object({ code: roomCode, voterKey, choice: z.enum(["bunk", "attend", "wait"]) })).mutation(({ input }) => castRoomVote(input.code, input.voterKey, input.choice)),
    report: publicProcedure.input(z.object({ code: roomCode, reporterKey: voterKey, status: z.enum(["cancelled", "on", "unverified"]) })).mutation(({ input }) => reportLecture(input.code, input.reporterKey, input.status)),
  }),
  roastWall: router({
    list: publicProcedure.query(() => listRoasts()),
    create: publicProcedure.input(z.object({ authorName: z.string().min(2).max(32), content: z.string().min(8).max(240), category: z.string().min(2).max(32) })).mutation(({ input }) => createRoast(input.authorName, input.content, input.category)),
    upvote: publicProcedure.input(z.object({ postId: z.number().int().positive(), voterKey })).mutation(({ input }) => upvoteRoast(input.postId, input.voterKey)),
  }),
  profile: router({
    get: publicProcedure.input(z.object({ browserKey: voterKey })).query(({ input }) => getStudentProfile(input.browserKey)),
    save: publicProcedure.input(z.object({
      browserKey: voterKey,
      program: z.string().min(2).max(96),
      semester: z.number().int().min(1).max(12),
      academicYear: z.string().min(2).max(24),
      section: z.string().min(1).max(32),
      totalCredits: z.number().int().min(0).max(400),
      targetMode: z.string().max(16),
      customTarget: z.number().int().min(50).max(95),
      subjectsJson: z.string().max(20000),
    })).mutation(({ input }) => saveStudentProfile(input)),
  }),
  timetable: router({
    status: publicProcedure.query(() => ({ configured: Boolean(ENV.timetableAnalysisApiKey), model: ENV.timetableAnalysisModel })),
    analyze: publicProcedure.input(z.object({
      fileDataUrl: z.string().regex(/^data:(image\/(png|jpeg|jpg|webp)|application\/pdf);base64,/).max(30_000_000),
      fileName: z.string().trim().min(1).max(180),
    })).mutation(async ({ input }) => {
      const isPdf = input.fileDataUrl.startsWith("data:application/pdf;");
      const upload = isPdf
        ? { type: "file" as const, file: { filename: input.fileName.replace(/[^\w.-]+/g, "_").slice(-100), file_data: input.fileDataUrl } }
        : { type: "image_url" as const, image_url: { url: input.fileDataUrl, detail: "high" as const } };
      const result = await invokeLLM({
        apiKey: ENV.timetableAnalysisApiKey,
        apiBaseUrl: ENV.timetableAnalysisApiUrl || undefined,
        model: ENV.timetableAnalysisModel,
        messages: [
          {
            role: "system",
            content: `You are an expert academic timetable and syllabus OCR parser specialized in VTU (Visvesvaraya Technological University) and autonomous engineering college timetables (e.g. BMSCE, RVCE, MSRIT, PES, BIT).

CRITICAL PARSING RULES FOR VTU & INDIAN ENGINEERING TIMETABLES:
1. COURSE LEGEND & FOOTER TABLE:
   - Always look for the Course Legend / Summary Table at the bottom or sides of the document (marked with "Course", "L-T-P", "FIC", "Initials", etc.).
   - This table is the single source of truth for Course Codes, Full Course Names, L-T-P credit breakdowns, and Faculty in Charge (FIC) names!
   - Example from VTU/BMSCE timetables:
     * BDA (3-0-1) -> Big Data Analytics (BDA), Credits = 4, IPCC (Integrated), FIC: Dr. Lakshmishree K
     * TSA (2-1-0) -> Time Series Analysis (TSA), Credits = 3, Theory/Tutorial, FIC: Prof. Sangeetha S
     * DL (4-0-1) -> Deep Learning (DL), Credits = 5, IPCC (Integrated), FIC: Dr. Shruthi K R
     * OTML (3-0-0) -> Optimization Techniques in Machine Learning (OTML), Credits = 3, Theory, FIC: Prof. Hitha S
     * PWR (0-0-1) -> Programming with R (PWR), Credits = 1, Lab, FIC: Prof. Sevanthi P
     * SNA (0-0-2) -> Social Network Analysis (SNA), Credits = 2, Lab, FIC: Prof. Hitha S / Prof. Suman M
     * RM (3-0-0) -> Research Methodology (RM), Credits = 3, Theory (NPTEL)
     * EVS (1-0-0) -> Environmental Studies (EVS), Credits = 1, Theory (MOOCs)

2. EXPAND COURSE ABBREVIATIONS:
   - Always expand cryptic timetable shorthand to standard, readable names:
     * BDA -> Big Data Analytics (BDA)
     * TSA -> Time Series Analysis (TSA)
     * DL -> Deep Learning (DL)
     * OTML -> Optimization Techniques in Machine Learning (OTML)
     * PWR -> Programming with R (PWR)
     * SNA -> Social Network Analysis (SNA)
     * RM -> Research Methodology (RM)
     * EVS -> Environmental Studies (EVS)
     * OS -> Operating Systems (OS)
     * DBMS -> Database Management Systems (DBMS)
     * CN -> Computer Networks (CN)
     * DAA / ADA -> Analysis & Design of Algorithms (DAA)
     * DSA -> Data Structures and Applications (DSA)
     * DDCO -> Digital Design & Computer Organization (DDCO)
     * SEPM / SE -> Software Engineering & Project Management (SEPM)
     * TOC -> Theory of Computation (TOC)

3. L-T-P TO CREDITS FORMULA:
   - Lecture (L) + Tutorial (T) + Practical (P)
   - In VTU scheme: 1 credit per lecture hour, 1 credit per 1-2 tutorial hours, 1 credit per 2 practical lab hours.
   - (3-0-1) = 4 credits; (2-1-0) = 3 credits; (4-0-1) = 5 credits; (3-0-0) = 3 credits; (0-0-1) = 1 credit; (0-0-2) = 2 credits; (1-0-0) = 1 credit.
   - If L-T-P is present in the document, mark creditSource = 'printed'.

4. ROOM NUMBERS & METADATA TO IGNORE:
   - Do NOT treat room numbers (e.g. C-601, C-602, 601, 602, AI&DS Lab) as subjects or faculty!
   - Do NOT treat batch numbers (B1, B2, B3) as teachers or subjects!
   - Do NOT treat "LUNCH BREAK", "TTO", "SIGNATURE OF HOD", "Remedial class" as subjects!
   - Extract real professor names from FIC rows or teacher initials (e.g. Dr. Lakshmishree K, Prof. Sangeetha S, Dr. Shruthi K R, Prof. Hitha S, Prof. Sevanthi P).

5. ATTENDANCE COUNTS:
   - If the file is only a class timetable without individual student attendance tick marks, set attended: 0 and total: 0. The app will prompt the user to calibrate their attendance percentage.
   - Return valid JSON matching the schema.`,
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Read this timetable. Check the weekly grid and especially the Course Legend / Footer Table at the bottom (with Course codes, L-T-P, FIC faculty, and full titles). Return every distinct subject with its expanded name, whether it is Theory or Lab, credits calculated from L-T-P or VTU scheme, creditSource ('printed'), meeting days (Mon, Tue, etc.), scheduled weekly class sessions, and teacher name. Set attended: 0 and total: 0 if it is a class timetable.",
              },
              upload,
            ],
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "timetable_subjects",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              properties: {
                subjects: {
                  type: "array",
                  items: {
                    type: "object",
                    additionalProperties: false,
                    properties: {
                      name: { type: "string" },
                      type: { type: "string", enum: ["Theory", "Lab"] },
                      credits: { type: "integer", minimum: 0 },
                      creditSource: { type: "string", enum: ["printed", "estimated", "unknown"] },
                      weeklyClasses: { type: "integer", minimum: 0 },
                      day: { type: "string" },
                      start: { type: "string" },
                      end: { type: "string" },
                      teacher: { type: "string" },
                      attended: { type: "integer", minimum: 0 },
                      total: { type: "integer", minimum: 0 },
                    },
                    required: ["name", "type", "credits", "creditSource", "weeklyClasses", "day", "start", "end", "teacher", "attended", "total"],
                  },
                },
              },
              required: ["subjects"],
            },
          },
        },
        maxTokens: 4000,
      });
      const content = result.choices[0]?.message?.content;
      const text = typeof content === "string" ? content : Array.isArray(content) ? content.map(part => part.type === "text" ? part.text : "").join("") : "";
      try {
        const parsed = JSON.parse(text) as { subjects?: any[] };
        const rawList = Array.isArray(parsed.subjects) ? parsed.subjects : [];
        const enriched = rawList.map(normalizeVtuSubject);
        return { subjects: enriched };
      } catch {
        throw new Error("The timetable reader returned malformed data. Try a clearer image.");
      }
    }),
  }),
  attendance: router({
    ask: publicProcedure.input(z.object({
      question: z.string().trim().min(1).max(1000),
      target: z.number().min(0).max(100),
      overall: z.number().min(0).max(100),
      subjects: z.array(z.object({
        name: z.string().max(255),
        attended: z.number().min(0),
        total: z.number().min(0),
        teacher: z.string().max(255).optional().default("Faculty"),
      })).max(50),
    })).mutation(async ({ input }) => {
      const subjects = input.subjects.map(subject => ({
        ...subject,
        percentage: subject.total ? Number(((subject.attended / subject.total) * 100).toFixed(1)) : null,
        safeBunks: subject.total && (subject.attended / subject.total) * 100 >= input.target
          ? Math.max(0, Math.floor((subject.attended * 100) / input.target - subject.total)) : 0,
        recoveryClasses: subject.total && (subject.attended / subject.total) * 100 < input.target
          ? Math.max(0, Math.ceil((input.target * subject.total - 100 * subject.attended) / (100 - input.target))) : 0,
      }));

      try {
        const result = await invokeLLM({
          apiKey: ENV.attendanceApiKey,
          apiBaseUrl: ENV.attendanceApiUrl || undefined,
          model: ENV.attendanceModel,
          maxTokens: 350,
          messages: [
            {
              role: "system",
              content: `You are the "Chill Guy" — a nonchalant, unbothered, ultra-chill Gen-Z college dude giving attendance advice under VTU (Visvesvaraya Technological University) 2022 Scheme.

YOUR PERSONA:
- Nonchalant, calm on the outside, lowkey knows all the VTU math.
- You never panic, never shout, but you're brutally honest about the numbers with zero sugarcoating.
- Speak in authentic Gen-Z slang (lowkey, fr fr, no cap, ngl, cooked, it's giving, bestie, bro, wraps, caught in 4k).
- Keep answers concise and punchy (2-4 sentences max). No long lists unless explicitly asked.

VTU 2022 SCHEME ATTENDANCE CANON:
- Standard required threshold is 85% per course.
- Condonation up to 10% (75% to 84%) allowed strictly on medical/valid grounds with condonation fine.
- Below 75% = detained / NSAR (Not Eligible for Semester End Exams) — you cannot sit for VTU theory/practical exams.
- Contact hours: 4-credit Theory = 50 hrs; 4-credit IPCC = 60 hrs (40 theory + 10 lab); 3-credit Theory = 40 hrs; 1-credit Lab = 24 hrs.
- Calculations provided: attended, total, percentage, safe bunks, recovery classes.
- If they're safe: tell them to stay humble and not burn all their safe bunks on a Monday morning.
- If they're cooked: calmly tell them they're fighting for their life and need to attend straight classes before their hall ticket evaporates.`,
            },
            {
              role: "user",
              content: `VTU Scheme Target: ${input.target}%. Overall attendance: ${input.overall.toFixed(1)}%. Subject data: ${JSON.stringify(
                subjects.map(s => ({
                  name: s.name,
                  attended: s.attended,
                  total: s.total,
                  percentage: s.percentage,
                  classesMissed: Math.max(0, s.total - s.attended),
                  safeBunks: s.safeBunks,
                  recoveryClasses: s.recoveryClasses,
                }))
              )}. Student asks: "${input.question}"`,
            },
          ],
        });
        const content = result.choices[0]?.message?.content;
        const answer = typeof content === "string" ? content.trim() : Array.isArray(content) ? content.map(part => part.type === "text" ? part.text : "").join("").trim() : "";
        if (answer) return { answer };
      } catch (err: any) {
        console.warn("LLM attendance ask error, using calculated fallback:", err?.message);
        const worstSubject = subjects.filter(s => s.percentage !== null).sort((a, b) => (a.percentage ?? 0) - (b.percentage ?? 0))[0];
        const safeTotal = subjects.reduce((sum, s) => sum + s.safeBunks, 0);
        const q = input.question.toLowerCase();

        let answer = "";
        if (q.includes("bunk") || q.includes("miss") || q.includes("skip")) {
          if (worstSubject && (worstSubject.percentage ?? 0) < input.target) {
            answer = `look bro, not gonna lie, ${worstSubject.name} is sitting at ${worstSubject.percentage}%. you need ${worstSubject.recoveryClasses} straight classes just to breathe above ${input.target}%. if you bunk this week, your hall ticket is gone fr.`;
          } else {
            answer = `you got ${safeTotal} safe bunks banked across the board, so we chillin'. ${worstSubject ? `${worstSubject.name} is your tightest at ${worstSubject.percentage}%.` : ""} you can slip away once, but stay humble or VTU condonation will humble you.`;
          }
        } else if (q.includes("cpr") || q.includes("danger") || q.includes("worst") || q.includes("help")) {
          if (worstSubject && (worstSubject.percentage ?? 0) < input.target) {
            answer = `${worstSubject.name} is lowkey in the trenches at ${worstSubject.percentage}%. target is ${input.target}%, so you owe the universe ${worstSubject.recoveryClasses} consecutive classes. go pull up tomorrow, no drama.`;
          } else {
            answer = `honestly bro, nobody is cooked right now. overall pulse is ${input.overall.toFixed(1)}%. lowest is ${worstSubject?.name || 'none'} (${worstSubject?.percentage}%). keep this up and you walk into exams completely unbothered.`;
          }
        } else {
          answer = `overall pulse is ${input.overall.toFixed(1)}% against your ${input.target}% target. ${worstSubject ? `${worstSubject.name} is at ${worstSubject.percentage}% (${worstSubject.safeBunks > 0 ? `${worstSubject.safeBunks} safe bunks left` : `needs +${worstSubject.recoveryClasses} classes`}).` : ""} stay relaxed and attend what you need to.`;
        }

        if (err?.message?.includes("credit_balance_exhausted") || err?.message?.includes("insufficient_quota") || err?.message?.includes("429") || err?.message?.includes("rate_limit")) {
          answer += "\n\n🧊 Chill Guy Note: API rate-limited, answered via live VTU attendance math!";
        }
        return { answer };
      }
      return { answer: "log your attendance first, then ask me to audit your plans bro." };
    }),
    generateExcuse: publicProcedure.input(z.object({
      subject: z.string().min(1).max(96),
      teacher: z.string().max(96).optional(),
      style: z.enum(["desi_family", "corporate_formal", "tech_traffic", "unbothered_chill", "medical_emergency"]),
      currentPct: z.number().optional(),
    })).mutation(async ({ input }) => {
      const stylePrompts = {
        desi_family: "an earnest Indian college student writing a respectful, slightly dramatic Desi family emergency excuse to their professor. Mention an urgent family pooja, distant cousin wedding in village, or ancestral land documentation issue. Highly polite with 'Respected Sir/Ma'am'.",
        corporate_formal: "an ultra-formal, professional email excuse as if the college class is a Fortune 500 board meeting. Mention 'prior engagement commitments', 'mitigating scheduling conflicts', and promise to 'review peer documentation asynchronously'.",
        tech_traffic: "a modern engineering student in Bengaluru/metro city dealing with massive metro waterlogging, laptop motherboard explosion, or endless Silk Board traffic jam. Funny, relatable, with technical terminology.",
        unbothered_chill: "the 'Chill Guy' Gen-Z style: relaxed, slightly apologetic but lowkey smooth and humorous. Max 2-3 lines for WhatsApp.",
        medical_emergency: "a formal medical excuse letter mentioning severe acute viral flu/food poisoning, bed rest recommended by physician, and offering to submit the medical certificate as per VTU condonation regulations upon return.",
      };

      const selectedPrompt = stylePrompts[input.style] || stylePrompts.desi_family;

      try {
        const result = await invokeLLM({
          apiKey: ENV.attendanceApiKey,
          apiBaseUrl: ENV.attendanceApiUrl || undefined,
          model: ENV.attendanceModel,
          maxTokens: 250,
          messages: [
            {
              role: "system",
              content: `You generate hilarious yet believable college attendance excuse messages for students to send to professors on WhatsApp or Email. Style: ${selectedPrompt}. Keep it concise (2-4 sentences max), ready to copy-paste. Output ONLY the message text without quotes or meta-commentary.`
            },
            {
              role: "user",
              content: `Generate an excuse message for missing ${input.subject} class taught by ${input.teacher || "Professor"}. Student's current attendance is ${input.currentPct ? input.currentPct.toFixed(1) + "%" : "borderline"}.`
            }
          ]
        });
        const content = result.choices[0]?.message?.content;
        const text = typeof content === "string" ? content.trim() : "";
        if (text) return { excuse: text };
      } catch (err: any) {
        console.warn("LLM excuse error, using fallback template:", err?.message);
      }

      const fallbacks: Record<string, string> = {
        desi_family: `Respected ${input.teacher || "Professor"}, I sincerely regret that I could not attend today's ${input.subject} lecture due to an unavoidable family pooja and urgent domestic obligation at my hometown. I will collect lecture notes from classmates and ensure my attendance remains strictly compliant with university regulations.`,
        corporate_formal: `Dear ${input.teacher || "Professor"}, Please accept this notification regarding my absence from today's ${input.subject} session due to pressing personal contingencies. I will asynchronously review the syllabus topics covered and ensure no disruption to course deliverables.`,
        tech_traffic: `Respected ${input.teacher || "Sir"}, I was en route to college for ${input.subject} but got trapped in a 2-hour traffic standstill and metro signal failure. Sincere apologies for missing the lecture today; I will complete all assigned exercises by tonight.`,
        unbothered_chill: `Hey ${input.teacher || "Prof"}, couldn't pull up to ${input.subject} today due to an unavoidable emergency. I'll get the notes from the class group and catch up on everything before the next slot. Thank you!`,
        medical_emergency: `Respected ${input.teacher || "Professor"}, I am unable to attend today's ${input.subject} lecture as I am suffering from severe viral fever and the doctor has advised strict bed rest. I will submit the official medical fitness certificate to the department upon recovery.`,
      };

      return { excuse: fallbacks[input.style] || fallbacks.desi_family };
    }),
  }),
});

export type AppRouter = typeof appRouter;
