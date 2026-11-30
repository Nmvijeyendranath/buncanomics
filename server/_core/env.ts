// Platform values are read at use time. See the Webdev service/authentication skills.
export const ENV = {
  get appId() { return process.env.MANUS_PROJECT_ID ?? ""; },
  get cookieSecret() { return process.env.MANUS_JWT_SECRET ?? ""; },
  get databaseUrl() { return process.env.DATABASE_URL ?? ""; },
  get oAuthServerUrl() { return process.env.MANUS_OAUTH_API_URL ?? ""; },
  // Preserve the legacy hint when supplied; otherwise roles remain application data.
  get ownerOpenId() { return process.env.OWNER_OPEN_ID ?? ""; },
  get isProduction() { return process.env.NODE_ENV === "production"; },
  get forgeApiUrl() { return process.env.MANUS_API_URL ?? ""; },
  get forgeApiKey() { return process.env.MANUS_API_KEY ?? ""; },
  // A dedicated server-side key may be used for timetable image analysis.
  // If omitted, the existing platform key remains the fallback.
  get timetableAnalysisApiKey() { return process.env.TIMETABLE_ANALYSIS_API_KEY ?? process.env.GROQ_API_KEY ?? process.env.OPENAI_API_KEY ?? process.env.MANUS_API_KEY ?? ""; },
  get timetableAnalysisApiUrl() { return process.env.TIMETABLE_ANALYSIS_API_URL ?? (process.env.GROQ_API_KEY ? "https://api.groq.com/openai/v1" : process.env.TIMETABLE_ANALYSIS_API_KEY || process.env.OPENAI_API_KEY ? "https://api.openai.com" : process.env.MANUS_API_URL ?? ""); },
  get timetableAnalysisModel() { return process.env.TIMETABLE_ANALYSIS_MODEL ?? (process.env.GROQ_API_KEY ? "qwen/qwen3.8-27b" : process.env.TIMETABLE_ANALYSIS_API_KEY || process.env.OPENAI_API_KEY ? "gpt-4o-mini" : "gemini-3.8-flash"); },
  get attendanceApiKey() { return process.env.ATTENDANCE_CHAT_API_KEY ?? process.env.GROQ_API_KEY ?? this.timetableAnalysisApiKey; },
  get attendanceApiUrl() { return process.env.ATTENDANCE_CHAT_API_URL ?? (process.env.GROQ_API_KEY ? "https://api.groq.com/openai/v1" : this.timetableAnalysisApiUrl); },
  get attendanceModel() { return process.env.ATTENDANCE_CHAT_MODEL ?? (process.env.GROQ_API_KEY ? "qwen/qwen3.8-27b" : this.timetableAnalysisModel); },
};
