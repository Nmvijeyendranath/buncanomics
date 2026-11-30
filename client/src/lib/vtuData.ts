/**
 * Official VTU 2022 Scheme Curriculum Database (Client-Side)
 * B.E. Computer Science & Engineering (and common core branches)
 * Contact hours, credits, and class calculations according to VTU regulations.
 */

export type VtuCourseType = "Theory" | "IPCC" | "Lab" | "Project" | "Skill" | "Internship" | "Non-Credit";

export interface VtuCourse {
  code: string;
  title: string;
  aliases: string[];
  ltp: string;
  credits: number;
  contactHours: number;
  theoryHours?: number;
  labHoursOrSessions?: number;
  type: VtuCourseType;
  semester: number;
  cycle?: "Physics" | "Chemistry";
}

export const VTU_CONTACT_HOUR_RULES = {
  fourCreditTheory: { credits: 4, hours: 50, desc: "50 hours (40 Theory + 10 Tutorial, or 50 Lectures)" },
  fourCreditIPCC: { credits: 4, hours: 60, desc: "60 hours (40 Theory + 10 Lab sessions / 20-24 Lab hours)" },
  threeCreditTheory: { credits: 3, hours: 40, desc: "40 classes / contact hours" },
  twoCreditTheory: { credits: 2, hours: 25, desc: "25 classes / contact hours" },
  oneCreditTheorySkill: { credits: 1, hours: 15, desc: "15 classes / contact hours" },
  oneCreditLab: { credits: 1, hours: 24, desc: "10-12 lab sessions (~20-24 lab contact hours)" },
};

export const VTU_COURSE_CATALOG: VtuCourse[] = [
  // Physics Cycle
  { code: "BMATS101", title: "Mathematics-I for CSE Stream", aliases: ["maths 1", "math 1", "m1"], ltp: "3-2-0", credits: 4, contactHours: 50, theoryHours: 40, type: "Theory", semester: 1, cycle: "Physics" },
  { code: "BPHYS102", title: "Applied Physics for CSE Stream", aliases: ["physics", "engineering physics", "phy"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 1, cycle: "Physics" },
  { code: "BPOPS103", title: "Principles of Programming Using C", aliases: ["c programming", "popc", "programming in c", "c language", "pops"], ltp: "2-0-2", credits: 3, contactHours: 50, theoryHours: 25, labHoursOrSessions: 12, type: "IPCC", semester: 1, cycle: "Physics" },
  { code: "BESCK104x", title: "Engineering Science Course-I", aliases: ["basic electrical", "basic electronics", "bee", "esc1"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 1, cycle: "Physics" },
  { code: "BETCK105x", title: "Emerging Technology Course-I", aliases: ["cyber security", "iot", "etc1", "emerging technology"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 1, cycle: "Physics" },
  { code: "BENGK106", title: "Communicative English", aliases: ["english", "communicative english"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Skill", semester: 1, cycle: "Physics" },
  { code: "BKSKK107", title: "Samskrutika Kannada / Balake Kannada", aliases: ["kannada", "balake kannada", "samskrutika kannada"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Theory", semester: 1, cycle: "Physics" },
  { code: "BICOK107", title: "Indian Constitution", aliases: ["constitution of india", "cip", "indian constitution"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Theory", semester: 1, cycle: "Physics" },
  { code: "BIDTK158", title: "Innovation and Design Thinking", aliases: ["idt", "design thinking"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Skill", semester: 1, cycle: "Physics" },

  // Chemistry Cycle
  { code: "BMATS201", title: "Mathematics-II for CSE Stream", aliases: ["maths 2", "math 2", "m2"], ltp: "3-2-0", credits: 4, contactHours: 50, theoryHours: 40, type: "Theory", semester: 2, cycle: "Chemistry" },
  { code: "BCHES202", title: "Applied Chemistry for CSE Stream", aliases: ["chemistry", "applied chemistry", "chem"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 2, cycle: "Chemistry" },
  { code: "BCEDK203", title: "Computer-Aided Engineering Drawing (CAED)", aliases: ["caed", "engineering drawing", "drawing"], ltp: "2-0-2", credits: 3, contactHours: 50, theoryHours: 25, labHoursOrSessions: 12, type: "IPCC", semester: 2, cycle: "Chemistry" },
  { code: "BESCK204x", title: "Engineering Science Course-II", aliases: ["basic mechanical", "basic civil", "esc2"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 2, cycle: "Chemistry" },
  { code: "BPLCK205x", title: "Programming Language Course (Python/Java/C++)", aliases: ["python", "plc", "java programming", "c++"], ltp: "2-0-2", credits: 3, contactHours: 50, theoryHours: 25, labHoursOrSessions: 12, type: "IPCC", semester: 2, cycle: "Chemistry" },
  { code: "BPWSK206", title: "Professional Writing Skills in English", aliases: ["professional writing", "pws"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Skill", semester: 2, cycle: "Chemistry" },
  { code: "BSFHK258", title: "Scientific Foundations of Health", aliases: ["sfh", "health"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Skill", semester: 2, cycle: "Chemistry" },

  // Semester 3
  { code: "BCS301", title: "Mathematics for Computer Science", aliases: ["maths 3", "m3", "math for cs", "bcs301"], ltp: "3-2-0", credits: 4, contactHours: 60, theoryHours: 40, type: "Theory", semester: 3 },
  { code: "BCS302", title: "Digital Design & Computer Organization", aliases: ["ddco", "co", "computer organization", "bcs302"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 3 },
  { code: "BCS303", title: "Operating Systems", aliases: ["os", "operating system", "operating systems", "bcs303"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 3 },
  { code: "BCS304", title: "Data Structures and Applications", aliases: ["dsa", "data structures", "bcs304"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 3 },
  { code: "BCSL305", title: "Data Structures Lab", aliases: ["dsa lab", "data structures lab", "bcsl305", "ds lab"], ltp: "0-0-2", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Lab", semester: 3 },
  { code: "BCS306x", title: "Object Oriented Programming with Java/C++", aliases: ["oops", "java", "oop", "bcs306"], ltp: "2-0-2", credits: 3, contactHours: 50, theoryHours: 25, labHoursOrSessions: 12, type: "IPCC", semester: 3 },
  { code: "BSCK307", title: "Social Connect and Responsibility", aliases: ["scr", "social connect", "bsck307"], ltp: "0-0-2", credits: 1, contactHours: 25, type: "Skill", semester: 3 },
  { code: "BCS358x", title: "Data Analytics with Excel / Skill Lab", aliases: ["data analytics", "excel lab", "bcs358"], ltp: "0-0-2", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Skill", semester: 3 },
  { code: "BNSK359", title: "NSS / Physical Education / Yoga", aliases: ["nss", "yoga", "pe"], ltp: "0-0-2", credits: 0, contactHours: 25, type: "Non-Credit", semester: 3 },

  // Semester 4
  { code: "BCS401", title: "Analysis & Design of Algorithms", aliases: ["daa", "algorithms", "ada", "bcs401"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 4 },
  { code: "BCS402", title: "Microcontrollers", aliases: ["microcontrollers", "arm", "bcs402"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 4 },
  { code: "BCS403", title: "Database Management Systems", aliases: ["dbms", "database", "sql", "bcs403"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 4 },
  { code: "BCSL404", title: "Analysis & Design of Algorithms Lab", aliases: ["daa lab", "algorithms lab", "ada lab", "bcsl404"], ltp: "0-0-2", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Lab", semester: 4 },
  { code: "BCS405x", title: "Discrete Mathematical Structures / Graph Theory", aliases: ["discrete math", "dms", "graph theory", "bcs405"], ltp: "2-2-0", credits: 3, contactHours: 50, theoryHours: 25, type: "Theory", semester: 4 },
  { code: "BCS456x", title: "Ability Enhancement / Skill Course-IV", aliases: ["skill course 4", "bcs456"], ltp: "1-0-0", credits: 1, contactHours: 20, type: "Skill", semester: 4 },
  { code: "BBOK407", title: "Biology For Engineers", aliases: ["biology", "biology for engineers", "bbok407"], ltp: "2-0-0", credits: 2, contactHours: 25, theoryHours: 25, type: "Theory", semester: 4 },
  { code: "BUHK408", title: "Universal Human Values Course", aliases: ["uhv", "human values", "buhk408"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Theory", semester: 4 },

  // Semester 5
  { code: "BCS501", title: "Software Engineering & Project Management", aliases: ["sepm", "software engineering", "se", "bcs501"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 5 },
  { code: "BCS502", title: "Computer Networks", aliases: ["cn", "computer networks", "networking", "bcs502"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 5 },
  { code: "BCS503", title: "Theory of Computation", aliases: ["toc", "automata", "flat", "bcs503"], ltp: "3-2-0", credits: 4, contactHours: 50, theoryHours: 40, type: "Theory", semester: 5 },
  { code: "BCSL504", title: "Web Technology Lab", aliases: ["web lab", "web tech", "bcsl504", "fullstack lab"], ltp: "0-0-2", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Lab", semester: 5 },
  { code: "BCS515x", title: "Professional Elective Course-I", aliases: ["pe1", "elective 1", "bcs515"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 5 },
  { code: "BCS586", title: "Mini Project", aliases: ["mini project", "bcs586"], ltp: "0-0-4", credits: 2, contactHours: 50, type: "Project", semester: 5 },
  { code: "BRMK557", title: "Research Methodology and IPR", aliases: ["rm", "ipr", "research methodology", "brmk557", "rm and ipr"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 5 },
  { code: "BESK508", title: "Environmental Studies", aliases: ["environmental studies", "evs", "besk508", "environmental science"], ltp: "1-0-0", credits: 1, contactHours: 15, theoryHours: 15, type: "Theory", semester: 5 },
  { code: "BDA501", title: "Big Data Analytics", aliases: ["bda", "big data analytics", "big data", "bda lab", "bda (3-0-1)"], ltp: "3-0-1", credits: 4, contactHours: 50, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 5 },
  { code: "TSA502", title: "Time Series Analysis", aliases: ["tsa", "time series analysis", "time series", "tsa tutorial", "tsa (2-1-0)"], ltp: "2-1-0", credits: 3, contactHours: 40, theoryHours: 30, type: "Theory", semester: 5 },
  { code: "DL503", title: "Deep Learning", aliases: ["dl", "deep learning", "dl lab", "deep learning lab", "dl (4-0-1)"], ltp: "4-0-1", credits: 5, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 5 },
  { code: "OTML504", title: "Optimization Techniques in Machine Learning", aliases: ["otml", "optimization techniques in ml", "optimization techniques", "otml (3-0-0)"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 5 },
  { code: "PWR505", title: "Programming with R", aliases: ["pwr", "programming with r", "r programming", "r lab", "pwr (0-0-1)"], ltp: "0-0-1", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Lab", semester: 5 },
  { code: "SNA506", title: "Social Network Analysis", aliases: ["sna", "social network analysis", "sna lab", "social network analysis lab", "sna (0-0-2)"], ltp: "0-0-2", credits: 2, contactHours: 24, labHoursOrSessions: 12, type: "Lab", semester: 5 },

  // Semester 6
  { code: "BCS601", title: "Cloud Computing", aliases: ["cloud", "cloud computing", "bcs601"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 6 },
  { code: "BCS602", title: "Machine Learning", aliases: ["ml", "machine learning", "bcs602"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 6 },
  { code: "BCS613x", title: "Professional Elective Course-II", aliases: ["pe2", "elective 2", "bcs613"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 6 },
  { code: "BCS654x", title: "Open Elective Course-I", aliases: ["oe1", "open elective 1", "bcs654"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 6 },
  { code: "BCS685", title: "Major Project Phase-I", aliases: ["major project 1", "bcs685"], ltp: "0-0-4", credits: 2, contactHours: 50, type: "Project", semester: 6 },
  { code: "BCSL606", title: "Machine Learning Lab", aliases: ["ml lab", "bcsl606"], ltp: "0-0-2", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Lab", semester: 6 },
  { code: "BCS657x", title: "Ability Enhancement Course-V", aliases: ["skill course 5", "bcs657"], ltp: "0-0-2", credits: 1, contactHours: 24, labHoursOrSessions: 12, type: "Skill", semester: 6 },
  { code: "BIKS609", title: "Indian Knowledge System (IKS)", aliases: ["iks", "biks609"], ltp: "1-0-0", credits: 0, contactHours: 15, type: "Non-Credit", semester: 6 },

  // Semester 7
  { code: "BCS701", title: "Internet of Things", aliases: ["iot", "internet of things", "bcs701"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 7 },
  { code: "BCS702", title: "Parallel Computing", aliases: ["parallel computing", "hpc", "bcs702"], ltp: "3-0-2", credits: 4, contactHours: 60, theoryHours: 40, labHoursOrSessions: 10, type: "IPCC", semester: 7 },
  { code: "BCS703", title: "Cryptography & Network Security", aliases: ["cns", "cryptography", "network security", "bcs703"], ltp: "3-0-0", credits: 4, contactHours: 50, theoryHours: 50, type: "Theory", semester: 7 },
  { code: "BCS714x", title: "Professional Elective Course-III", aliases: ["pe3", "bcs714"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 7 },
  { code: "BCS755x", title: "Open Elective Course-II", aliases: ["oe2", "bcs755"], ltp: "3-0-0", credits: 3, contactHours: 40, theoryHours: 40, type: "Theory", semester: 7 },
  { code: "BCS786", title: "Major Project Phase-II", aliases: ["major project 2", "bcs786"], ltp: "0-0-12", credits: 6, contactHours: 150, type: "Project", semester: 7 },

  // Semester 8
  { code: "BCS801x", title: "Professional Elective Course-IV (Online)", aliases: ["pe4", "bcs801"], ltp: "3-0-0", credits: 3, contactHours: 40, type: "Theory", semester: 8 },
  { code: "BCS802x", title: "Open Elective Course-III (Online)", aliases: ["oe3", "bcs802"], ltp: "3-0-0", credits: 3, contactHours: 40, type: "Theory", semester: 8 },
  { code: "BCS803", title: "Internship (14 to 20 weeks)", aliases: ["internship", "bcs803"], ltp: "0-0-20", credits: 10, contactHours: 200, type: "Internship", semester: 8 },
];

export function matchVtuCourse(query: string): VtuCourse | undefined {
  if (!query) return undefined;
  const clean = query.trim().toLowerCase();
  const cleanAlpha = clean.replace(/[^a-z0-9]/g, "");

  const byCode = VTU_COURSE_CATALOG.find(
    c => c.code.toLowerCase() === clean || c.code.toLowerCase().replace(/[^a-z0-9]/g, "") === cleanAlpha
  );
  if (byCode) return byCode;

  const byTitle = VTU_COURSE_CATALOG.find(c => c.title.toLowerCase() === clean);
  if (byTitle) return byTitle;

  const byAlias = VTU_COURSE_CATALOG.find(c =>
    c.aliases.some(a => clean.includes(a) || a.includes(clean))
  );
  if (byAlias) return byAlias;

  const words = clean.split(/\s+/).filter(w => w.length > 2);
  if (words.length > 0) {
    const byFuzzy = VTU_COURSE_CATALOG.find(c => {
      const titleWords = c.title.toLowerCase().split(/\s+/);
      const matchCount = words.filter(w => titleWords.includes(w)).length;
      return matchCount >= Math.min(2, words.length);
    });
    if (byFuzzy) return byFuzzy;
  }

  return undefined;
}

/**
 * Given a subject and either an attendance percentage OR missed classes,
 * calculate the attended count and total held count based on semester contact hours.
 */
export function calibrateSubjectAttendance(params: {
  subjectName: string;
  totalSemesterHours?: number;
  classesHeldSoFar?: number;
  percentage?: number;
  classesMissed?: number;
}): { attended: number; total: number; percentage: number; safeBunks: number; recoveryClasses: number; target: number } {
  const target = 85; // VTU standard condonation threshold
  const vtu = matchVtuCourse(params.subjectName);
  const semContactHours = params.totalSemesterHours || vtu?.contactHours || 40;

  // Default held classes to ~50% of semester if unspecified (e.g. 20-25 classes held)
  const totalHeld = Math.max(1, params.classesHeldSoFar ?? Math.round(semContactHours * 0.5));

  let attended = totalHeld;

  if (typeof params.classesMissed === "number") {
    attended = Math.max(0, totalHeld - params.classesMissed);
  } else if (typeof params.percentage === "number") {
    attended = Math.round((params.percentage / 100) * totalHeld);
  }

  const pct = Number(((attended / totalHeld) * 100).toFixed(1));
  const safeBunks = pct >= target ? Math.max(0, Math.floor((attended * 100) / target - totalHeld)) : 0;
  const recoveryClasses = pct < target ? Math.max(0, Math.ceil((target * totalHeld - 100 * attended) / (100 - target))) : 0;

  return {
    attended,
    total: totalHeld,
    percentage: pct,
    safeBunks,
    recoveryClasses,
    target,
  };
}
