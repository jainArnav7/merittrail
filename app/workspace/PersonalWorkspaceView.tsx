"use client";

import { FormEvent, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import type { AchievementCategory, Award, Goal, Habit, Project, WorkspaceData } from "./storage";
import { getHabitStreak, getHabitWeekCount, getProjectProgress, isHabitScheduledOn } from "./personal-utils";

type PersonalTab = "projects" | "goals" | "habits" | "achievements";
type Props = { tab: PersonalTab; data: WorkspaceData; setData: Dispatch<SetStateAction<WorkspaceData>> };
type FormValues = Record<string, string>;

const makeId = () => Math.random().toString(36).slice(2, 10);
const keyForDate = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
const todayKey = () => keyForDate(new Date());
const weekStart = () => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
};
const categories: AchievementCategory[] = ["Academics", "Competitions", "Technology", "Leadership", "Personal milestone"];
const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function projectProgress(project: Project, data: WorkspaceData) {
  return getProjectProgress(project, data.tasks);
}

export default function PersonalWorkspaceView({ tab, data, setData }: Props) {
  const [dialog, setDialog] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState<FormValues>({});
  const [evidenceError, setEvidenceError] = useState("");
  const [formError, setFormError] = useState("");

  const selectedProject = data.projects.find((project) => project.id === selectedProjectId) ?? null;
  const projects = useMemo(() => data.projects.filter((project) => project.archived === showArchived), [data.projects, showArchived]);

  function openDialog(kind: string, values: FormValues = {}, recordId: string | null = null) {
    setEditingId(recordId);
    setEvidenceError("");
    setFormError("");
    setForm(values);
    setDialog(kind);
  }

  function editProject(project: Project) {
    openDialog("project", {
      title: project.title,
      detail: project.detail,
      startDate: project.startDate,
      deadline: project.deadline,
      status: project.status,
      progress: String(project.progress),
    }, project.id);
  }

  function editAward(award: Award) {
    openDialog("achievement", {
      title: award.title,
      detail: award.detail,
      date: award.date,
      category: award.category,
      issuer: award.issuer,
      evidenceName: award.evidenceName,
      evidenceDataUrl: award.evidenceDataUrl,
    }, award.id);
  }

  function editGoal(goal: Goal) {
    openDialog("goal", {
      title: goal.title,
      detail: goal.detail,
      target: goal.target,
      currentValue: String(goal.currentValue),
      targetValue: String(goal.targetValue),
      unit: goal.unit,
      status: goal.done ? "Completed" : goal.status,
      projectIds: JSON.stringify(goal.projectIds),
      taskIds: JSON.stringify(goal.taskIds),
    }, goal.id);
  }

  function editHabit(habit: Habit) {
    openDialog("habit", {
      title: habit.title,
      detail: habit.detail,
      schedule: habit.schedule,
      scheduledDays: JSON.stringify(habit.scheduledDays),
    }, habit.id);
  }

  function change(key: string, value: string) {
    setFormError("");
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleSelection(field: "projectIds" | "taskIds", itemId: string) {
    const selected = new Set<string>(JSON.parse(form[field] || "[]") as string[]);
    if (selected.has(itemId)) selected.delete(itemId);
    else selected.add(itemId);
    change(field, JSON.stringify(Array.from(selected)));
  }

  function handleEvidence(file?: File) {
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setEvidenceError("Choose an evidence file smaller than 1 MB so it can be saved safely in this browser.");
      return;
    }
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setEvidenceError("Choose an image or PDF file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setEvidenceError("This file could not be read.");
        return;
      }
      setEvidenceError("");
      setForm((current) => ({ ...current, evidenceName: file.name, evidenceDataUrl: reader.result as string }));
    };
    reader.onerror = () => setEvidenceError("This file could not be read.");
    reader.readAsDataURL(file);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.title?.trim();
    if (!title) return;
    if (dialog === "habit" && form.schedule === "Weekly" && !(JSON.parse(form.scheduledDays || "[]") as number[]).length) {
      setFormError("Choose at least one weekday for a weekly habit.");
      return;
    }
    const id = editingId ?? makeId();

    if (dialog === "project") {
      const current = data.projects.find((item) => item.id === editingId);
      const updated: Project = {
        ...(current ?? { id, milestones: [], taskIds: [], archived: false }),
        id,
        title,
        detail: form.detail || "",
        startDate: form.startDate || "",
        deadline: form.deadline || "",
        status: (form.status as Project["status"]) || "Planning",
        progress: Math.max(0, Math.min(100, Number(form.progress) || 0)),
      };
      setData((old) => ({ ...old, projects: current ? old.projects.map((item) => item.id === id ? updated : item) : [updated, ...old.projects] }));
      setSelectedProjectId(id);
    }
    if (dialog === "achievement") {
      const current = data.awards.find((item) => item.id === editingId);
      const updated: Award = {
        ...(current ?? { id }),
        id,
        title,
        detail: form.detail || "",
        date: form.date || todayKey(),
        category: (form.category as AchievementCategory) || "Personal milestone",
        issuer: form.issuer || "",
        evidenceName: form.evidenceName || "",
        evidenceDataUrl: form.evidenceDataUrl || "",
      };
      setData((old) => ({ ...old, awards: current ? old.awards.map((item) => item.id === id ? updated : item) : [updated, ...old.awards] }));
    }
    if (dialog === "goal") {
      const current = data.goals.find((item) => item.id === editingId);
      const status = (form.status as Goal["status"]) || "Active";
      const updated: Goal = {
        ...(current ?? { id }),
        id,
        title,
        detail: form.detail || "",
        target: form.target || "",
        currentValue: Math.max(0, Number(form.currentValue) || 0),
        targetValue: Math.max(0, Number(form.targetValue) || 0),
        unit: form.unit || "",
        status,
        done: status === "Completed",
        projectIds: JSON.parse(form.projectIds || "[]") as string[],
        taskIds: JSON.parse(form.taskIds || "[]") as string[],
      };
      setData((old) => ({ ...old, goals: current ? old.goals.map((item) => item.id === id ? updated : item) : [updated, ...old.goals] }));
    }
    if (dialog === "habit") {
      const current = data.habits.find((item) => item.id === editingId);
      const updated: Habit = {
        ...(current ?? { id, days: [], completedDates: [] }),
        id,
        title,
        detail: form.detail || "",
        schedule: form.schedule === "Weekly" ? "Weekly" : "Daily",
        scheduledDays: JSON.parse(form.scheduledDays || "[]") as number[],
      };
      setData((old) => ({ ...old, habits: current ? old.habits.map((item) => item.id === id ? updated : item) : [updated, ...old.habits] }));
    }
    setDialog("");
  }

  function toggleMilestone(projectId: string, milestoneId: string) {
    setData((old) => ({
      ...old,
      projects: old.projects.map((project) => project.id === projectId
        ? { ...project, milestones: project.milestones.map((milestone) => milestone.id === milestoneId ? { ...milestone, done: !milestone.done } : milestone) }
        : project),
    }));
  }

  function addMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.milestoneTitle?.trim();
    if (!selectedProject || !title) return;
    setData((old) => ({
      ...old,
      projects: old.projects.map((project) => project.id === selectedProject.id
        ? { ...project, milestones: [...project.milestones, { id: makeId(), title, done: false }] }
        : project),
    }));
    setForm({});
  }

  function linkTask(project: Project, taskId: string, linked: boolean) {
    setData((old) => ({
      ...old,
      projects: old.projects.map((item) => item.id === project.id
        ? { ...item, taskIds: linked ? Array.from(new Set([...item.taskIds, taskId])) : item.taskIds.filter((id) => id !== taskId) }
        : item),
    }));
  }

  function toggleHabit(habit: Habit, date: Date) {
    if (!isHabitScheduledOn(habit, date)) return;
    const dateKey = keyForDate(date);
    setData((old) => ({
      ...old,
      habits: old.habits.map((item) => item.id === habit.id
        ? { ...item, completedDates: item.completedDates.includes(dateKey)
          ? item.completedDates.filter((entry) => entry !== dateKey)
          : [...item.completedDates, dateKey] }
        : item),
    }));
  }

  const pageHeading = {
    projects: ["TURN IDEAS INTO ACTION", "Your projects", "Plan, build, and keep track of what matters."],
    achievements: ["YOUR PROGRESS MATTERS", "Your achievements", "Keep a record of what you have actually accomplished."],
    goals: ["THINK BEYOND TODAY", "Your goals", "Set a measurable target and move at your own pace."],
    habits: ["SMALL STEPS ADD UP", "Your habits", "Track routines with a simple, dated record."],
  }[tab];
  const today = new Date();
  const scheduledToday = data.habits.filter((habit) => isHabitScheduledOn(habit, today));

  return <>
    <div className="mt-heading">
      <div><span className="mt-eyebrow">{pageHeading[0]}</span><h1>{pageHeading[1]}</h1><p>{pageHeading[2]}</p></div>
      {tab === "projects" && <button className="mt-primary" onClick={() => openDialog("project", { status: "Planning", progress: "0" })}>＋ New project</button>}
      {tab === "achievements" && <button className="mt-primary" onClick={() => openDialog("achievement", { date: todayKey(), category: "Personal milestone" })}>＋ Add achievement</button>}
      {tab === "goals" && <button className="mt-primary" onClick={() => openDialog("goal", { status: "Active", target: "", currentValue: "0", targetValue: "1", projectIds: "[]", taskIds: "[]" })}>＋ New goal</button>}
      {tab === "habits" && <button className="mt-primary" onClick={() => openDialog("habit", { schedule: "Daily", scheduledDays: "[]" })}>＋ Add habit</button>}
    </div>

    {tab === "projects" && <>
      <div className="mt-personal-toolbar"><span>{projects.length} {showArchived ? "archived" : "active"} project{projects.length === 1 ? "" : "s"}</span><button className="mt-secondary" onClick={() => setShowArchived((value) => !value)}>{showArchived ? "Show active" : "View archived"}</button></div>
      <div className="mt-cards">
        {projects.map((project) => {
          const progress = projectProgress(project, data);
          const linkedTasks = project.taskIds.map((id) => data.tasks.find((task) => task.id === id)).filter((task) => task !== undefined);
          const overdue = !project.archived && project.status !== "Completed" && project.deadline && project.deadline < todayKey();
          return <article className={`mt-panel mt-project-card ${selectedProjectId === project.id ? "selected" : ""}`} key={project.id}>
            <span className="mt-project-symbol">◇</span><span className={`mt-project-status ${project.status.toLowerCase().replace(" ", "-")}`}>{project.archived ? "Archived" : project.status}</span>
            <h2>{project.title}</h2><p>{project.detail || "Add a short description to capture the idea."}</p>
            <div className="mt-project-dates"><span>{project.startDate ? `Started ${project.startDate}` : "No start date"}</span><span className={overdue ? "overdue" : ""}>{project.deadline ? `${overdue ? "Overdue · " : "Due · "}${project.deadline}` : "No deadline"}</span></div>
            <div className="mt-project-progress"><div><span>Progress</span><b>{progress}%</b></div><div className="mt-bar"><i style={{ width: `${progress}%` }} /></div><small>{linkedTasks.length} linked task{linkedTasks.length === 1 ? "" : "s"} · {project.milestones.filter((item) => item.done).length}/{project.milestones.length} milestones</small></div>
            <div className="mt-project-buttons"><button onClick={() => setSelectedProjectId(selectedProjectId === project.id ? null : project.id)}>{selectedProjectId === project.id ? "Hide details" : "Details"}</button><button onClick={() => editProject(project)}>Edit</button><button onClick={() => setData((old) => ({ ...old, projects: old.projects.map((item) => item.id === project.id ? { ...item, archived: !item.archived } : item) }))}>{project.archived ? "Restore" : "Archive"}</button><button onClick={() => { if (confirm(`Delete “${project.title}”? Linked planner tasks will remain, but the project link and milestones will be removed.`)) { setData((old) => ({ ...old, projects: old.projects.filter((item) => item.id !== project.id), goals: old.goals.map((goal) => ({ ...goal, projectIds: goal.projectIds.filter((id) => id !== project.id) })) })); if (selectedProjectId === project.id) setSelectedProjectId(null); } }}>Delete</button></div>
          </article>;
        })}
        {!projects.length && <div className="mt-panel mt-personal-empty"><b>{showArchived ? "No archived projects" : "Start something new"}</b><p>{showArchived ? "Archived projects will be kept here until you restore or delete them." : "Create a project, add milestones, and link planner tasks to track progress."}</p></div>}
      </div>
      {selectedProject && <section className="mt-panel mt-project-detail">
        <div className="mt-panel-head"><div><span className="mt-eyebrow">PROJECT DETAILS</span><h2>{selectedProject.title}</h2><p>{selectedProject.detail || "No description yet."}</p></div><button onClick={() => editProject(selectedProject)}>Edit project</button></div>
        <div className="mt-personal-detail-grid">
          <div><h3>Milestones</h3><form className="mt-inline-add" onSubmit={addMilestone}><input aria-label="Milestone title" required value={form.milestoneTitle || ""} onChange={(event) => change("milestoneTitle", event.target.value)} placeholder="Add a milestone" /><button className="mt-secondary">Add</button></form>
            {selectedProject.milestones.map((milestone) => <div className="mt-personal-list-row" key={milestone.id}><label><input type="checkbox" checked={milestone.done} onChange={() => toggleMilestone(selectedProject.id, milestone.id)} />{milestone.title}</label><button aria-label={`Remove ${milestone.title}`} onClick={() => setData((old) => ({ ...old, projects: old.projects.map((project) => project.id === selectedProject.id ? { ...project, milestones: project.milestones.filter((item) => item.id !== milestone.id) } : project) }))}>×</button></div>)}
            {!selectedProject.milestones.length && <p className="mt-personal-help">Add milestones to calculate progress alongside completed tasks.</p>}
          </div>
          <div><h3>Link planner tasks</h3><div className="mt-linkable-list">{data.tasks.map((task) => <label key={task.id}><input type="checkbox" checked={selectedProject.taskIds.includes(task.id)} onChange={(event) => linkTask(selectedProject, task.id, event.target.checked)} /><span><b>{task.title}</b><small>{task.area}{task.done ? " · completed" : ""}</small></span></label>)}</div>{!data.tasks.length && <p className="mt-personal-help">Create tasks in Planner to link them here.</p>}</div>
        </div>
      </section>}
    </>}

    {tab === "achievements" && <div className="mt-awards">
      {data.awards.slice().sort((a, b) => b.date.localeCompare(a.date)).map((award) => <article className="mt-panel mt-award" key={award.id}>
        <span>✦</span><div><div className="mt-achievement-meta"><b>{award.category}</b><time>{award.date}</time></div><h2>{award.title}</h2><p>{award.detail || "No description added."}</p><small>{award.issuer ? `Issued by ${award.issuer}` : "No issuer added"}{award.evidenceName ? ` · Evidence: ${award.evidenceName}` : ""}</small>
          {award.evidenceDataUrl && <a className="mt-evidence-link" href={award.evidenceDataUrl} download={award.evidenceName || "achievement-evidence"} target="_blank" rel="noreferrer">Open evidence ↗</a>}
        </div><div className="mt-personal-actions"><button onClick={() => editAward(award)}>Edit</button><button className="danger" onClick={() => { if (confirm(`Delete “${award.title}”?`)) setData((old) => ({ ...old, awards: old.awards.filter((item) => item.id !== award.id) })); }}>Delete</button></div>
      </article>)}
      {!data.awards.length && <div className="mt-panel mt-personal-empty"><b>Your story starts here</b><p>Add an achievement you earned. MeritTrail never creates or awards achievements automatically.</p></div>}
    </div>}

    {tab === "goals" && <div className="mt-cards">
      {data.goals.map((goal) => {
        const progress = goal.targetValue > 0 ? Math.min(100, Math.round(goal.currentValue / goal.targetValue * 100)) : goal.done ? 100 : 0;
        const linkedTasks = goal.taskIds.map((id) => data.tasks.find((task) => task.id === id)).filter((task) => task !== undefined);
        const linkedProjects = goal.projectIds.map((id) => data.projects.find((project) => project.id === id)).filter((project) => project !== undefined);
        return <article className={`mt-panel mt-goal-card ${goal.done ? "completed" : ""}`} key={goal.id}>
          <div className="mt-goal-top"><span>◎ {goal.done ? "Completed" : goal.status}</span><div><button onClick={() => setData((old) => ({ ...old, goals: old.goals.map((item) => item.id === goal.id ? { ...item, done: !item.done, status: item.done ? "Active" : "Completed" } : item) }))}>{goal.done ? "Reopen" : "Complete"}</button><button onClick={() => editGoal(goal)}>Edit</button></div></div>
          <h2>{goal.title}</h2><p>{goal.detail || "A goal is easier to reach one step at a time."}</p>
          <div className="mt-goal-measure"><div><b>{goal.currentValue}{goal.unit ? ` ${goal.unit}` : ""}</b><span>{goal.targetValue > 0 ? `of ${goal.targetValue}${goal.unit ? ` ${goal.unit}` : ""}` : "progress so far"}</span><strong>{progress}%</strong></div><div className="mt-bar"><i style={{ width: `${progress}%` }} /></div></div>
          <div className="mt-goal-links"><span>{linkedProjects.length} project{linkedProjects.length === 1 ? "" : "s"} · {linkedTasks.length} task{linkedTasks.length === 1 ? "" : "s"}</span>{goal.target && <time>Target {goal.target}</time>}</div>
          <div className="mt-goal-actions"><button onClick={() => setData((old) => ({ ...old, goals: old.goals.map((item) => item.id === goal.id ? { ...item, currentValue: Math.min(item.targetValue || Number.MAX_SAFE_INTEGER, item.currentValue + 1) } : item) }))}>＋ Add 1 progress</button><button className="danger" onClick={() => { if (confirm(`Delete “${goal.title}”?`)) setData((old) => ({ ...old, goals: old.goals.filter((item) => item.id !== goal.id) })); }}>Delete</button></div>
        </article>;
      })}
      {!data.goals.length && <div className="mt-panel mt-personal-empty"><b>Start with one goal</b><p>Choose something measurable, then connect it to existing projects and planner tasks.</p></div>}
    </div>}

    {tab === "habits" && <>
      <section className="mt-panel mt-habit-today"><div className="mt-panel-head"><div><h2>Today</h2><p>{today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p></div><b>{scheduledToday.filter((habit) => habit.completedDates.includes(todayKey())).length} / {scheduledToday.length} complete</b></div>
        {scheduledToday.map((habit) => <label className="mt-habit-today-row" key={habit.id}><input type="checkbox" checked={habit.completedDates.includes(todayKey())} onChange={() => toggleHabit(habit, today)} /><span>{habit.title}<small>{habit.detail}</small></span></label>)}
        {!scheduledToday.length && <p className="mt-personal-help">No habits scheduled for today. Add a daily habit or choose today in a weekly schedule.</p>}
      </section>
      <div className="mt-cards mt-habits-grid">
        {data.habits.map((habit) => {
          const week = getHabitWeekCount(habit, weekStart());
          const streak = getHabitStreak(habit, today);
          return <article className="mt-panel mt-habit-card" key={habit.id}>
            <div className="mt-habit-card-head"><span className="mt-project-symbol">↗</span><div><h2>{habit.title}</h2><small>{habit.schedule === "Daily" ? "Every day" : `Weekly · ${habit.scheduledDays.map((day) => weekDays[day].slice(0, 3)).join(", ") || "No days selected"}`}</small></div></div>
            <p>{habit.detail || "A small routine, tracked one day at a time."}</p>
            <div className="mt-habit-week"><span>This week</span><b>{week.done}/{week.scheduled} · {streak} day streak</b></div>
            <div className="mt-habit-week-dots">{Array.from({ length: 7 }, (_, index) => {
              const date = new Date(weekStart().getFullYear(), weekStart().getMonth(), weekStart().getDate() + index, 12);
              const dateKey = keyForDate(date);
              const scheduled = isHabitScheduledOn(habit, date);
              return <button key={dateKey} className={`${habit.completedDates.includes(dateKey) ? "checked" : ""} ${scheduled ? "" : "unscheduled"}`} disabled={!scheduled} onClick={() => toggleHabit(habit, date)} aria-label={`${weekDays[index]} ${date.getDate()}${scheduled ? habit.completedDates.includes(dateKey) ? ", completed" : ", mark complete" : ", not scheduled"}`}><small>{weekDays[index].slice(0, 1)}</small><b>{date.getDate()}</b></button>;
            })}</div>
            <div className="mt-personal-actions"><button onClick={() => editHabit(habit)}>Edit</button><button className="danger" onClick={() => { if (confirm(`Delete habit “${habit.title}”? Its completion history will be removed.`)) setData((old) => ({ ...old, habits: old.habits.filter((item) => item.id !== habit.id) })); }}>Delete</button></div>
          </article>;
        })}
        {!data.habits.length && <div className="mt-panel mt-personal-empty"><b>Build a routine that works for you</b><p>Choose daily or select the weekdays you want to track.</p></div>}
      </div>
    </>}

    {dialog && <div className="mt-modal-bg" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(""); }}>
      <form className="mt-modal mt-personal-modal" onSubmit={dialog === "milestone" ? addMilestone : save}>
        <div className="mt-modal-head"><div><span className="mt-eyebrow">{editingId ? "UPDATE YOUR WORKSPACE" : "ADD TO YOUR WORKSPACE"}</span><h2>{editingId ? "Edit " : "New "}{dialog}</h2></div><button type="button" onClick={() => setDialog("")} aria-label="Close dialog">×</button></div>
        {dialog !== "milestone" && <label>{dialog === "project" ? "Project name" : dialog === "goal" ? "Goal name" : dialog === "habit" ? "Habit name" : "Achievement title"}<input required autoFocus value={form.title || ""} onChange={(event) => change("title", event.target.value)} /></label>}
        {dialog === "project" && <>
          <label>Description<textarea rows={3} value={form.detail || ""} onChange={(event) => change("detail", event.target.value)} /></label>
          <div className="mt-two"><label>Start date<input type="date" value={form.startDate || ""} onChange={(event) => change("startDate", event.target.value)} /></label><label>Deadline<input type="date" value={form.deadline || ""} onChange={(event) => change("deadline", event.target.value)} /></label></div>
          <div className="mt-two"><label>Status<select value={form.status || "Planning"} onChange={(event) => change("status", event.target.value)}><option>Planning</option><option>Active</option><option>On hold</option><option>Completed</option></select></label><label>Starting progress<input type="number" min="0" max="100" value={form.progress || "0"} onChange={(event) => change("progress", event.target.value)} /></label></div>
        </>}
        {dialog === "achievement" && <>
          <label>Description<textarea rows={3} value={form.detail || ""} onChange={(event) => change("detail", event.target.value)} /></label>
          <div className="mt-two"><label>Category<select value={form.category || "Personal milestone"} onChange={(event) => change("category", event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Date earned<input required type="date" value={form.date || todayKey()} onChange={(event) => change("date", event.target.value)} /></label></div>
          <label>Issuer (optional)<input value={form.issuer || ""} onChange={(event) => change("issuer", event.target.value)} placeholder="Organization, school, or person" /></label>
          <label>Certificate or evidence (image/PDF, max 1 MB)<input type="file" accept="image/*,application/pdf" onChange={(event) => handleEvidence(event.target.files?.[0])} /></label>
          {form.evidenceName && <div className="mt-evidence-current"><span>{form.evidenceName}</span><button type="button" onClick={() => setForm((current) => ({ ...current, evidenceName: "", evidenceDataUrl: "" }))}>Remove</button></div>}
          {evidenceError && <p className="mt-school-error" role="alert">{evidenceError}</p>}
        </>}
        {dialog === "goal" && <>
          <label>Description<textarea rows={3} value={form.detail || ""} onChange={(event) => change("detail", event.target.value)} /></label>
          <div className="mt-three"><label>Current<input type="number" min="0" step="any" value={form.currentValue || "0"} onChange={(event) => change("currentValue", event.target.value)} /></label><label>Target<input type="number" min="0" step="any" value={form.targetValue || "0"} onChange={(event) => change("targetValue", event.target.value)} /></label><label>Unit<input value={form.unit || ""} onChange={(event) => change("unit", event.target.value)} placeholder="pages" /></label></div>
          <div className="mt-two"><label>Deadline<input type="date" value={form.target || ""} onChange={(event) => change("target", event.target.value)} /></label><label>Status<select value={form.status || "Active"} onChange={(event) => change("status", event.target.value)}><option>Active</option><option>Paused</option><option>Completed</option></select></label></div>
          <fieldset className="mt-link-fieldset"><legend>Connect projects</legend><div className="mt-linkable-list">{data.projects.filter((project) => !project.archived).map((project) => <label key={project.id}><input type="checkbox" checked={(JSON.parse(form.projectIds || "[]") as string[]).includes(project.id)} onChange={() => toggleSelection("projectIds", project.id)} /><span><b>{project.title}</b><small>{project.status}</small></span></label>)}</div></fieldset>
          <fieldset className="mt-link-fieldset"><legend>Connect planner tasks</legend><div className="mt-linkable-list">{data.tasks.map((task) => <label key={task.id}><input type="checkbox" checked={(JSON.parse(form.taskIds || "[]") as string[]).includes(task.id)} onChange={() => toggleSelection("taskIds", task.id)} /><span><b>{task.title}</b><small>{task.area}</small></span></label>)}</div></fieldset>
        </>}
        {dialog === "habit" && <>
          <label>Description<textarea rows={2} value={form.detail || ""} onChange={(event) => change("detail", event.target.value)} /></label>
          <label>Schedule<select value={form.schedule || "Daily"} onChange={(event) => change("schedule", event.target.value)}><option>Daily</option><option>Weekly</option></select></label>
          {form.schedule === "Weekly" && <fieldset className="mt-weekday-fieldset"><legend>Choose days</legend>{weekDays.map((day, index) => {
            const selected = (JSON.parse(form.scheduledDays || "[]") as number[]).includes(index);
            return <label key={day}><input type="checkbox" checked={selected} onChange={() => {
              const days = new Set<number>(JSON.parse(form.scheduledDays || "[]") as number[]);
              if (days.has(index)) days.delete(index); else days.add(index);
              change("scheduledDays", JSON.stringify(Array.from(days).sort()));
            }} />{day}</label>;
          })}</fieldset>}
          {formError && <p className="mt-school-error" role="alert">{formError}</p>}
        </>}
        {dialog === "milestone" && <label>Milestone name<input required autoFocus value={form.milestoneTitle || ""} onChange={(event) => change("milestoneTitle", event.target.value)} /></label>}
        <div className="mt-modal-actions"><button type="button" className="mt-secondary" onClick={() => setDialog("")}>Cancel</button><button className="mt-primary" type="submit">Save</button></div>
      </form>
    </div>}
  </>;
}
