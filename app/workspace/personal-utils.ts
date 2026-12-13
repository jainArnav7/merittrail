import type { Habit, Project, Task } from "./storage";

export function getProjectProgress(project: Project, tasks: Task[]): number {
  const linkedTasks = project.taskIds
    .map((taskId) => tasks.find((task) => task.id === taskId))
    .filter((task): task is Task => Boolean(task));
  const items = [...linkedTasks.map((task) => task.done), ...project.milestones.map((milestone) => milestone.done)];
  if (!items.length) return Math.max(0, Math.min(100, project.progress));
  return Math.round(items.filter(Boolean).length / items.length * 100);
}

export function isHabitScheduledOn(habit: Habit, date: Date): boolean {
  return habit.schedule === "Daily" || habit.scheduledDays.includes((date.getDay() + 6) % 7);
}

export function habitCompletedOn(habit: Habit, dateKey: string): boolean {
  return habit.completedDates.includes(dateKey);
}

export function getHabitWeekCount(habit: Habit, weekStart: Date): { done: number; scheduled: number } {
  let done = 0;
  let scheduled = 0;
  for (let offset = 0; offset < 7; offset += 1) {
    const date = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + offset, 12);
    if (!isHabitScheduledOn(habit, date)) continue;
    scheduled += 1;
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    if (habitCompletedOn(habit, key)) done += 1;
  }
  return { done, scheduled };
}

export function getHabitStreak(habit: Habit, today: Date): number {
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  if (!habitCompletedOn(habit, dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  for (let checked = 0; checked < 366; checked += 1) {
    if (!isHabitScheduledOn(habit, cursor)) {
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    if (!habitCompletedOn(habit, dateKey(cursor))) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function dateKey(date: Date): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
