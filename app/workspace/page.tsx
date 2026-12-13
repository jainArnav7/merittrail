"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  createStarterData,
  exportWorkspaceData,
  readWorkspaceData,
  writeWorkspaceData,
  type WorkspaceData,
  type Task,
  type TaskPriority,
  type PersonalEvent,
} from "./storage";
import SchoolView from "./SchoolView";
import { getClassGrade, getPeriodsForDate } from "./school-utils";
import PersonalWorkspaceView from "./PersonalWorkspaceView";
import { getHabitStreak, getProjectProgress, isHabitScheduledOn } from "./personal-utils";
import "./workspace.css";

type Tab = "overview" | "planner" | "calendar" | "school" | "notes" | "projects" | "goals" | "habits" | "achievements" | "portfolio" | "inbox" | "settings";
type Toast = { message: string; type: "success" | "warning" | "error"; action?: { label: string; run: () => void } };
type CalendarView = "month" | "week" | "day";
const dateKey = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
const today = () => dateKey(new Date());
const localDate = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
};
const startOfWeek = (date: Date) => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  start.setDate(start.getDate() - start.getDay());
  return start;
};
const id = () => Math.random().toString(36).slice(2, 10);
const starter = createStarterData();
const nav: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂" }, { id: "planner", label: "Planner", icon: "◷" },
  { id: "calendar", label: "Calendar", icon: "▦" }, { id: "school", label: "School", icon: "▤" },
  { id: "notes", label: "Notes", icon: "▧" }, { id: "projects", label: "Projects", icon: "◇" },
  { id: "goals", label: "Goals", icon: "◎" }, { id: "habits", label: "Habits", icon: "↗" }, { id: "achievements", label: "Achievements", icon: "✳" }, { id: "portfolio", label: "Portfolio", icon: "▣" }, { id: "inbox", label: "Inbox", icon: "♧" }
];

export default function WorkspacePage() {
  const [data, setData] = useState<WorkspaceData>(starter);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [requestAddSchoolwork, setRequestAddSchoolwork] = useState(false);
  const handleSchoolworkRequestHandled = useCallback(() => setRequestAddSchoolwork(false), []);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [month, setMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [picked, setPicked] = useState(today());
  const [calendarView, setCalendarView] = useState<CalendarView>("month");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [areaFilter, setAreaFilter] = useState("All");
  const [dueFilter, setDueFilter] = useState("Any");
  const [sortOrder, setSortOrder] = useState("Due date");
  const [toast, setToast] = useState<Toast | null>(null);
  const [toastExiting, setToastExiting] = useState(false);
  const [canWrite, setCanWrite] = useState(true);

  useEffect(() => {
    const result = readWorkspaceData();
    setData(result.data);
    setCanWrite(result.canWrite);
    if (result.message) {
      setToast({
        message: result.message,
        type: result.migrated ? "success" : "warning",
      });
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || !canWrite) return;
    const result = writeWorkspaceData(data);
    if (!result.success) setToast({ message: result.message, type: "error" });
  }, [data, ready, canWrite]);
  useEffect(() => {
    if (!toast || toast.type !== "success") {
      setToastExiting(false);
      return;
    }

    setToastExiting(false);
    const fadeTimer = window.setTimeout(() => setToastExiting(true), 4700);
    const dismissTimer = window.setTimeout(() => setToast(null), 5000);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(dismissTimer);
    };
  }, [toast]);

  const tasksToday = data.tasks.filter((task) => task.date === today());
  const completed = data.tasks.filter((task) => task.done).length;
  const open = data.tasks.filter((task) => !task.done);
  const filteredTasks = useMemo(() => data.tasks.filter((task) => {
    const matchesStatus = statusFilter === "All" || (statusFilter === "Open" ? !task.done : task.done);
    const matchesPriority = priorityFilter === "All" || task.priority === priorityFilter;
    const matchesArea = areaFilter === "All" || task.area === areaFilter;
    const matchesDue = dueFilter === "Any"
      || (dueFilter === "Overdue" && !task.done && Boolean(task.date) && task.date < today())
      || (dueFilter === "Today" && task.date === today())
      || (dueFilter === "Upcoming" && !task.done && Boolean(task.date) && task.date > today())
      || (dueFilter === "No date" && !task.date);
    const term = search.toLowerCase();
    const matchesSearch = !term || (task.title + " " + task.area + " " + task.description + " " + task.subtasks.map((subtask) => subtask.title).join(" ")).toLowerCase().includes(term);
    return matchesStatus && matchesPriority && matchesArea && matchesDue && matchesSearch;
  }), [data.tasks, statusFilter, priorityFilter, areaFilter, dueFilter, search]);
  const visibleTasks = useMemo(() => [...filteredTasks].sort((a, b) => {
    if (sortOrder === "Priority") {
      const priorityRank: Record<TaskPriority, number> = { High: 0, Medium: 1, Low: 2 };
      return priorityRank[a.priority] - priorityRank[b.priority] || a.title.localeCompare(b.title);
    }
    if (sortOrder === "Recently created") return b.createdAt.localeCompare(a.createdAt);
    return (a.date || "9999-99-99").localeCompare(b.date || "9999-99-99");
  }), [filteredTasks, sortOrder]);
  const monthDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => { const day = new Date(start); day.setDate(start.getDate() + i); return day; });
  }, [month]);
  const weekDays = useMemo(() => {
    const start = startOfWeek(localDate(picked));
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [picked]);
  const calendarItems = useMemo(() => [
    ...data.tasks.filter((task) => task.date).map((task) => ({ type: "task" as const, id: task.id, title: task.title, date: task.date, task })),
    ...data.events.filter((event) => event.date).map((event) => ({ type: "event" as const, id: event.id, title: event.title, date: event.date, event })),
  ], [data.tasks, data.events]);
  const pickedItems = calendarItems.filter((item) => item.date === picked);
  const overdueCount = data.tasks.filter((task) => !task.done && task.date && task.date < today()).length;
  const upcomingCount = data.tasks.filter((task) => !task.done && task.date > today()).length;
  const schoolwork = data.tasks.filter((task) => task.schoolClassId && task.schoolType);
  const overdueSchoolwork = schoolwork.filter((task) => !task.done && task.date && task.date < today());
  const upcomingAssessments = schoolwork.filter((task) => task.schoolType !== "assignment" && !task.done && task.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const recentGrades = schoolwork.filter((task) => typeof task.earnedPoints === "number" && typeof task.totalPoints === "number" && task.totalPoints > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
  const manualGrades = data.classes.filter((item) => typeof item.manualGrade === "number" && Number.isFinite(item.manualGrade)).slice(0, 3);
  const todayPeriods = getPeriodsForDate(data.schedule, today());
  const activeProjects = data.projects.filter((project) => !project.archived && project.status !== "Completed");
  const activeGoals = data.goals.filter((goal) => !goal.done && goal.status !== "Paused").slice(0, 3);
  const recentAchievements = data.awards.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  const now = new Date();
  const todayHabits = data.habits.filter((habit) => isHabitScheduledOn(habit, now));
  const calendarTitle = calendarView === "month"
    ? month.toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : calendarView === "day"
      ? localDate(picked).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })
      : `${weekDays[0].toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${weekDays[6].toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
  const heading = nav.find((item) => item.id === tab)?.label || "Settings";
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";

  function showModal(kind: string, defaults: Record<string, string> = {}) {
    setEditingTaskId(null);
    setEditingEventId(null);
    setForm({ date: picked || today(), priority: "Medium", progress: "0", ...defaults });
    setModal(kind);
  }
  function openTaskModal(task?: Task, defaults: Record<string, string> = {}) {
    setEditingTaskId(task?.id ?? null);
    setEditingEventId(null);
    setForm({
      title: task?.title ?? "",
      area: task?.area ?? "Personal",
      date: task?.date ?? defaults.date ?? picked,
      priority: task?.priority ?? "Medium",
      description: task?.description ?? "",
      subtasks: task?.subtasks.map((subtask) => subtask.title).join("\n") ?? "",
    });
    setModal("task");
  }
  function openEventModal(event?: PersonalEvent) {
    setEditingTaskId(null);
    setEditingEventId(event?.id ?? null);
    setForm({
      title: event?.title ?? "",
      description: event?.description ?? "",
      date: event?.date ?? picked,
    });
    setModal("event");
  }
  function closeModal() {
    setModal("");
    setEditingTaskId(null);
    setEditingEventId(null);
  }
  function showToast(message: string, type: Toast["type"], action?: Toast["action"]) {
    setToast({ message, type, action });
  }
  function changeForm(key: string, value: string) { setForm((old) => ({ ...old, [key]: value })); }
  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newId = id();
    if (!form.title?.trim()) {
      showToast("Add a name before saving.", "warning");
      return;
    }
    if (modal === "task") {
      const existing = data.tasks.find((task) => task.id === editingTaskId);
      const classForArea = data.classes.find((classItem) => classItem.name === (form.area || "Personal"));
      const existingSubtasks = existing?.subtasks ?? [];
      const subtasks = (form.subtasks ?? "")
        .split("\n")
        .map((title) => title.trim())
        .filter(Boolean)
        .map((title) => existingSubtasks.find((subtask) => subtask.title === title) ?? { id: id(), title, done: false });
      const updatedTask: Task = {
        ...(existing ?? {}),
        id: existing?.id ?? newId,
        title: form.title.trim(),
        area: form.area || "Personal",
        date: form.date || "",
        priority: (form.priority as TaskPriority) || "Medium",
        done: existing?.done ?? false,
        description: form.description || "",
        subtasks,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        schoolClassId: existing?.schoolClassId || classForArea?.id,
      };
      setData((old) => ({
        ...old,
        tasks: existing
          ? old.tasks.map((task) => task.id === existing.id ? updatedTask : task)
          : [updatedTask, ...old.tasks],
      }));
    }
    if (modal === "event") {
      const existing = data.events.find((item) => item.id === editingEventId);
      const updatedEvent: PersonalEvent = {
        ...(existing ?? {}),
        id: existing?.id ?? newId,
        title: form.title.trim(),
        description: form.description || "",
        date: form.date || picked,
        createdAt: existing?.createdAt ?? new Date().toISOString(),
      };
      setData((old) => ({
        ...old,
        events: existing
          ? old.events.map((item) => item.id === existing.id ? updatedEvent : item)
          : [updatedEvent, ...old.events],
      }));
    }
    if (modal === "note") setData((old) => ({ ...old, notes: [{ id: newId, title: form.title, body: form.body || "" }, ...old.notes] }));
    closeModal();
    showToast("Saved in this browser.", "success");
  }
  function toggleTask(taskId: string) { setData((old) => ({ ...old, tasks: old.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done, schoolStatus: task.schoolType ? (!task.done ? "Completed" : "Not Started") : task.schoolStatus } : task) })); }
  function toggleSubtask(taskId: string, subtaskId: string) {
    setData((old) => ({
      ...old,
      tasks: old.tasks.map((task) => task.id === taskId
        ? { ...task, subtasks: task.subtasks.map((subtask) => subtask.id === subtaskId ? { ...subtask, done: !subtask.done } : subtask) }
        : task),
    }));
  }
  function toggleHabitToday(habitId: string) {
    const date = today();
    setData((old) => ({
      ...old,
      habits: old.habits.map((habit) => habit.id === habitId
        ? { ...habit, completedDates: habit.completedDates.includes(date)
          ? habit.completedDates.filter((entry) => entry !== date)
          : [...habit.completedDates, date] }
        : habit),
    }));
  }
  function deleteTask(taskId: string) {
    const index = data.tasks.findIndex((task) => task.id === taskId);
    const deleted = data.tasks[index];
    if (!deleted) return;
    const linkedStudyTaskIds = data.tasks.filter((task) => task.relatedSchoolworkId === taskId).map((task) => task.id);
    const linkedProjectIds = data.projects.filter((project) => project.taskIds.includes(taskId)).map((project) => project.id);
    const linkedGoalIds = data.goals.filter((goal) => goal.taskIds.includes(taskId)).map((goal) => goal.id);
    setData((old) => ({
      ...old,
      tasks: old.tasks
        .filter((task) => task.id !== taskId)
        .map((task) => task.relatedSchoolworkId === taskId ? { ...task, relatedSchoolworkId: undefined } : task),
      projects: old.projects.map((project) => linkedProjectIds.includes(project.id)
        ? { ...project, taskIds: project.taskIds.filter((linkedId) => linkedId !== taskId) }
        : project),
      goals: old.goals.map((goal) => linkedGoalIds.includes(goal.id)
        ? { ...goal, taskIds: goal.taskIds.filter((linkedId) => linkedId !== taskId) }
        : goal),
    }));
    showToast("Task deleted.", "success", {
      label: "Undo",
      run: () => setData((old) => old.tasks.some((task) => task.id === deleted.id)
        ? old
        : {
          ...old,
          tasks: [
            ...old.tasks.slice(0, Math.min(index, old.tasks.length)),
            deleted,
            ...old.tasks.slice(Math.min(index, old.tasks.length)),
          ].map((task) => linkedStudyTaskIds.includes(task.id) ? { ...task, relatedSchoolworkId: deleted.id } : task),
          projects: old.projects.map((project) => linkedProjectIds.includes(project.id)
            ? { ...project, taskIds: Array.from(new Set([...project.taskIds, deleted.id])) }
            : project),
          goals: old.goals.map((goal) => linkedGoalIds.includes(goal.id)
            ? { ...goal, taskIds: Array.from(new Set([...goal.taskIds, deleted.id])) }
            : goal),
        }),
    });
  }
  function deleteEvent(eventId: string) {
    setData((old) => ({ ...old, events: old.events.filter((item) => item.id !== eventId) }));
    showToast("Personal event deleted.", "success");
  }
  function navigateCalendar(direction: -1 | 1) {
    if (calendarView === "month") {
      const nextMonth = new Date(month.getFullYear(), month.getMonth() + direction, 1);
      setMonth(nextMonth);
      const selectedDate = localDate(picked);
      if (selectedDate.getMonth() !== nextMonth.getMonth() || selectedDate.getFullYear() !== nextMonth.getFullYear()) {
        setPicked(dateKey(nextMonth));
      }
      return;
    }
    const nextDate = localDate(picked);
    nextDate.setDate(nextDate.getDate() + direction * (calendarView === "week" ? 7 : 1));
    setPicked(dateKey(nextDate));
    setMonth(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
  }
  function goToToday() {
    const current = new Date();
    setPicked(today());
    setMonth(new Date(current.getFullYear(), current.getMonth(), 1));
  }
  function empty(title: string, detail: string) { return <div className="empty"><span>✳</span><b>{title}</b><p>{detail}</p></div>; }
  function taskRow(task: Task, withDate = false, showDetails = false) {
    const row = <div className={"task-row " + (task.done ? "done" : "")}>
      <button className="task-check" onClick={() => toggleTask(task.id)} aria-label={task.done ? `Mark ${task.title} incomplete` : `Mark ${task.title} complete`}>{task.done ? "✓" : ""}</button>
      <button className="task-title" onClick={() => openTaskModal(task)} aria-label={`Edit ${task.title}`}><b>{task.title}</b><small>{task.area}{task.schoolType ? ` · ${task.schoolType}` : ""}</small></button>
      {withDate && <span className="task-date">{task.date ? localDate(task.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No due date"}</span>}
      <span className={"priority " + task.priority.toLowerCase()}>{task.priority}</span>
      <button className="task-edit-small" onClick={() => openTaskModal(task)} aria-label={`Edit ${task.title}`}>Edit</button>
      <button className="delete-small" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}>×</button>
    </div>;
    if (!showDetails) return <div className="mt-task-item" key={task.id}>{row}</div>;
    return <div className="mt-task-item detailed" key={task.id}>
      {row}
      {(task.description || task.subtasks.length > 0) && <div className="mt-task-details">
        {task.description && <p>{task.description}</p>}
        {task.subtasks.map((subtask) => <label key={subtask.id} className={subtask.done ? "done" : ""}>
          <input type="checkbox" checked={subtask.done} onChange={() => toggleSubtask(task.id, subtask.id)} />
          <span>{subtask.title}</span>
        </label>)}
      </div>}
    </div>;
  }

  return <div className="mt-app">
    <aside className="mt-sidebar">
      <a className="mt-logo" href="/merittrail/"><span className="mt-mark"><i /><i /><i /></span> merittrail</a>
      <div className="mt-side-label">YOUR WORKSPACE</div>
      <nav>{nav.map((item) => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}><span>{item.icon}</span>{item.label}</button>)}</nav>
      <div className="mt-side-bottom"><button className={tab === "settings" ? "active" : ""} onClick={() => setTab("settings")}><span>⚙</span>Settings</button><div className="mt-profile"><i>{data.name.slice(0, 1).toUpperCase()}</i><span><b>{data.name}</b><small>My workspace</small></span></div></div>
    </aside>
    <main className="mt-main">
      <header className="mt-topbar"><div className="mt-crumb">Workspace <span>/</span> {heading}</div><label className="mt-search">⌕ <input placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} /></label><button className="mt-quick-add" onClick={() => showModal("task")}>＋ Quick add</button><button className="mt-inbox-button" onClick={() => setTab("inbox")} aria-label="Open inbox">♧</button><span className="mt-saved"><i /> Saved here</span></header>
      <div className="mt-content">
        <div className="mt-mobile-nav">{nav.map((item) => <button key={item.id} className={tab === item.id ? "active" : ""} onClick={() => setTab(item.id)}>{item.icon} {item.label}</button>)}</div>
        <div className="mt-demo"><b>You&apos;re exploring a sample workspace.</b> Changes save in this browser only. Accounts and cloud sync are not connected yet.</div>
        {toast && <div className={`mt-toast ${toast.type} ${toastExiting ? "exiting" : ""}`} role={toast.type === "success" ? "status" : "alert"} aria-live={toast.type === "success" ? "polite" : "assertive"}>
          <span>{toast.message}</span>
          {toast.action && <button type="button" className="mt-toast-action" onClick={() => { toast.action?.run(); setToast(null); }}>{toast.action.label}</button>}
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">×</button>
        </div>}

        {tab === "overview" && <>
          <div className="mt-heading"><div><span className="mt-eyebrow">YOUR SPACE</span><h1>{greeting}, {data.name} <em>✳</em></h1><p>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}. Take things one step at a time.</p></div><button className="mt-primary" onClick={() => showModal("task")}>＋ Add a task</button></div>
          <div className="mt-stats">
            <Stat label="Open tasks" value={open.length} note="Things still on your list" icon="◷" />
            <Stat label="Completed" value={completed} note="Tasks you&apos;ve checked off" icon="✓" />
            <Stat label="Classes" value={data.classes.length} note="In your school space" icon="▤" />
            <Stat label="Projects" value={data.projects.length} note="Ideas you&apos;re working on" icon="◇" />
          </div>
          <div className="mt-grid">
            <section className="mt-panel"><PanelHead title="Today&apos;s focus" sub="A short list to help you get moving." action="View planner ↗" onAction={() => setTab("planner")} />
              <div className="mt-progress-caption"><b>{tasksToday.filter((task) => task.done).length} of {tasksToday.length}</b> done today</div><div className="mt-bar"><i style={{ width: (tasksToday.length ? tasksToday.filter((task) => task.done).length / tasksToday.length * 100 : 0) + "%" }} /></div>
              {tasksToday.length ? tasksToday.map((task) => taskRow(task)) : empty("Nothing due today", "Add a task whenever something comes up.")}
              <button className="mt-add-inline" onClick={() => showModal("task")}>＋ Add another task</button>
            </section>
            <section className="mt-panel"><PanelHead title="Coming up" sub="Upcoming tasks and project deadlines." action="Calendar ↗" onAction={() => setTab("calendar")} />
              {data.projects.filter((project) => !project.archived && project.status !== "Completed" && project.deadline && project.deadline < today()).slice(0, 2).map((project) => <div className="mt-upcoming mt-dashboard-overdue" key={`overdue-${project.id}`}><b>Overdue</b><span>{project.title}<small>Project deadline · {project.deadline}</small></span></div>)}
              {data.tasks.filter((task) => !task.done && task.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4).map((task) => <div className="mt-upcoming" key={task.id}><b>{new Date(task.date + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}</b><span>{task.title}<small>{task.area}</small></span></div>)}
              {!data.projects.some((project) => !project.archived && project.status !== "Completed" && project.deadline && project.deadline < today()) && !data.tasks.some((task) => !task.done && task.date >= today()) && empty("You&apos;re all caught up", "New deadlines will show here.")}
            </section>
            <section className="mt-panel"><PanelHead title="Today&apos;s classes" sub={data.schedule?.enabled ? "From your optional schedule setup." : "Set up an optional schedule in School."} action="School ↗" onAction={() => setTab("school")} />
              {todayPeriods.length ? <div className="mt-class-list">{todayPeriods.slice(0, 6).map((period) => {
                const item = data.classes.find((classItem) => classItem.id === period.classId);
                const grade = item ? getClassGrade(item, data.tasks) : null;
                return <div key={period.id}><i className="class-dot" style={{ backgroundColor: item?.color ?? "#978fe0" }} /><span><b>{item?.name ?? "Class removed"}</b><small>{period.startTime}{period.endTime ? `–${period.endTime}` : ""} · {grade ? `${grade.value.toFixed(0)}% grade` : period.label}</small></span></div>;
              })}</div> : <div className="mt-school-hint">{data.schedule?.enabled ? "No class periods scheduled today." : "No schedule configured; MeritTrail does not assume your school's rotation."}</div>}
            </section>
            <section className="mt-panel"><PanelHead title="School deadlines" sub="Upcoming assessments and work that needs attention." action="School ↗" onAction={() => setTab("school")} />
              {overdueSchoolwork.length > 0 && <div className="mt-school-overdue">{overdueSchoolwork.length} overdue item{overdueSchoolwork.length === 1 ? "" : "s"}</div>}
              {upcomingAssessments.length ? upcomingAssessments.slice(0, 3).map((task) => <div className="mt-upcoming" key={task.id}><b>{task.date ? new Date(`${task.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No date"}</b><span>{task.title}<small>{task.schoolType} · {data.classes.find((item) => item.id === task.schoolClassId)?.name ?? "Class"}</small></span></div>) : <div className="mt-school-hint">No upcoming tests, quizzes, or exams.</div>}
              <button className="mt-add-inline" onClick={() => { setTab("school"); setRequestAddSchoolwork(true); }}>＋ Add schoolwork</button>
            </section>
            <section className="mt-panel"><PanelHead title="Recent grades" sub="From recorded points or your manual grades." action="School ↗" onAction={() => setTab("school")} />
              {recentGrades.map((task) => <div className="mt-upcoming" key={task.id}><b>{((task.earnedPoints ?? 0) / (task.totalPoints ?? 1) * 100).toFixed(1)}%</b><span>{task.title}<small>{task.earnedPoints}/{task.totalPoints} points</small></span></div>)}
              {manualGrades.map((item) => <div className="mt-upcoming" key={`manual-${item.id}`}><b>{item.manualGrade?.toFixed(1)}%</b><span>{item.name}<small>Manual class grade · entered by you</small></span></div>)}
              {!recentGrades.length && !manualGrades.length && <div className="mt-school-hint">Record points in School to see grades here.</div>}
            </section>
            <section className="mt-panel"><PanelHead title="Active projects" sub="A quick view of what you are working on." action="Projects ↗" onAction={() => setTab("projects")} />
              {activeProjects.slice(0, 3).map((project) => {
                const progress = getProjectProgress(project, data.tasks);
                return <div className="mt-project-progress" key={project.id}><div><b>{project.title}</b><span>{progress}%{project.deadline ? ` · Due ${project.deadline}` : ""}</span></div><div className="mt-bar"><i style={{ width: `${progress}%` }} /></div></div>;
              })}
              {!activeProjects.length && <div className="mt-school-hint">No active projects. Start one when you are ready.</div>}
            </section>
            <section className="mt-panel"><PanelHead title="Goal progress" sub="Measurable steps toward your goals." action="Goals ↗" onAction={() => setTab("goals")} />
              {activeGoals.map((goal) => {
                const progress = goal.targetValue > 0 ? Math.min(100, Math.round(goal.currentValue / goal.targetValue * 100)) : 0;
                return <div className="mt-project-progress" key={goal.id}><div><b>{goal.title}</b><span>{progress}%{goal.target ? ` · ${goal.target}` : ""}</span></div><div className="mt-bar"><i style={{ width: `${progress}%` }} /></div></div>;
              })}
              {!activeGoals.length && <div className="mt-school-hint">No active goals yet.</div>}
            </section>
            <section className="mt-panel"><PanelHead title="Today&apos;s habits" sub="A gentle check-in for your routine." action="Habits ↗" onAction={() => setTab("habits")} />
              {todayHabits.slice(0, 4).map((habit) => <label className="mt-dashboard-habit" key={habit.id}><input type="checkbox" checked={habit.completedDates.includes(today())} onChange={() => toggleHabitToday(habit.id)} /><span>{habit.title}<small>{getHabitStreak(habit, now)} day streak</small></span></label>)}
              {!todayHabits.length && <div className="mt-school-hint">No habits scheduled for today.</div>}
              {!!todayHabits.length && <div className="mt-progress-caption"><b>{todayHabits.filter((habit) => habit.completedDates.includes(today())).length} of {todayHabits.length}</b> habits complete today</div>}
            </section>
            <section className="mt-panel"><PanelHead title="Recent achievements" sub="Milestones you have recorded." action="Achievements ↗" onAction={() => setTab("achievements")} />
              {recentAchievements.map((award) => <div className="mt-upcoming" key={award.id}><b>{award.date}</b><span>{award.title}<small>{award.category}</small></span></div>)}
              {!recentAchievements.length && <div className="mt-school-hint">Record an achievement when you earn one.</div>}
            </section>
          </div>
        </>}

        {tab === "planner" && <>
          <div className="mt-heading">
            <div><span className="mt-eyebrow">MAKE A PLAN</span><h1>Your planner</h1><p>Keep track of what needs to get done.</p></div>
            <button className="mt-primary" onClick={() => openTaskModal()}>＋ New task</button>
          </div>
          <div className="mt-planner-summary">
            <span><b>{overdueCount}</b> overdue</span><span><b>{upcomingCount}</b> upcoming</span><span><b>{completed}</b> completed</span>
          </div>
          <section className="mt-panel mt-planner">
            <div className="mt-filters" role="group" aria-label="Filter tasks by status">
              {["All", "Open", "Completed"].map((status) => <button key={status} className={statusFilter === status ? "active" : ""} onClick={() => setStatusFilter(status)}>{status}</button>)}
              <small>{visibleTasks.length} tasks</small>
            </div>
            <div className="mt-planner-controls">
              <label>Priority<select aria-label="Filter by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option>All</option><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label>Class or area<select aria-label="Filter by class or area" value={areaFilter} onChange={(event) => setAreaFilter(event.target.value)}><option>All</option>{Array.from(new Set(["Personal", ...data.classes.map((item) => item.name), ...data.tasks.map((task) => task.area)])).filter((area) => area !== "All").map((area) => <option key={area}>{area}</option>)}</select></label>
              <label>Due date<select aria-label="Filter by due date" value={dueFilter} onChange={(event) => setDueFilter(event.target.value)}><option>Any</option><option>Overdue</option><option>Today</option><option>Upcoming</option><option>No date</option></select></label>
              <label>Sort by<select aria-label="Sort tasks" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option>Due date</option><option>Priority</option><option>Recently created</option></select></label>
            </div>
            <div className="mt-task-list">
              {visibleTasks.length ? visibleTasks.map((task) => taskRow(task, true, true)) : empty("No tasks here", "Add a task or change the filters.")}
            </div>
          </section>
        </>}

        {tab === "calendar" && <>
          <div className="mt-heading">
            <div><span className="mt-eyebrow">SEE THE BIG PICTURE</span><h1>Your calendar</h1><p>Tasks and personal events, together in one place.</p></div>
            <div className="mt-calendar-actions"><button className="mt-secondary" onClick={() => openEventModal()}>＋ Add event</button><button className="mt-primary" onClick={() => openTaskModal(undefined, { date: picked })}>＋ Add task</button></div>
          </div>
          <div className="mt-calendar-layout">
            <section className="mt-panel">
              <div className="mt-calendar-head">
                <div className="mt-calendar-nav"><button aria-label="Previous period" onClick={() => navigateCalendar(-1)}>←</button><button className="mt-today-button" onClick={goToToday}>Today</button><button aria-label="Next period" onClick={() => navigateCalendar(1)}>→</button></div>
                <h2>{calendarTitle}</h2>
                <div className="mt-view-switch" role="group" aria-label="Calendar view">
                  {(["month", "week", "day"] as CalendarView[]).map((view) => <button key={view} className={calendarView === view ? "active" : ""} onClick={() => setCalendarView(view)}>{view[0].toUpperCase() + view.slice(1)}</button>)}
                </div>
              </div>
              {calendarView === "month" && <div className="mt-calendar">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <b key={day}>{day}</b>)}
                {monthDays.map((day) => {
                  const key = dateKey(day);
                  const count = calendarItems.filter((item) => item.date === key).length;
                  return <button key={key} className={(day.getMonth() !== month.getMonth() ? "outside " : "") + (picked === key ? "picked " : "") + (key === today() ? "today" : "")} onClick={() => setPicked(key)}>
                    <span>{day.getDate()}</span>{count > 0 && <i aria-label={`${count} scheduled item${count === 1 ? "" : "s"}`}>{count}</i>}
                  </button>;
                })}
              </div>}
              {calendarView === "week" && <div className="mt-week-grid">
                {weekDays.map((day) => {
                  const key = dateKey(day);
                  const items = calendarItems.filter((item) => item.date === key);
                  return <button key={key} className={picked === key ? "picked" : ""} onClick={() => setPicked(key)}>
                    <small>{day.toLocaleDateString(undefined, { weekday: "short" })}</small><b>{day.getDate()}</b>
                    {items.length > 0 && <span>{items.length} item{items.length === 1 ? "" : "s"}</span>}
                    {items.slice(0, 3).map((item) => <i key={`${item.type}-${item.id}`} className={item.type}>{item.type === "task" && item.task.schoolType ? `${item.task.schoolType}: ` : ""}{item.title}</i>)}
                  </button>;
                })}
              </div>}
              {calendarView === "day" && <div className="mt-day-view"><b>{localDate(picked).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</b>{pickedItems.length ? pickedItems.map((item) => <div key={`${item.type}-${item.id}`} className={"mt-calendar-day-item " + item.type}><span>{item.type === "task" ? item.task.schoolType ?? "Task" : "Event"}</span><b>{item.title}</b></div>) : empty("Nothing planned", "This day is clear for now.")}</div>}
            </section>
            <section className="mt-panel mt-agenda">
              <span className="mt-eyebrow">SELECTED DAY</span>
              <h2 className="mt-selected-date">{localDate(picked).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>
              {pickedItems.length ? pickedItems.map((item) => item.type === "task"
                ? taskRow(item.task, false, true)
                : <div className="mt-event-row" key={item.event.id}>
                  <div><span>Personal event</span><b>{item.event.title}</b>{item.event.description && <small>{item.event.description}</small>}</div>
                  <button onClick={() => openEventModal(item.event)}>Edit</button><button className="delete-small" aria-label={`Delete ${item.event.title}`} onClick={() => deleteEvent(item.event.id)}>×</button>
                </div>)
                : empty("Nothing planned", "This day is clear for now.")}
              <div className="mt-agenda-actions"><button className="mt-add-inline" onClick={() => openTaskModal(undefined, { date: picked })}>＋ Add task</button><button className="mt-add-inline" onClick={() => openEventModal()}>＋ Add event</button></div>
            </section>
          </div>
        </>}

        {tab === "school" && <SchoolView data={data} setData={setData} requestAddWork={requestAddSchoolwork} onAddWorkRequestHandled={handleSchoolworkRequestHandled} />}

        {tab === "notes" && <><div className="mt-heading"><div><span className="mt-eyebrow">SAVE YOUR THOUGHTS</span><h1>Your notes</h1><p>Keep ideas and class notes close by.</p></div><button className="mt-primary" onClick={() => showModal("note")}>＋ New note</button></div><div className="mt-cards">{data.notes.map((note) => <article className="mt-panel mt-note" key={note.id}><input aria-label="Note title" value={note.title} onChange={(e) => setData((old) => ({ ...old, notes: old.notes.map((n) => n.id === note.id ? { ...n, title: e.target.value } : n) }))} />{(note.classId || note.classLabel || note.topic) && <small className="mt-note-link">{note.classId ? data.classes.find((item) => item.id === note.classId)?.name ?? note.classLabel : note.classLabel}{note.topic ? ` · ${note.topic}` : ""}</small>}<textarea aria-label="Note content" value={note.body} onChange={(e) => setData((old) => ({ ...old, notes: old.notes.map((n) => n.id === note.id ? { ...n, body: e.target.value } : n) }))} placeholder="Start writing..." /><button onClick={() => setData((old) => ({ ...old, notes: old.notes.filter((n) => n.id !== note.id) }))}>Delete note</button></article>)}{!data.notes.length && empty("A blank page", "Create a note to save an idea.")}</div></>}

        {["projects", "achievements", "goals", "habits"].includes(tab) && <PersonalWorkspaceView tab={tab as "projects" | "achievements" | "goals" | "habits"} data={data} setData={setData} />}

        {tab === "portfolio" && <><div className="mt-heading"><div><span className="mt-eyebrow">SHOW WHAT YOU HAVE MADE</span><h1>Your portfolio</h1><p>A private collection of projects and milestones. Public sharing is not enabled in this demo.</p></div><button className="mt-primary" onClick={() => setTab("projects")}>＋ Add a project</button></div><section className="mt-panel mt-portfolio-intro"><div className="mt-portfolio-avatar">{data.name.slice(0,1).toUpperCase()}</div><div><h2>{data.name || "Your name"}</h2><p>Student · Building, learning, and exploring</p><small>{data.projects.length} projects · {data.awards.length} achievements</small></div></section><div className="mt-cards mt-portfolio-grid">{data.projects.map((project) => {
          const progress = getProjectProgress(project, data.tasks);
          return <article className="mt-panel mt-project-card" key={project.id}><span className="mt-project-symbol">◇</span><h2>{project.title}</h2><p>{project.detail}</p><div className="mt-bar"><i style={{ width: `${progress}%` }} /></div><small>{progress}% complete</small></article>;
        })}</div></>}

        {tab === "inbox" && <><div className="mt-heading"><div><span className="mt-eyebrow">STAY IN THE LOOP</span><h1>Your inbox</h1><p>Helpful reminders from your own workspace.</p></div></div><div className="mt-panel">{data.tasks.filter((task) => !task.done && task.date <= today()).length ? data.tasks.filter((task) => !task.done && task.date <= today()).map((task) => <div className="mt-inbox-item" key={task.id}><span>!</span><div><b>{task.date < today() ? "Past due task" : "Due today"}</b><p>{task.title} · {task.area}</p></div><button onClick={() => {setTab("planner");setSearch(task.title);}}>View task</button></div>) : empty("You&apos;re all caught up", "When tasks are due, reminders will appear here.")}</div></>}

        {tab === "settings" && <><div className="mt-heading"><div><span className="mt-eyebrow">MAKE IT YOURS</span><h1>Workspace settings</h1><p>Change the basics of your space.</p></div></div><div className="mt-cards mt-settings"><section className="mt-panel"><h2>Your profile</h2><p>Change the name shown in your workspace.</p><label>Display name<input value={data.name} maxLength={40} onChange={(e) => setData((old) => ({ ...old, name: e.target.value }))} /></label><div className="mt-info"><b>Storage: this browser only</b><small>Your information does not sync to another device yet.</small></div></section><section className="mt-panel"><h2>Data and privacy</h2><p>Keep a copy of the information in this demo.</p><button className="mt-secondary" onClick={() => exportWorkspaceData(data)}>Download my data ↓</button><div className="mt-info"><b>Demo mode</b><small>Sign-up, login, and cloud sync are not connected yet.</small></div><button className="mt-danger" onClick={() => { if (confirm("Replace your local changes with the example data?")) setData(createStarterData()); }}>Reset example data</button></section></div></>}
        <footer className="mt-footer"><b>MeritTrail</b><span>Your journey, all in one place.</span><small>Demo workspace · Saved in this browser</small></footer>
      </div>
    </main>

    {modal && <div className="mt-modal-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}><form className="mt-modal" onSubmit={saveForm}><div className="mt-modal-head"><div><span className="mt-eyebrow">{editingTaskId || editingEventId ? "UPDATE YOUR WORKSPACE" : "ADD TO YOUR WORKSPACE"}</span><h2>{modal === "task" ? (editingTaskId ? "Edit task" : "New task") : modal === "event" ? (editingEventId ? "Edit event" : "New personal event") : modal === "note" ? "New note" : modal === "project" ? "New project" : modal === "goal" ? "New goal" : modal === "habit" ? "New habit" : "New achievement"}</h2></div><button type="button" onClick={closeModal} aria-label="Close dialog">×</button></div>
      <label>{modal === "task" ? "Task name" : modal === "event" ? "Event name" : modal === "note" ? "Note title" : modal === "project" ? "Project name" : modal === "goal" ? "Goal name" : modal === "habit" ? "Habit name" : "Achievement name"}<input required autoFocus value={form.title || ""} onChange={(e) => changeForm("title", e.target.value)} placeholder="Give it a name..." /></label>
      {modal === "task" && <><label>Class or area<input value={form.area || ""} onChange={(e) => changeForm("area", e.target.value)} placeholder="e.g. Chemistry or Personal" list="mt-classes" /><datalist id="mt-classes">{data.classes.map((c) => <option key={c.id} value={c.name} />)}</datalist></label><div className="mt-two"><label>Due date<input type="date" value={form.date || ""} onChange={(e) => changeForm("date", e.target.value)} /></label><label>Priority<select value={form.priority || "Medium"} onChange={(e) => changeForm("priority", e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label></div><label>Description<textarea rows={3} value={form.description || ""} onChange={(e) => changeForm("description", e.target.value)} placeholder="Add helpful details..." /></label><label>Subtasks <small>One step per line</small><textarea rows={3} value={form.subtasks || ""} onChange={(e) => changeForm("subtasks", e.target.value)} placeholder={"Gather materials\nReview the notes"} /></label></>}
      {modal === "event" && <><label>Date<input required type="date" value={form.date || ""} onChange={(e) => changeForm("date", e.target.value)} /></label><label>Description<textarea rows={3} value={form.description || ""} onChange={(e) => changeForm("description", e.target.value)} placeholder="Optional details..." /></label></>}
      {modal === "note" && <label>Note<textarea rows={5} value={form.body || ""} onChange={(e) => changeForm("body", e.target.value)} placeholder="Write something down..." /></label>}
      {modal === "project" && <><label>Description<input value={form.detail || ""} onChange={(e) => changeForm("detail", e.target.value)} placeholder="What are you working on?" /></label><label>Starting progress: {form.progress || "0"}%<input type="range" min="0" max="100" step="5" value={form.progress || "0"} onChange={(e) => changeForm("progress", e.target.value)} /></label></>}
      {modal === "achievement" && <><label>Details<textarea rows={3} value={form.detail || ""} onChange={(e) => changeForm("detail", e.target.value)} placeholder="What did you accomplish?" /></label><label>Date<input type="date" value={form.date || today()} onChange={(e) => changeForm("date", e.target.value)} /></label></>}
      {(modal === "goal" || modal === "habit") && <><label>Description<textarea rows={3} value={form.detail || ""} onChange={(e) => changeForm("detail", e.target.value)} placeholder="What does this mean to you?" /></label>{modal === "goal" && <label>Target date<input type="date" value={form.date || today()} onChange={(e) => changeForm("date", e.target.value)} /></label>}</>}
      <div className="mt-modal-actions"><button type="button" className="mt-secondary" onClick={closeModal}>Cancel</button><button className="mt-primary" type="submit">Save</button></div>
    </form></div>}
  </div>;
}

function Stat({ label, value, note, icon }: { label: string; value: number; note: string; icon: string }) {
  return <div className="mt-stat"><span>{label}</span><b>{value}</b><small>{note}</small><i>{icon}</i></div>;
}
function PanelHead({ title, sub, action, onAction }: { title: string; sub: string; action: string; onAction: () => void }) {
  return <div className="mt-panel-head"><div><h2>{title}</h2><p>{sub}</p></div><button onClick={onAction}>{action}</button></div>;
}
