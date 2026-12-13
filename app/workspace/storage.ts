"use client";

export const WORKSPACE_STORAGE_KEY = "merittrail-workspace-v1";
export const WORKSPACE_DATA_VERSION = 4;
export const LEGACY_STORAGE_BACKUP_KEY = "merittrail-workspace-v1-legacy-backup";

export type TaskPriority = "Low" | "Medium" | "High";
export type SchoolworkType = "assignment" | "test" | "quiz" | "exam";
export type SchoolworkStatus = "Not Started" | "In Progress" | "Completed";
export type ScheduleDayType = "A" | "B" | "Regular";
export type Subtask = { id: string; title: string; done: boolean };
export type Task = {
  id: string;
  title: string;
  area: string;
  date: string;
  priority: TaskPriority;
  done: boolean;
  description: string;
  subtasks: Subtask[];
  createdAt: string;
  schoolClassId?: string;
  schoolType?: SchoolworkType;
  schoolStatus?: SchoolworkStatus;
  topic?: string;
  studyNotes?: string;
  earnedPoints?: number;
  totalPoints?: number;
  gradeWeight?: number;
  relatedSchoolworkId?: string;
  [key: string]: unknown;
};
export type PersonalEvent = {
  id: string;
  title: string;
  description: string;
  date: string;
  createdAt: string;
  [key: string]: unknown;
};
export type ClassItem = {
  id: string;
  name: string;
  teacher: string;
  period: string;
  room: string;
  subject: string;
  color: string;
  description: string;
  gradeMode: "points" | "weighted";
  manualGrade?: number;
  [key: string]: unknown;
};
export type Note = { id: string; title: string; body: string; classId?: string; classLabel?: string; topic?: string; [key: string]: unknown };
export type SchedulePeriod = {
  id: string;
  label: string;
  dayType: ScheduleDayType;
  classId: string;
  startTime: string;
  endTime: string;
};
export type ScheduleConfig = {
  enabled: boolean;
  startDate: string;
  schoolDays: number[];
  rotation: Array<"A" | "B">;
  periods: SchedulePeriod[];
};
export type ProjectStatus = "Planning" | "Active" | "On hold" | "Completed";
export type ProjectMilestone = { id: string; title: string; done: boolean };
export type Project = {
  id: string;
  title: string;
  detail: string;
  progress: number;
  startDate: string;
  deadline: string;
  status: ProjectStatus;
  archived: boolean;
  milestones: ProjectMilestone[];
  taskIds: string[];
  [key: string]: unknown;
};
export type AchievementCategory = "Academics" | "Competitions" | "Technology" | "Leadership" | "Personal milestone";
export type Award = {
  id: string;
  title: string;
  detail: string;
  date: string;
  category: AchievementCategory;
  issuer: string;
  evidenceName: string;
  evidenceDataUrl: string;
  [key: string]: unknown;
};
export type Goal = {
  id: string;
  title: string;
  detail: string;
  target: string;
  done: boolean;
  currentValue: number;
  targetValue: number;
  unit: string;
  status: "Active" | "Completed" | "Paused";
  projectIds: string[];
  taskIds: string[];
  [key: string]: unknown;
};
export type Habit = {
  id: string;
  title: string;
  detail: string;
  days: string[];
  schedule: "Daily" | "Weekly";
  scheduledDays: number[];
  completedDates: string[];
  [key: string]: unknown;
};
export type WorkspaceData = {
  name: string;
  tasks: Task[];
  events: PersonalEvent[];
  classes: ClassItem[];
  notes: Note[];
  schedule: ScheduleConfig | null;
  projects: Project[];
  awards: Award[];
  goals: Goal[];
  habits: Habit[];
  [key: string]: unknown;
};

type StoredWorkspace = {
  version: number;
  data: WorkspaceData;
};

export type ReadWorkspaceResult = {
  data: WorkspaceData;
  migrated: boolean;
  message: string;
  canWrite: boolean;
};

export type WriteWorkspaceResult = {
  success: boolean;
  message: string;
};

const dateKey = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const stringOr = (value: unknown, fallback: string) =>
  typeof value === "string" ? value : fallback;

const booleanOr = (value: unknown, fallback: boolean) =>
  typeof value === "boolean" ? value : fallback;

const numberOrUndefined = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

function validDateOrEmpty(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  if (value === "") return "";
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T12:00:00`))
    ? value
    : fallback;
}

function taskPriority(value: unknown): TaskPriority {
  if (value === "Low" || value === "Medium" || value === "High") return value;
  return "Medium";
}

function schoolworkType(value: unknown): SchoolworkType | undefined {
  if (value === "assignment" || value === "test" || value === "quiz" || value === "exam") return value;
  return undefined;
}

function schoolworkStatus(value: unknown): SchoolworkStatus | undefined {
  if (value === "Not Started" || value === "In Progress" || value === "Completed") return value;
  return undefined;
}

function classGradeMode(value: unknown): "points" | "weighted" {
  return value === "weighted" ? "weighted" : "points";
}

export function createStarterData(): WorkspaceData {
  const today = dateKey(new Date());

  return {
    name: "Alex",
    tasks: [
      { id: "t1", title: "Review biology notes", area: "Biology", date: today, priority: "Medium", done: true, description: "", subtasks: [], createdAt: new Date().toISOString() },
      { id: "t2", title: "Finish history outline", area: "History", date: today, priority: "High", done: false, description: "", subtasks: [], createdAt: new Date().toISOString() },
      { id: "t3", title: "Work on science project", area: "Science", date: today, priority: "Medium", done: false, description: "", subtasks: [], createdAt: new Date().toISOString() },
      { id: "t4", title: "Read for 20 minutes", area: "Personal", date: today, priority: "Low", done: false, description: "", subtasks: [], createdAt: new Date().toISOString() },
    ],
    events: [],
    classes: [
      { id: "c1", name: "Algebra II", teacher: "Ms. Parker", period: "1st period", room: "", subject: "Mathematics", color: "#8f88d9", description: "", gradeMode: "points" },
      { id: "c2", name: "Chemistry", teacher: "Mr. Lee", period: "2nd period", room: "", subject: "Science", color: "#e5a078", description: "", gradeMode: "points" },
      { id: "c3", name: "Computer Science", teacher: "Ms. Chen", period: "3rd period", room: "", subject: "Technology", color: "#7895d7", description: "", gradeMode: "points" },
      { id: "c4", name: "English", teacher: "Mr. Brooks", period: "4th period", room: "", subject: "English", color: "#7db39a", description: "", gradeMode: "points" },
    ],
    notes: [{ id: "n1", title: "Ideas for my next project", body: "Things I want to try:\n- Make the layout easier to use\n- Keep the colors simple" }],
    schedule: null,
    projects: [
      { id: "p1", title: "Website redesign", detail: "Plan and build a cleaner student website.", progress: 72, startDate: "", deadline: "", status: "Active", archived: false, milestones: [], taskIds: [] },
      { id: "p2", title: "Robotics build", detail: "Track design, build, and testing work.", progress: 35, startDate: "", deadline: "", status: "Active", archived: false, milestones: [], taskIds: [] },
    ],
    awards: [{ id: "a1", title: "First project milestone", detail: "Finished the first working version of a personal project.", date: today, category: "Personal milestone", issuer: "", evidenceName: "", evidenceDataUrl: "" }],
    goals: [{ id: "g1", title: "Build a personal portfolio", detail: "Collect projects and work I am proud of.", target: "2027-03-01", done: false, currentValue: 0, targetValue: 3, unit: "projects", status: "Active", projectIds: [], taskIds: [] }],
    habits: [{ id: "h1", title: "Read for 15 minutes", detail: "A small daily reading session.", days: [], schedule: "Daily", scheduledDays: [], completedDates: [] }],
  };
}

function migrateArray<T>(value: unknown, starter: T[], normalize: (item: Record<string, unknown>) => T): T[] {
  if (!Array.isArray(value)) return starter;
  return value
    .filter(isRecord)
    .map((item) => normalize(item));
}

function migrateWorkspaceData(raw: unknown): WorkspaceData {
  const starter = createStarterData();
  if (!isRecord(raw)) return starter;

  const tasks = migrateArray(raw.tasks, starter.tasks, (item) => ({
    ...item,
    id: stringOr(item.id, `task-${cryptoId()}`),
    title: stringOr(item.title, "Untitled task"),
    area: stringOr(item.area, "Personal"),
    date: validDateOrEmpty(item.date, dateKey(new Date())),
    priority: taskPriority(item.priority),
    done: booleanOr(item.done, false),
    description: stringOr(item.description, ""),
    subtasks: migrateArray(item.subtasks, [], (subtask) => ({
      id: stringOr(subtask.id, `subtask-${cryptoId()}`),
      title: stringOr(subtask.title, "Untitled step"),
      done: booleanOr(subtask.done, false),
    })),
    createdAt: stringOr(item.createdAt, new Date().toISOString()),
    schoolClassId: stringOr(item.schoolClassId, ""),
    schoolType: schoolworkType(item.schoolType),
    schoolStatus: schoolworkStatus(item.schoolStatus)
      ?? (schoolworkType(item.schoolType) && booleanOr(item.done, false) ? "Completed" : undefined),
    topic: stringOr(item.topic, ""),
    studyNotes: stringOr(item.studyNotes, ""),
    earnedPoints: numberOrUndefined(item.earnedPoints),
    totalPoints: numberOrUndefined(item.totalPoints),
    gradeWeight: numberOrUndefined(item.gradeWeight),
    relatedSchoolworkId: stringOr(item.relatedSchoolworkId, ""),
  }));

  const events = migrateArray(raw.events, [], (item) => ({
    ...item,
    id: stringOr(item.id, `event-${cryptoId()}`),
    title: stringOr(item.title, "Untitled event"),
    description: stringOr(item.description, ""),
    date: validDateOrEmpty(item.date, dateKey(new Date())),
    createdAt: stringOr(item.createdAt, new Date().toISOString()),
  }));

  const classes = migrateArray(raw.classes, starter.classes, (item) => ({
    ...item,
    id: stringOr(item.id, `class-${cryptoId()}`),
    name: stringOr(item.name, "Untitled class"),
    teacher: stringOr(item.teacher, "Not set"),
    period: stringOr(item.period, "Not set"),
    room: stringOr(item.room, ""),
    subject: stringOr(item.subject, ""),
    color: stringOr(item.color, "#8f88d9"),
    description: stringOr(item.description, ""),
    gradeMode: classGradeMode(item.gradeMode),
    manualGrade: numberOrUndefined(item.manualGrade),
  }));

  const tasksWithClassLinks = tasks.map((task) => {
    if (task.schoolClassId) return task;
    const matches = classes.filter((classItem) => classItem.name === task.area);
    return matches.length === 1 ? { ...task, schoolClassId: matches[0].id } : task;
  });

  const notes = migrateArray(raw.notes, starter.notes, (item) => ({
    ...item,
    id: stringOr(item.id, `note-${cryptoId()}`),
    title: stringOr(item.title, "Untitled note"),
    body: stringOr(item.body, ""),
  }));

  const projects = migrateArray(raw.projects, starter.projects, (item) => ({
    ...item,
    id: stringOr(item.id, `project-${cryptoId()}`),
    title: stringOr(item.title, "Untitled project"),
    detail: stringOr(item.detail, ""),
    progress: typeof item.progress === "number" && Number.isFinite(item.progress)
      ? Math.max(0, Math.min(100, item.progress))
      : 0,
    startDate: validDateOrEmpty(item.startDate, ""),
    deadline: validDateOrEmpty(item.deadline, ""),
    status: item.status === "Active" || item.status === "On hold" || item.status === "Completed" || item.status === "Planning"
      ? item.status
      : "Active",
    archived: booleanOr(item.archived, false),
    milestones: migrateArray(item.milestones, [], (milestone) => ({
      id: stringOr(milestone.id, `milestone-${cryptoId()}`),
      title: stringOr(milestone.title, "Untitled milestone"),
      done: booleanOr(milestone.done, false),
    })),
    taskIds: Array.isArray(item.taskIds) ? item.taskIds.filter((taskId): taskId is string => typeof taskId === "string") : [],
  }));

  const awards = migrateArray(raw.awards, starter.awards, (item) => ({
    ...item,
    id: stringOr(item.id, `achievement-${cryptoId()}`),
    title: stringOr(item.title, "Untitled achievement"),
    detail: stringOr(item.detail, ""),
    date: validDateOrEmpty(item.date, dateKey(new Date())),
    category: item.category === "Academics" || item.category === "Competitions" || item.category === "Technology" || item.category === "Leadership" || item.category === "Personal milestone"
      ? item.category
      : "Personal milestone",
    issuer: stringOr(item.issuer, ""),
    evidenceName: stringOr(item.evidenceName, ""),
    evidenceDataUrl: stringOr(item.evidenceDataUrl, ""),
  }));

  const goals = migrateArray(raw.goals, starter.goals, (item) => {
    const done = booleanOr(item.done, false) || item.status === "Completed";
    return {
      ...item,
      id: stringOr(item.id, `goal-${cryptoId()}`),
      title: stringOr(item.title, "Untitled goal"),
      detail: stringOr(item.detail, ""),
      target: validDateOrEmpty(item.target, ""),
      done,
      currentValue: numberOrUndefined(item.currentValue) ?? 0,
      targetValue: numberOrUndefined(item.targetValue) ?? 0,
      unit: stringOr(item.unit, ""),
      status: done ? "Completed" : item.status === "Paused" ? "Paused" : "Active",
      projectIds: Array.isArray(item.projectIds) ? item.projectIds.filter((projectId): projectId is string => typeof projectId === "string") : [],
      taskIds: Array.isArray(item.taskIds) ? item.taskIds.filter((taskId): taskId is string => typeof taskId === "string") : [],
    };
  });

  const migrationWeekStart = new Date();
  migrationWeekStart.setHours(12, 0, 0, 0);
  migrationWeekStart.setDate(migrationWeekStart.getDate() - ((migrationWeekStart.getDay() + 6) % 7));

  const habits = migrateArray(raw.habits, starter.habits, (item) => ({
    ...item,
    id: stringOr(item.id, `habit-${cryptoId()}`),
    title: stringOr(item.title, "Untitled habit"),
    detail: stringOr(item.detail, ""),
    days: Array.isArray(item.days)
      ? item.days.filter((day): day is string => typeof day === "string")
      : [],
    schedule: item.schedule === "Weekly" ? "Weekly" : "Daily",
    scheduledDays: Array.isArray(item.scheduledDays)
      ? Array.from(new Set(item.scheduledDays.filter((day): day is number => typeof day === "number" && Number.isInteger(day) && day >= 0 && day <= 6)))
      : [],
    completedDates: Array.isArray(item.completedDates)
      ? Array.from(new Set(item.completedDates.filter((date): date is string => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date))))
      : Array.isArray(item.days)
        ? Array.from(new Set(item.days.flatMap((day) => {
          const index = Number(day);
          if (!Number.isInteger(index) || index < 0 || index > 6) return [];
          const date = new Date(migrationWeekStart);
          date.setDate(migrationWeekStart.getDate() + index);
          return [dateKey(date)];
        })))
        : [],
  }));

  const schedule = isRecord(raw.schedule) && Array.isArray(raw.schedule.rotation) && Array.isArray(raw.schedule.schoolDays)
    ? {
      enabled: booleanOr(raw.schedule.enabled, false),
      startDate: validDateOrEmpty(raw.schedule.startDate, dateKey(new Date())),
      schoolDays: raw.schedule.schoolDays.filter((day): day is number => typeof day === "number" && Number.isInteger(day) && day >= 0 && day <= 6),
      rotation: raw.schedule.rotation.filter((day): day is "A" | "B" => day === "A" || day === "B"),
      periods: migrateArray(raw.schedule.periods, [], (period) => ({
        ...period,
        id: stringOr(period.id, `period-${cryptoId()}`),
        label: stringOr(period.label, "Period"),
        dayType: period.dayType === "A" || period.dayType === "B" || period.dayType === "Regular" ? period.dayType : "Regular",
        classId: stringOr(period.classId, ""),
        startTime: stringOr(period.startTime, ""),
        endTime: stringOr(period.endTime, ""),
      })),
    }
    : null;

  return {
    ...raw,
    name: stringOr(raw.name, starter.name),
    tasks: tasksWithClassLinks,
    events,
    classes,
    notes,
    schedule,
    projects,
    awards,
    goals,
    habits,
  } as WorkspaceData;
}

function cryptoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 10);
}

export function readWorkspaceData(): ReadWorkspaceResult {
  const starter = createStarterData();

  let saved: string | null;
  try {
    saved = localStorage.getItem(WORKSPACE_STORAGE_KEY);
  } catch {
    return {
      data: starter,
      migrated: false,
      message: "Browser storage is unavailable. Changes may not persist after you leave this page.",
      canWrite: false,
    };
  }

  if (!saved) {
    return { data: starter, migrated: false, message: "", canWrite: true };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(saved);
  } catch {
    return {
      data: starter,
      migrated: false,
      message: "Saved browser data could not be read. It was left untouched.",
      canWrite: false,
    };
  }

  const envelope = isRecord(parsed) && typeof parsed.version === "number" && isRecord(parsed.data)
    ? parsed as unknown as StoredWorkspace
    : null;

  if (envelope && envelope.version > WORKSPACE_DATA_VERSION) {
    return {
      data: migrateWorkspaceData(envelope.data),
      migrated: false,
      message: "This workspace was saved by a newer version of MeritTrail. It is open in read-only mode.",
      canWrite: false,
    };
  }

  const source = envelope ? envelope.data : parsed;
  const migrated = !envelope || envelope.version !== WORKSPACE_DATA_VERSION;
  const data = migrateWorkspaceData(source);

  if (migrated) {
    try {
      const legacyBackup = localStorage.getItem(LEGACY_STORAGE_BACKUP_KEY);
      if (!legacyBackup) {
        localStorage.setItem(LEGACY_STORAGE_BACKUP_KEY, saved);
      }
      localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify({ version: WORKSPACE_DATA_VERSION, data }));
      return {
        data,
        migrated: true,
        message: "Your existing browser data was validated and updated to the latest format.",
        canWrite: true,
      };
    } catch {
      return {
        data,
        migrated: false,
        message: "Your existing browser data was read, but the updated format could not be saved.",
        canWrite: false,
      };
    }
  }

  return { data, migrated: false, message: "", canWrite: true };
}

export function writeWorkspaceData(data: WorkspaceData): WriteWorkspaceResult {
  try {
    const stored: StoredWorkspace = { version: WORKSPACE_DATA_VERSION, data };
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(stored));
    return { success: true, message: "Saved in this browser." };
  } catch {
    return {
      success: false,
      message: "Could not save in this browser. Your current changes may be lost when this page closes.",
    };
  }
}

export function exportWorkspaceData(data: WorkspaceData): void {
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  link.href = url;
  link.download = "merittrail-workspace.json";
  link.click();
  URL.revokeObjectURL(url);
}
