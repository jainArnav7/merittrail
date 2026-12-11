import type { ClassItem, ScheduleConfig, SchedulePeriod, WorkspaceData } from "./storage";

export function getScheduleDayType(schedule: ScheduleConfig | null, key: string): "A" | "B" | null {
  if (!schedule?.enabled || !schedule.rotation.length || !schedule.schoolDays.length) return null;

  const start = new Date(`${schedule.startDate}T12:00:00`);
  const target = new Date(`${key}T12:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(target.getTime()) || target < start) return null;

  let schoolDayCount = 0;
  const current = new Date(start);
  while (current <= target) {
    if (schedule.schoolDays.includes(current.getDay())) schoolDayCount += 1;
    current.setDate(current.getDate() + 1);
  }
  if (!schoolDayCount) return null;
  return schedule.rotation[(schoolDayCount - 1) % schedule.rotation.length];
}

export function getPeriodsForDate(schedule: ScheduleConfig | null, key: string): SchedulePeriod[] {
  const dayType = getScheduleDayType(schedule, key);
  if (!schedule || !dayType) return [];
  return schedule.periods
    .filter((period) => period.dayType === "Regular" || period.dayType === dayType)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function getClassGrade(
  classItem: ClassItem,
  tasks: WorkspaceData["tasks"],
): { value: number; source: "Manual" | "Points" | "Weighted" } | null {
  if (typeof classItem.manualGrade === "number" && Number.isFinite(classItem.manualGrade) && classItem.manualGrade >= 0 && classItem.manualGrade <= 100) {
    return { value: classItem.manualGrade, source: "Manual" };
  }

  const graded = tasks.filter((task) =>
    task.schoolClassId === classItem.id
    && task.schoolType
    && typeof task.earnedPoints === "number"
    && typeof task.totalPoints === "number"
    && task.totalPoints > 0
    && task.earnedPoints >= 0
    && task.earnedPoints <= task.totalPoints,
  );
  if (!graded.length) return null;

  if (classItem.gradeMode === "weighted") {
    const weighted = graded.filter((task) => typeof task.gradeWeight === "number" && task.gradeWeight > 0 && task.gradeWeight <= 100);
    const weightTotal = weighted.reduce((sum, task) => sum + (task.gradeWeight ?? 0), 0);
    if (!weightTotal) return null;
    const value = weighted.reduce(
      (sum, task) => sum + ((task.earnedPoints ?? 0) / (task.totalPoints ?? 1)) * (task.gradeWeight ?? 0),
      0,
    ) / weightTotal * 100;
    return { value, source: "Weighted" };
  }

  const earned = graded.reduce((sum, task) => sum + (task.earnedPoints ?? 0), 0);
  const possible = graded.reduce((sum, task) => sum + (task.totalPoints ?? 0), 0);
  return possible > 0 ? { value: earned / possible * 100, source: "Points" } : null;
}

