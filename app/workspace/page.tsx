"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import "./workspace.css";

type Tab = "overview" | "planner" | "calendar" | "school" | "notes" | "projects" | "goals" | "habits" | "achievements" | "portfolio" | "inbox" | "settings";
type Task = { id: string; title: string; area: string; date: string; priority: string; done: boolean };
type ClassItem = { id: string; name: string; teacher: string; period: string };
type Note = { id: string; title: string; body: string };
type Project = { id: string; title: string; detail: string; progress: number };
type Award = { id: string; title: string; detail: string; date: string };
type Goal = { id: string; title: string; detail: string; target: string; done: boolean };
type Habit = { id: string; title: string; detail: string; days: string[] };
type Data = { name: string; tasks: Task[]; classes: ClassItem[]; notes: Note[]; projects: Project[]; awards: Award[]; goals: Goal[]; habits: Habit[] };

const KEY = "merittrail-workspace-v1";
const dateKey = (date: Date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
const today = () => dateKey(new Date());
const id = () => Math.random().toString(36).slice(2, 10);
const starter: Data = {
  name: "Alex",
  tasks: [
    { id: "t1", title: "Review biology notes", area: "Biology", date: today(), priority: "Normal", done: true },
    { id: "t2", title: "Finish history outline", area: "History", date: today(), priority: "High", done: false },
    { id: "t3", title: "Work on science project", area: "Science", date: today(), priority: "Normal", done: false },
    { id: "t4", title: "Read for 20 minutes", area: "Personal", date: today(), priority: "Low", done: false }
  ],
  classes: [
    { id: "c1", name: "Algebra II", teacher: "Ms. Parker", period: "1st period" },
    { id: "c2", name: "Chemistry", teacher: "Mr. Lee", period: "2nd period" },
    { id: "c3", name: "Computer Science", teacher: "Ms. Chen", period: "3rd period" },
    { id: "c4", name: "English", teacher: "Mr. Brooks", period: "4th period" }
  ],
  notes: [{ id: "n1", title: "Ideas for my next project", body: "Things I want to try:\n- Make the layout easier to use\n- Keep the colors simple" }],
  projects: [{ id: "p1", title: "Website redesign", detail: "Plan and build a cleaner student website.", progress: 72 }, { id: "p2", title: "Robotics build", detail: "Track design, build, and testing work.", progress: 35 }],
  awards: [{ id: "a1", title: "First project milestone", detail: "Finished the first working version of a personal project.", date: today() }],
  goals: [{ id: "g1", title: "Build a personal portfolio", detail: "Collect projects and work I am proud of.", target: "2027-03-01", done: false }],
  habits: [{ id: "h1", title: "Read for 15 minutes", detail: "A small daily reading session.", days: [] }]
};
const nav: { id: Tab; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "⌂" }, { id: "planner", label: "Planner", icon: "◷" },
  { id: "calendar", label: "Calendar", icon: "▦" }, { id: "school", label: "School", icon: "▤" },
  { id: "notes", label: "Notes", icon: "▧" }, { id: "projects", label: "Projects", icon: "◇" },
  { id: "goals", label: "Goals", icon: "◎" }, { id: "habits", label: "Habits", icon: "↗" }, { id: "achievements", label: "Achievements", icon: "✳" }, { id: "portfolio", label: "Portfolio", icon: "▣" }, { id: "inbox", label: "Inbox", icon: "♧" }
];

export default function WorkspacePage() {
  const [data, setData] = useState<Data>(starter);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [form, setForm] = useState<Record<string, string>>({});
  const [month, setMonth] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [picked, setPicked] = useState(today());
  const [filter, setFilter] = useState("All");
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) { const parsed = JSON.parse(saved) as Partial<Data>; setData({ ...starter, ...parsed, goals: parsed.goals ?? starter.goals, habits: parsed.habits ?? starter.habits }); }
    } catch { setToast("Could not read saved browser data."); }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(data)); }, [data, ready]);

  const tasksToday = data.tasks.filter((task) => task.date === today());
  const completed = data.tasks.filter((task) => task.done).length;
  const open = data.tasks.filter((task) => !task.done);
  const visibleTasks = useMemo(() => data.tasks.filter((task) => {
    const matchesFilter = filter === "All" || (filter === "To do" ? !task.done : task.done);
    const term = search.toLowerCase();
    const matchesSearch = !term || (task.title + " " + task.area).toLowerCase().includes(term);
    return matchesFilter && matchesSearch;
  }), [data.tasks, filter, search]);
  const monthDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => { const day = new Date(start); day.setDate(start.getDate() + i); return day; });
  }, [month]);
  const pickedTasks = data.tasks.filter((task) => task.date === picked);
  const heading = nav.find((item) => item.id === tab)?.label || "Settings";
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";

  function showModal(kind: string, defaults: Record<string, string> = {}) {
    setForm({ date: picked || today(), priority: "Normal", progress: "0", ...defaults });
    setModal(kind);
  }
  function changeForm(key: string, value: string) { setForm((old) => ({ ...old, [key]: value })); }
  function saveForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const newId = id();
    if (modal === "task") setData((old) => ({ ...old, tasks: [{ id: newId, title: form.title, area: form.area || "Personal", date: form.date || today(), priority: form.priority || "Normal", done: false }, ...old.tasks] }));
    if (modal === "class") setData((old) => ({ ...old, classes: [...old.classes, { id: newId, name: form.title, teacher: form.teacher || "Not set", period: form.period || "Not set" }] }));
    if (modal === "note") setData((old) => ({ ...old, notes: [{ id: newId, title: form.title, body: form.body || "" }, ...old.notes] }));
    if (modal === "project") setData((old) => ({ ...old, projects: [...old.projects, { id: newId, title: form.title, detail: form.detail || "", progress: Number(form.progress) || 0 }] }));
    if (modal === "achievement") setData((old) => ({ ...old, awards: [{ id: newId, title: form.title, detail: form.detail || "", date: form.date || today() }, ...old.awards] }));
    if (modal === "goal") setData((old) => ({ ...old, goals: [{ id: newId, title: form.title, detail: form.detail || "", target: form.date || today(), done: false }, ...old.goals] }));
    if (modal === "habit") setData((old) => ({ ...old, habits: [{ id: newId, title: form.title, detail: form.detail || "", days: [] }, ...old.habits] }));
    setModal("");
    setToast("Saved in this browser.");
    window.setTimeout(() => setToast(""), 2200);
  }
  function toggleTask(taskId: string) { setData((old) => ({ ...old, tasks: old.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task) })); }
  function deleteTask(taskId: string) { setData((old) => ({ ...old, tasks: old.tasks.filter((task) => task.id !== taskId) })); }
  function empty(title: string, detail: string) { return <div className="empty"><span>✳</span><b>{title}</b><p>{detail}</p></div>; }
  function taskRow(task: Task, withDate = false) {
    return <div className={"task-row " + (task.done ? "done" : "")} key={task.id}>
      <button className="task-check" onClick={() => toggleTask(task.id)} aria-label="Toggle task">{task.done ? "✓" : ""}</button>
      <span className="task-title"><b>{task.title}</b><small>{task.area}</small></span>
      {withDate && <span className="task-date">{new Date(task.date + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>}
      <span className={"priority " + task.priority.toLowerCase()}>{task.priority}</span>
      <button className="delete-small" onClick={() => deleteTask(task.id)} aria-label="Delete task">×</button>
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
        <div className="mt-demo"><b>You're exploring a sample workspace.</b> Changes save in this browser only. Accounts and cloud sync are not connected yet.</div>
        {toast && <div className="mt-toast">{toast}</div>}

        {tab === "overview" && <>
          <div className="mt-heading"><div><span className="mt-eyebrow">YOUR SPACE</span><h1>{greeting}, {data.name} <em>✳</em></h1><p>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}. Take things one step at a time.</p></div><button className="mt-primary" onClick={() => showModal("task")}>＋ Add a task</button></div>
          <div className="mt-stats">
            <Stat label="Open tasks" value={open.length} note="Things still on your list" icon="◷" />
            <Stat label="Completed" value={completed} note="Tasks you've checked off" icon="✓" />
            <Stat label="Classes" value={data.classes.length} note="In your school space" icon="▤" />
            <Stat label="Projects" value={data.projects.length} note="Ideas you're working on" icon="◇" />
          </div>
          <div className="mt-grid">
            <section className="mt-panel"><PanelHead title="Today's focus" sub="A short list to help you get moving." action="View planner ↗" onAction={() => setTab("planner")} />
              <div className="mt-progress-caption"><b>{tasksToday.filter((task) => task.done).length} of {tasksToday.length}</b> done today</div><div className="mt-bar"><i style={{ width: (tasksToday.length ? tasksToday.filter((task) => task.done).length / tasksToday.length * 100 : 0) + "%" }} /></div>
              {tasksToday.length ? tasksToday.map((task) => taskRow(task)) : empty("Nothing due today", "Add a task whenever something comes up.")}
              <button className="mt-add-inline" onClick={() => showModal("task")}>＋ Add another task</button>
            </section>
            <section className="mt-panel"><PanelHead title="Coming up" sub="Your next few deadlines." action="Calendar ↗" onAction={() => setTab("calendar")} />
              {data.tasks.filter((task) => !task.done && task.date >= today()).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4).map((task) => <div className="mt-upcoming" key={task.id}><b>{new Date(task.date + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}</b><span>{task.title}<small>{task.area}</small></span></div>)}
              {!data.tasks.some((task) => !task.done && task.date >= today()) && empty("You're all caught up", "New deadlines will show here.")}
            </section>
            <section className="mt-panel"><PanelHead title="Your classes" sub="Your school day, in one place." action="All classes ↗" onAction={() => setTab("school")} />
              <div className="mt-class-list">{data.classes.slice(0, 4).map((item, i) => <div key={item.id}><i className={"class-dot dot-" + (i % 4)} /><span><b>{item.name}</b><small>{item.period}</small></span></div>)}</div>
            </section>
            <section className="mt-panel"><PanelHead title="Project progress" sub="Keep your ideas moving." action="Projects ↗" onAction={() => setTab("projects")} />
              {data.projects.slice(0, 3).map((project) => <div className="mt-project-progress" key={project.id}><div><b>{project.title}</b><span>{project.progress}%</span></div><div className="mt-bar"><i style={{ width: project.progress + "%" }} /></div></div>)}
            </section>
          </div>
        </>}

        {tab === "planner" && <><div className="mt-heading"><div><span className="mt-eyebrow">MAKE A PLAN</span><h1>Your planner</h1><p>Keep track of what needs to get done.</p></div><button className="mt-primary" onClick={() => showModal("task")}>＋ New task</button></div><section className="mt-panel mt-planner"><div className="mt-filters">{["All", "To do", "Completed"].map((f) => <button key={f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>{f}</button>)}<small>{visibleTasks.length} tasks</small></div>{visibleTasks.length ? visibleTasks.sort((a, b) => a.date.localeCompare(b.date)).map((task) => taskRow(task, true)) : empty("No tasks here", "Add a task or change the filter.")}</section></>}

        {tab === "calendar" && <><div className="mt-heading"><div><span className="mt-eyebrow">SEE THE BIG PICTURE</span><h1>Your calendar</h1><p>Pick a day to see what's planned.</p></div><button className="mt-primary" onClick={() => showModal("task", { date: picked })}>＋ Add task</button></div><div className="mt-calendar-layout"><section className="mt-panel"><div className="mt-calendar-head"><button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>←</button><h2>{month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2><button onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>→</button></div><div className="mt-calendar">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <b key={day}>{day}</b>)}{monthDays.map((day) => { const key = dateKey(day); const count = data.tasks.filter((task) => task.date === key).length; return <button key={key} className={(day.getMonth() !== month.getMonth() ? "outside " : "") + (picked === key ? "picked " : "") + (key === today() ? "today" : "")} onClick={() => setPicked(key)}><span>{day.getDate()}</span>{count > 0 && <i>{count}</i>}</button>; })}</div></section><section className="mt-panel"><span className="mt-eyebrow">SELECTED DAY</span><h2 className="mt-selected-date">{new Date(picked + "T12:00:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>{pickedTasks.length ? pickedTasks.map((task) => taskRow(task)) : empty("Nothing planned", "This day is clear for now.")}<button className="mt-add-inline" onClick={() => showModal("task", { date: picked })}>＋ Add to this day</button></section></div></>}

        {tab === "school" && <><div className="mt-heading"><div><span className="mt-eyebrow">YOUR SCHOOL SPACE</span><h1>Your classes</h1><p>Keep the details for each class together.</p></div><button className="mt-primary" onClick={() => showModal("class")}>＋ Add class</button></div><div className="mt-cards">{data.classes.map((item, i) => <article className="mt-panel mt-class-card" key={item.id}><i className={"class-band band-" + (i % 4)} /><div className="mt-class-letter">{item.name.slice(0, 1)}</div><h2>{item.name}</h2><p>{item.teacher}</p><small>{item.period}</small><div className="mt-card-foot"><span>{data.tasks.filter((task) => task.area === item.name && !task.done).length} open tasks</span><button onClick={() => showModal("task", { area: item.name })}>＋ Add task</button></div></article>)}{!data.classes.length && empty("No classes yet", "Add your first class.")}</div></>}

        {tab === "notes" && <><div className="mt-heading"><div><span className="mt-eyebrow">SAVE YOUR THOUGHTS</span><h1>Your notes</h1><p>Keep ideas and class notes close by.</p></div><button className="mt-primary" onClick={() => showModal("note")}>＋ New note</button></div><div className="mt-cards">{data.notes.map((note) => <article className="mt-panel mt-note" key={note.id}><input aria-label="Note title" value={note.title} onChange={(e) => setData((old) => ({ ...old, notes: old.notes.map((n) => n.id === note.id ? { ...n, title: e.target.value } : n) }))} /><textarea aria-label="Note content" value={note.body} onChange={(e) => setData((old) => ({ ...old, notes: old.notes.map((n) => n.id === note.id ? { ...n, body: e.target.value } : n) }))} placeholder="Start writing..." /><button onClick={() => setData((old) => ({ ...old, notes: old.notes.filter((n) => n.id !== note.id) }))}>Delete note</button></article>)}{!data.notes.length && empty("A blank page", "Create a note to save an idea.")}</div></>}

        {tab === "projects" && <><div className="mt-heading"><div><span className="mt-eyebrow">TURN IDEAS INTO ACTION</span><h1>Your projects</h1><p>Track the work you're building, learning, and exploring.</p></div><button className="mt-primary" onClick={() => showModal("project")}>＋ New project</button></div><div className="mt-cards">{data.projects.map((project) => <article className="mt-panel mt-project-card" key={project.id}><span className="mt-project-symbol">◇</span><h2>{project.title}</h2><p>{project.detail}</p><div className="mt-project-progress"><div><span>Progress</span><b>{project.progress}%</b></div><div className="mt-bar"><i style={{ width: project.progress + "%" }} /></div></div><div className="mt-project-buttons"><button onClick={() => setData((old) => ({ ...old, projects: old.projects.map((p) => p.id === project.id ? { ...p, progress: Math.max(0, p.progress - 10) } : p) }))}>− 10%</button><button onClick={() => setData((old) => ({ ...old, projects: old.projects.map((p) => p.id === project.id ? { ...p, progress: Math.min(100, p.progress + 10) } : p) }))}>+ 10%</button><button onClick={() => setData((old) => ({ ...old, projects: old.projects.filter((p) => p.id !== project.id) }))}>Delete</button></div></article>)}{!data.projects.length && empty("Start something new", "Add a project to track its progress.")}</div></>}

        {tab === "achievements" && <><div className="mt-heading"><div><span className="mt-eyebrow">YOUR PROGRESS MATTERS</span><h1>Your achievements</h1><p>Save the things you've worked for.</p></div><button className="mt-primary" onClick={() => showModal("achievement")}>＋ Add achievement</button></div><div className="mt-awards">{data.awards.map((award) => <article className="mt-panel mt-award" key={award.id}><span>✦</span><div><h2>{award.title}</h2><p>{award.detail}</p><small>{award.date}</small></div><button onClick={() => setData((old) => ({ ...old, awards: old.awards.filter((a) => a.id !== award.id) }))}>Remove</button></article>)}{!data.awards.length && empty("Your story starts here", "Add an award or a milestone.")}</div></>}

        {tab === "goals" && <><div className="mt-heading"><div><span className="mt-eyebrow">THINK BEYOND TODAY</span><h1>Your goals</h1><p>Break big plans into small steps. Move at your own pace.</p></div><button className="mt-primary" onClick={() => showModal("goal")}>＋ New goal</button></div><div className="mt-cards">{data.goals.map((goal) => <article className="mt-panel mt-goal-card" key={goal.id}><div className="mt-goal-top"><span>◎ Goal</span><button onClick={() => setData((old) => ({ ...old, goals: old.goals.map((g) => g.id === goal.id ? { ...g, done: !g.done } : g) }))}>{goal.done ? "Reopen" : "Mark complete"}</button></div><h2>{goal.title}</h2><p>{goal.detail}</p><small>Target: {goal.target}</small><div className="mt-goal-bottom"><b>{goal.done ? "Completed" : "In progress"}</b><button onClick={() => setData((old) => ({ ...old, goals: old.goals.filter((g) => g.id !== goal.id) }))}>Delete</button></div></article>)}{!data.goals.length && empty("Start with one goal", "It can be small. You can change it anytime.")}</div></>}

        {tab === "habits" && <><div className="mt-heading"><div><span className="mt-eyebrow">SMALL STEPS ADD UP</span><h1>Your habits</h1><p>Track routines without pressure or forced streaks.</p></div><button className="mt-primary" onClick={() => showModal("habit")}>＋ Add habit</button></div><div className="mt-cards">{data.habits.map((habit) => <article className="mt-panel mt-habit-card" key={habit.id}><span className="mt-project-symbol">↗</span><h2>{habit.title}</h2><p>{habit.detail}</p><div className="mt-habit-days">{["M","T","W","T","F","S","S"].map((day, i) => <button key={i} className={habit.days.includes(String(i)) ? "checked" : ""} onClick={() => setData((old) => ({ ...old, habits: old.habits.map((h) => h.id === habit.id ? { ...h, days: h.days.includes(String(i)) ? h.days.filter((d) => d !== String(i)) : [...h.days, String(i)] } : h) }))}>{day}</button>)}</div><small>{habit.days.length} of 7 days checked this week</small><button className="mt-text-action" onClick={() => setData((old) => ({ ...old, habits: old.habits.filter((h) => h.id !== habit.id) }))}>Remove habit</button></article>)}{!data.habits.length && empty("Build a routine that works for you", "Add one habit to start.")}</div></>}

        {tab === "portfolio" && <><div className="mt-heading"><div><span className="mt-eyebrow">SHOW WHAT YOU HAVE MADE</span><h1>Your portfolio</h1><p>A private collection of projects and milestones. Public sharing is not enabled in this demo.</p></div><button className="mt-primary" onClick={() => setTab("projects")}>＋ Add a project</button></div><section className="mt-panel mt-portfolio-intro"><div className="mt-portfolio-avatar">{data.name.slice(0,1).toUpperCase()}</div><div><h2>{data.name || "Your name"}</h2><p>Student · Building, learning, and exploring</p><small>{data.projects.length} projects · {data.awards.length} achievements</small></div></section><div className="mt-cards mt-portfolio-grid">{data.projects.map((project) => <article className="mt-panel mt-project-card" key={project.id}><span className="mt-project-symbol">◇</span><h2>{project.title}</h2><p>{project.detail}</p><div className="mt-bar"><i style={{width: project.progress + "%"}} /></div><small>{project.progress}% complete</small></article>)}</div></>}

        {tab === "inbox" && <><div className="mt-heading"><div><span className="mt-eyebrow">STAY IN THE LOOP</span><h1>Your inbox</h1><p>Helpful reminders from your own workspace.</p></div></div><div className="mt-panel">{data.tasks.filter((task) => !task.done && task.date <= today()).length ? data.tasks.filter((task) => !task.done && task.date <= today()).map((task) => <div className="mt-inbox-item" key={task.id}><span>!</span><div><b>{task.date < today() ? "Past due task" : "Due today"}</b><p>{task.title} · {task.area}</p></div><button onClick={() => {setTab("planner");setSearch(task.title);}}>View task</button></div>) : empty("You're all caught up", "When tasks are due, reminders will appear here.")}</div></>}

        {tab === "settings" && <><div className="mt-heading"><div><span className="mt-eyebrow">MAKE IT YOURS</span><h1>Workspace settings</h1><p>Change the basics of your space.</p></div></div><div className="mt-cards mt-settings"><section className="mt-panel"><h2>Your profile</h2><p>Change the name shown in your workspace.</p><label>Display name<input value={data.name} maxLength={40} onChange={(e) => setData((old) => ({ ...old, name: e.target.value }))} /></label><div className="mt-info"><b>Storage: this browser only</b><small>Your information does not sync to another device yet.</small></div></section><section className="mt-panel"><h2>Data and privacy</h2><p>Keep a copy of the information in this demo.</p><button className="mt-secondary" onClick={() => { const link = document.createElement("a"); const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })); link.href = url; link.download = "merittrail-workspace.json"; link.click(); URL.revokeObjectURL(url); }}>Download my data ↓</button><div className="mt-info"><b>Demo mode</b><small>Sign-up, login, and cloud sync are not connected yet.</small></div><button className="mt-danger" onClick={() => { if (confirm("Replace your local changes with the example data?")) setData(starter); }}>Reset example data</button></section></div></>}
        <footer className="mt-footer"><b>MeritTrail</b><span>Your journey, all in one place.</span><small>Demo workspace · Saved in this browser</small></footer>
      </div>
    </main>

    {modal && <div className="mt-modal-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(""); }}><form className="mt-modal" onSubmit={saveForm}><div className="mt-modal-head"><div><span className="mt-eyebrow">ADD TO YOUR WORKSPACE</span><h2>{modal === "task" ? "New task" : modal === "class" ? "New class" : modal === "note" ? "New note" : modal === "project" ? "New project" : modal === "goal" ? "New goal" : modal === "habit" ? "New habit" : "New achievement"}</h2></div><button type="button" onClick={() => setModal("")}>×</button></div>
      <label>{modal === "task" ? "Task name" : modal === "class" ? "Class name" : modal === "note" ? "Note title" : modal === "project" ? "Project name" : modal === "goal" ? "Goal name" : modal === "habit" ? "Habit name" : "Achievement name"}<input required autoFocus value={form.title || ""} onChange={(e) => changeForm("title", e.target.value)} placeholder="Give it a name..." /></label>
      {modal === "task" && <><label>Class or area<input value={form.area || ""} onChange={(e) => changeForm("area", e.target.value)} placeholder="e.g. Chemistry or Personal" list="mt-classes" /><datalist id="mt-classes">{data.classes.map((c) => <option key={c.id} value={c.name} />)}</datalist></label><div className="mt-two"><label>Due date<input type="date" value={form.date || today()} onChange={(e) => changeForm("date", e.target.value)} /></label><label>Priority<select value={form.priority || "Normal"} onChange={(e) => changeForm("priority", e.target.value)}><option>Low</option><option>Normal</option><option>High</option></select></label></div></>}
      {modal === "class" && <><label>Teacher<input value={form.teacher || ""} onChange={(e) => changeForm("teacher", e.target.value)} placeholder="Teacher name" /></label><label>Period<input value={form.period || ""} onChange={(e) => changeForm("period", e.target.value)} placeholder="e.g. 2nd period" /></label></>}
      {modal === "note" && <label>Note<textarea rows={5} value={form.body || ""} onChange={(e) => changeForm("body", e.target.value)} placeholder="Write something down..." /></label>}
      {modal === "project" && <><label>Description<input value={form.detail || ""} onChange={(e) => changeForm("detail", e.target.value)} placeholder="What are you working on?" /></label><label>Starting progress: {form.progress || "0"}%<input type="range" min="0" max="100" step="5" value={form.progress || "0"} onChange={(e) => changeForm("progress", e.target.value)} /></label></>}
      {modal === "achievement" && <><label>Details<textarea rows={3} value={form.detail || ""} onChange={(e) => changeForm("detail", e.target.value)} placeholder="What did you accomplish?" /></label><label>Date<input type="date" value={form.date || today()} onChange={(e) => changeForm("date", e.target.value)} /></label></>}
      {(modal === "goal" || modal === "habit") && <><label>Description<textarea rows={3} value={form.detail || ""} onChange={(e) => changeForm("detail", e.target.value)} placeholder="What does this mean to you?" /></label>{modal === "goal" && <label>Target date<input type="date" value={form.date || today()} onChange={(e) => changeForm("date", e.target.value)} /></label>}</>}
      <div className="mt-modal-actions"><button type="button" className="mt-secondary" onClick={() => setModal("")}>Cancel</button><button className="mt-primary" type="submit">Save</button></div>
    </form></div>}
  </div>;
}

function Stat({ label, value, note, icon }: { label: string; value: number; note: string; icon: string }) {
  return <div className="mt-stat"><span>{label}</span><b>{value}</b><small>{note}</small><i>{icon}</i></div>;
}
function PanelHead({ title, sub, action, onAction }: { title: string; sub: string; action: string; onAction: () => void }) {
  return <div className="mt-panel-head"><div><h2>{title}</h2><p>{sub}</p></div><button onClick={onAction}>{action}</button></div>;
}
