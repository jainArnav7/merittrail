"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type {
  ClassItem,
  SchedulePeriod,
  SchoolworkStatus,
  SchoolworkType,
  Task,
  TaskPriority,
  WorkspaceData,
} from "./storage";
import { getClassGrade, getPeriodsForDate, getScheduleDayType } from "./school-utils";

type Props = {
  data: WorkspaceData;
  setData: Dispatch<SetStateAction<WorkspaceData>>;
  requestAddWork: boolean;
  onAddWorkRequestHandled: () => void;
};
type Modal = "class" | "work" | "schedule" | "period" | "note";
type SchoolForm = Record<string, string>;

const makeId = () => Math.random().toString(36).slice(2, 10);
const todayKey = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const workTypes: SchoolworkType[] = ["assignment", "test", "quiz", "exam"];
const statuses: SchoolworkStatus[] = ["Not Started", "In Progress", "Completed"];

function classGradeFields(classItem?: ClassItem): SchoolForm {
  return {
    title: classItem?.name ?? "",
    teacher: classItem?.teacher ?? "",
    subject: classItem?.subject ?? "",
    room: classItem?.room ?? "",
    color: classItem?.color ?? "#8f88d9",
    description: classItem?.description ?? "",
    gradeMode: classItem?.gradeMode ?? "points",
    manualGrade: classItem?.manualGrade === undefined ? "" : String(classItem.manualGrade),
  };
}

export default function SchoolView({ data, setData, requestAddWork, onAddWorkRequestHandled }: Props) {
  const [modal, setModal] = useState<Modal | null>(null);
  const [form, setForm] = useState<SchoolForm>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [scheduleDate, setScheduleDate] = useState(todayKey());
  const [pendingWorkAfterClass, setPendingWorkAfterClass] = useState(false);
  const handledAddRequest = useRef(false);

  const schoolwork = useMemo(
    () => data.tasks.filter((task) => task.schoolClassId && task.schoolType),
    [data.tasks],
  );
  const upcoming = schoolwork
    .filter((task) => !task.done && task.date >= todayKey())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);
  const overdue = schoolwork.filter((task) => !task.done && task.date && task.date < todayKey()).length;
  const upcomingAssessments = schoolwork.filter((task) => task.schoolType !== "assignment" && !task.done && task.date >= todayKey()).length;
  const recentGrades = schoolwork
    .filter((task) => typeof task.earnedPoints === "number" && typeof task.totalPoints === "number" && task.totalPoints > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);
  const scheduleDayType = getScheduleDayType(data.schedule, scheduleDate);
  const schedulePeriods = getPeriodsForDate(data.schedule, scheduleDate);

  const open = useCallback((nextModal: Modal, values: SchoolForm, recordId: string | null = null) => {
    setForm(values);
    setEditingId(recordId);
    setError("");
    setModal(nextModal);
  }, []);
  function close() {
    if (modal === "class") setPendingWorkAfterClass(false);
    setModal(null);
    setEditingId(null);
    setError("");
  }
  function change(key: string, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }
  const openClass = useCallback((classItem?: ClassItem) => {
    open("class", classGradeFields(classItem), classItem?.id ?? null);
  }, [open]);
  const openWork = useCallback((classId?: string, task?: Task, type: SchoolworkType = "assignment") => {
    const classItem = data.classes.find((item) => item.id === (task?.schoolClassId ?? classId));
    open("work", {
      title: task?.title ?? "",
      classId: task?.schoolClassId ?? classId ?? data.classes[0]?.id ?? "",
      schoolType: task?.schoolType ?? type,
      date: task?.date ?? "",
      priority: task?.priority ?? "Medium",
      schoolStatus: task?.schoolStatus ?? (task?.done ? "Completed" : "Not Started"),
      description: task?.description ?? "",
      topic: task?.topic ?? "",
      studyNotes: task?.studyNotes ?? "",
      earnedPoints: task?.earnedPoints === undefined ? "" : String(task.earnedPoints),
      totalPoints: task?.totalPoints === undefined ? "" : String(task.totalPoints),
      gradeWeight: task?.gradeWeight === undefined ? "" : String(task.gradeWeight),
      area: task?.area ?? classItem?.name ?? "",
    }, task?.id ?? null);
  }, [data.classes, open]);
  function openSchedule() {
    open("schedule", {
      startDate: data.schedule?.startDate ?? todayKey(),
      rotation: data.schedule?.rotation.join(",") ?? "A,B",
      schoolDays: data.schedule?.schoolDays.join(",") ?? "1,2,3,4,5",
    });
  }
  function openPeriod(period?: SchedulePeriod) {
    open("period", {
      title: period?.label ?? `Period ${(data.schedule?.periods.length ?? 0) + 1}`,
      dayType: period?.dayType ?? "A",
      classId: period?.classId ?? data.classes[0]?.id ?? "",
      startTime: period?.startTime ?? "08:00",
      endTime: period?.endTime ?? "08:50",
    }, period?.id ?? null);
  }
  function openNote(classId = "", note?: WorkspaceData["notes"][number]) {
    open("note", {
      title: note?.title ?? "",
      body: note?.body ?? "",
      classId: note?.classId ?? classId,
      topic: note?.topic ?? "",
    }, note?.id ?? null);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (modal === "schedule") {
      const rotation = (form.rotation ?? "").split(",").map((part) => part.trim().toUpperCase()).filter(Boolean);
      const schoolDays = (form.schoolDays ?? "").split(",").map((part) => part.trim()).filter(Boolean).map(Number);
      if (!rotation.length || rotation.some((day) => day !== "A" && day !== "B")) {
        setError("Enter a rotation sequence using A and/or B, separated by commas.");
        return;
      }
      if (!schoolDays.length || schoolDays.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
        setError("Enter school days as weekday numbers from 0 (Sunday) to 6 (Saturday).");
        return;
      }
      setData((old) => ({
        ...old,
        schedule: {
          enabled: true,
          startDate: form.startDate || todayKey(),
          schoolDays: [...new Set(schoolDays)],
          rotation: rotation as Array<"A" | "B">,
          periods: old.schedule?.periods ?? [],
        },
      }));
      close();
      return;
    }

    if (!form.title?.trim()) {
      setError("Add a name before saving.");
      return;
    }
    if (modal === "class") {
      const manualGrade = form.manualGrade?.trim() ? Number(form.manualGrade) : undefined;
      if (manualGrade !== undefined && (!Number.isFinite(manualGrade) || manualGrade < 0 || manualGrade > 100)) {
        setError("Enter a manual grade from 0 to 100.");
        return;
      }
      const existing = data.classes.find((item) => item.id === editingId);
      const updated: ClassItem = {
        ...(existing ?? {}),
        id: existing?.id ?? makeId(),
        name: form.title.trim(),
        teacher: form.teacher?.trim() ?? "",
        period: existing?.period ?? "",
        subject: form.subject?.trim() ?? "",
        room: form.room?.trim() ?? "",
        color: form.color || "#8f88d9",
        description: form.description?.trim() ?? "",
        gradeMode: form.gradeMode === "weighted" ? "weighted" : "points",
        manualGrade,
      };
      setData((old) => ({
        ...old,
        classes: existing
          ? old.classes.map((item) => item.id === existing.id ? updated : item)
          : [...old.classes, updated],
        tasks: existing && existing.name !== updated.name
          ? old.tasks.map((task) => task.schoolClassId === existing.id ? { ...task, area: updated.name } : task)
          : old.tasks,
      }));
      const continueToWork = pendingWorkAfterClass;
      close();
      if (continueToWork) {
        setPendingWorkAfterClass(false);
        openWork(updated.id);
      }
      return;
    }
    if (modal === "work") {
      const classItem = data.classes.find((item) => item.id === form.classId);
      if (!classItem) {
        setError("Choose a class for this schoolwork.");
        return;
      }
      if (!form.date) {
        setError("Choose a due date or assessment date.");
        return;
      }
      const earned = form.earnedPoints?.trim() ? Number(form.earnedPoints) : undefined;
      const possible = form.totalPoints?.trim() ? Number(form.totalPoints) : undefined;
      const weight = form.gradeWeight?.trim() ? Number(form.gradeWeight) : undefined;
      if ((earned === undefined) !== (possible === undefined)) {
        setError("Enter both earned points and total points, or leave both blank.");
        return;
      }
      if (earned !== undefined && possible !== undefined && (!Number.isFinite(earned) || !Number.isFinite(possible) || earned < 0 || possible <= 0 || earned > possible)) {
        setError("Points must be valid, and earned points cannot exceed total points.");
        return;
      }
      if (weight !== undefined && (!Number.isFinite(weight) || weight < 0 || weight > 100)) {
        setError("Enter an optional grade weight from 0 to 100.");
        return;
      }
      const existing = data.tasks.find((task) => task.id === editingId);
      const status = statuses.includes(form.schoolStatus as SchoolworkStatus)
        ? form.schoolStatus as SchoolworkStatus
        : "Not Started";
      const updated: Task = {
        ...(existing ?? {}),
        id: existing?.id ?? makeId(),
        title: form.title.trim(),
        area: classItem.name,
        date: form.date ?? "",
        priority: (form.priority as TaskPriority) || "Medium",
        done: status === "Completed",
        description: form.description ?? "",
        subtasks: existing?.subtasks ?? [],
        createdAt: existing?.createdAt ?? new Date().toISOString(),
        schoolClassId: classItem.id,
        schoolType: workTypes.includes(form.schoolType as SchoolworkType) ? form.schoolType as SchoolworkType : "assignment",
        schoolStatus: status,
        topic: form.topic ?? "",
        studyNotes: form.studyNotes ?? "",
        earnedPoints: earned,
        totalPoints: possible,
        gradeWeight: weight,
      };
      setData((old) => ({
        ...old,
        tasks: existing
          ? old.tasks.map((task) => task.id === existing.id ? updated : task)
          : [updated, ...old.tasks],
      }));
      close();
      return;
    }
    if (modal === "period") {
      if (!data.classes.some((item) => item.id === form.classId)) {
        setError("Add a class before creating a schedule period.");
        return;
      }
      if (!form.startTime || !form.endTime || form.endTime <= form.startTime) {
        setError("Choose a valid start and end time; the end time must be later.");
        return;
      }
      const existing = data.schedule?.periods.find((period) => period.id === editingId);
      const period: SchedulePeriod = {
        id: existing?.id ?? makeId(),
        label: form.title.trim(),
        dayType: form.dayType === "B" || form.dayType === "Regular" ? form.dayType : "A",
        classId: form.classId,
        startTime: form.startTime ?? "",
        endTime: form.endTime ?? "",
      };
      setData((old) => ({
        ...old,
        schedule: old.schedule
          ? { ...old.schedule, periods: existing ? old.schedule.periods.map((item) => item.id === existing.id ? period : item) : [...old.schedule.periods, period] }
          : { enabled: true, startDate: todayKey(), schoolDays: [1, 2, 3, 4, 5], rotation: ["A", "B"], periods: [period] },
      }));
      close();
      return;
    }
    if (modal === "note") {
      const classItem = data.classes.find((item) => item.id === form.classId);
      const existing = data.notes.find((note) => note.id === editingId);
      const note = {
        ...(existing ?? {}),
        id: existing?.id ?? makeId(),
        title: form.title.trim(),
        body: form.body ?? "",
        classId: classItem?.id,
        classLabel: classItem?.name,
        topic: form.topic?.trim() ?? "",
      };
      setData((old) => ({
        ...old,
        notes: existing
          ? old.notes.map((item) => item.id === existing.id ? note : item)
          : [note, ...old.notes],
      }));
      close();
    }
  }

  function moveScheduleDate(days: number) {
    const date = new Date(`${scheduleDate}T12:00:00`);
    date.setDate(date.getDate() + days);
    setScheduleDate(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`);
  }

  useEffect(() => {
    if (!requestAddWork) {
      handledAddRequest.current = false;
      return;
    }
    if (handledAddRequest.current) return;
    handledAddRequest.current = true;
    if (data.classes.length) {
      openWork(data.classes[0].id);
    } else {
      setPendingWorkAfterClass(true);
      openClass();
    }
    onAddWorkRequestHandled();
  }, [requestAddWork, data.classes, onAddWorkRequestHandled, openClass, openWork]);

  function removeClass(classItem: ClassItem) {
    const linkedTasks = data.tasks.filter((task) => task.schoolClassId === classItem.id);
    const linkedNotes = data.notes.filter((note) => note.classId === classItem.id);
    const prompt = `Delete ${classItem.name}? Its ${linkedTasks.length} linked planner task(s) will remain as personal tasks, its ${linkedNotes.length} note(s) will remain in Notes with the class label, and its schedule periods will be removed.`;
    if (!window.confirm(prompt)) return;
    setData((old) => ({
      ...old,
      classes: old.classes.filter((item) => item.id !== classItem.id),
      tasks: old.tasks.map((task) => task.schoolClassId === classItem.id
        ? { ...task, schoolClassId: undefined, area: "Personal" }
        : task),
      notes: old.notes.map((note) => note.classId === classItem.id
        ? { ...note, classId: undefined, classLabel: classItem.name }
        : note),
      schedule: old.schedule
        ? { ...old.schedule, periods: old.schedule.periods.filter((period) => period.classId !== classItem.id) }
        : null,
    }));
  }

  function removeWork(task: Task) {
    if (!window.confirm(`Delete "${task.title}" from this class and the Planner/Calendar? Any linked study task will remain in the Planner as a regular task.`)) return;
    setData((old) => ({
      ...old,
      tasks: old.tasks
        .filter((item) => item.id !== task.id)
        .map((item) => item.relatedSchoolworkId === task.id ? { ...item, relatedSchoolworkId: undefined } : item),
    }));
  }

  function toggleWork(task: Task) {
    const nextDone = !task.done;
    setData((old) => ({
      ...old,
      tasks: old.tasks.map((item) => item.id === task.id
        ? { ...item, done: nextDone, schoolStatus: nextDone ? "Completed" : "Not Started" }
        : item),
    }));
  }

  function addStudyTask(assessment: Task) {
    const existing = data.tasks.find((task) => task.relatedSchoolworkId === assessment.id);
    if (existing) return;
    const studyDate = assessment.date ? new Date(`${assessment.date}T12:00:00`) : null;
    if (studyDate) studyDate.setDate(studyDate.getDate() - 1);
    const classItem = data.classes.find((item) => item.id === assessment.schoolClassId);
    const studyTask: Task = {
      id: makeId(),
      title: `Study: ${assessment.title}`,
      area: classItem?.name ?? assessment.area,
      date: studyDate ? `${studyDate.getFullYear()}-${String(studyDate.getMonth() + 1).padStart(2, "0")}-${String(studyDate.getDate()).padStart(2, "0")}` : "",
      priority: assessment.priority,
      done: false,
      description: assessment.topic ? `Review: ${assessment.topic}` : "",
      subtasks: [],
      createdAt: new Date().toISOString(),
      schoolClassId: assessment.schoolClassId,
      relatedSchoolworkId: assessment.id,
    };
    setData((old) => old.tasks.some((task) => task.relatedSchoolworkId === assessment.id)
      ? old
      : { ...old, tasks: [studyTask, ...old.tasks] });
  }

  const modalTitle = modal === "class" ? editingId ? "Edit class" : "Add a class"
    : modal === "work" ? editingId ? "Edit schoolwork" : "Add schoolwork"
      : modal === "schedule" ? "Set up your schedule"
        : modal === "period" ? editingId ? "Edit period" : "Add a period"
          : editingId ? "Edit note" : "Add a class note";

  return <>
    <div className="mt-heading">
      <div><span className="mt-eyebrow">YOUR SCHOOL SPACE</span><h1>Your classes</h1><p>Classes, schoolwork, assessments, grades, notes, and your optional schedule.</p></div>
      <button className="mt-primary" onClick={() => openClass()}>＋ Add class</button>
    </div>
    <div className="mt-school-summary">
      <div><b>{schoolwork.length}</b><span>schoolwork items</span></div>
      <div><b>{overdue}</b><span>overdue</span></div>
      <div><b>{upcomingAssessments}</b><span>upcoming assessments</span></div>
      <div className="mt-school-summary-actions"><button className="mt-secondary" onClick={openSchedule}>{data.schedule ? "Edit schedule" : "Set up schedule"}</button></div>
    </div>

    <section className="mt-panel mt-schedule-panel">
      <div className="mt-panel-head">
        <div><h2>Schedule for {new Date(`${scheduleDate}T12:00:00`).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</h2><p>{data.schedule?.enabled ? `${scheduleDayType ? `${scheduleDayType}-day` : "No rotation day"} · Optional, based on your setup` : "Set up an optional schedule. No school-day pattern is assumed."}</p></div>
        <div className="mt-schedule-actions"><div className="mt-schedule-nav"><button aria-label="Previous schedule day" onClick={() => moveScheduleDate(-1)}>←</button><button onClick={() => setScheduleDate(todayKey())}>Today</button><button aria-label="Next schedule day" onClick={() => moveScheduleDate(1)}>→</button></div><button onClick={() => data.schedule ? openPeriod() : openSchedule()}>＋ {data.schedule ? "Add period" : "Set up schedule"}</button></div>
      </div>
      {!data.schedule?.enabled
        ? <p className="mt-school-hint">Add your rotation, start date, school days, and class periods when you&apos;re ready.</p>
        : schedulePeriods.length
          ? <div className="mt-period-list">{schedulePeriods.map((period) => {
            const classItem = data.classes.find((item) => item.id === period.classId);
            return <div className="mt-period-row" key={period.id}>
              <span>{period.startTime || "Time not set"}{period.endTime ? ` – ${period.endTime}` : ""}</span>
              <b><i style={{ backgroundColor: classItem?.color ?? "#8f88d9" }} />{classItem?.name ?? "Class removed"}</b>
              <small>{period.label} · {period.dayType}-day</small>
              <button onClick={() => openPeriod(period)}>Edit</button>
              <button aria-label={`Delete ${period.label}`} onClick={() => setData((old) => old.schedule ? { ...old, schedule: { ...old.schedule, periods: old.schedule.periods.filter((item) => item.id !== period.id) } } : old)}>×</button>
            </div>;
          })}</div>
          : <p className="mt-school-hint">No periods are scheduled for this date. Add A-day, B-day, or regular periods above.</p>}
      {data.schedule?.periods.length ? <details className="mt-all-periods"><summary>Manage all {data.schedule.periods.length} period(s)</summary><div className="mt-period-list">{data.schedule.periods.map((period) => {
        const classItem = data.classes.find((item) => item.id === period.classId);
        return <div className="mt-period-row" key={period.id}>
          <span>{period.startTime} – {period.endTime}</span><b><i style={{ backgroundColor: classItem?.color ?? "#8f88d9" }} />{classItem?.name ?? "Class removed"}</b>
          <small>{period.label} · {period.dayType}-day</small><button onClick={() => openPeriod(period)}>Edit</button>
          <button aria-label={`Delete ${period.label}`} onClick={() => setData((old) => old.schedule ? { ...old, schedule: { ...old.schedule, periods: old.schedule.periods.filter((item) => item.id !== period.id) } } : old)}>×</button>
        </div>;
      })}</div></details> : null}
    </section>

    <div className="mt-cards mt-school-cards">
      {data.classes.map((classItem) => {
        const items = schoolwork.filter((task) => task.schoolClassId === classItem.id);
        const classTasks = data.tasks.filter((task) => task.schoolClassId === classItem.id);
        const openItems = classTasks.filter((task) => !task.done);
        const grade = getClassGrade(classItem, data.tasks);
        const gradedCount = items.filter((task) => typeof task.earnedPoints === "number" && typeof task.totalPoints === "number" && task.totalPoints > 0).length;
        const classNotes = data.notes.filter((note) => note.classId === classItem.id);
        return <article className="mt-panel mt-school-class" key={classItem.id}>
          <div className="mt-school-class-top">
            <div className="mt-school-class-title"><i style={{ backgroundColor: classItem.color }} /><div><h2>{classItem.name}</h2><p>{classItem.subject || "Subject not set"}{classItem.room ? ` · Room ${classItem.room}` : ""}</p></div></div>
            <div className="mt-school-class-actions"><button aria-label={`Edit ${classItem.name}`} onClick={() => openClass(classItem)}>Edit</button><button aria-label={`Delete ${classItem.name}`} onClick={() => removeClass(classItem)}>Delete</button></div>
          </div>
          <div className="mt-school-class-meta">{classItem.teacher || "Teacher not set"}{classItem.description ? ` · ${classItem.description}` : ""}</div>
          <div className="mt-grade-card">
            <div><span>Class grade</span><b>{grade ? `${grade.value.toFixed(1)}%` : "Not enough data"}</b><small>{grade ? `${grade.source} grade${grade.source === "Manual" ? " entered by you" : " from recorded work"}` : classItem.gradeMode === "weighted" ? "Add weighted grades or a manual class grade" : "Add assignment points or a manual class grade"}</small></div>
            <span>{classTasks.length ? `${classTasks.filter((task) => task.done).length}/${classTasks.length} planner tasks complete` : "No linked tasks yet"}</span>
          </div>
          {items.length > 0 && <div className="mt-schoolwork-list">{items.slice().sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999")).map((task) => {
            const studyTask = data.tasks.find((item) => item.relatedSchoolworkId === task.id);
            return <div className="mt-schoolwork-row" key={task.id}>
              <button className={`mt-schoolwork-check ${task.done ? "checked" : ""}`} onClick={() => toggleWork(task)} aria-label={task.done ? `Reopen ${task.title}` : `Complete ${task.title}`}>{task.done ? "✓" : ""}</button>
              <div className="mt-schoolwork-main"><b>{task.title}</b><small>{task.schoolType} · {task.date ? new Date(`${task.date}T12:00:00`).toLocaleDateString() : "No date"} · {task.schoolStatus ?? (task.done ? "Completed" : "Not Started")}{task.topic ? ` · ${task.topic}` : ""}</small>
                {typeof task.earnedPoints === "number" && typeof task.totalPoints === "number" && task.totalPoints > 0 && <small>{task.earnedPoints}/{task.totalPoints} points · {(task.earnedPoints / task.totalPoints * 100).toFixed(1)}%{classItem.gradeMode === "weighted" && task.gradeWeight !== undefined ? ` · weight ${task.gradeWeight}%` : ""}</small>}
                {task.studyNotes && <small>{task.studyNotes}</small>}
              </div>
              <button aria-label={`Edit ${task.title}`} onClick={() => openWork(classItem.id, task)}>Edit</button>
              {task.schoolType !== "assignment" && <button onClick={() => addStudyTask(task)} disabled={Boolean(studyTask)}>{studyTask ? "Study task added" : "Add study task"}</button>}
              <button className="mt-schoolwork-delete" aria-label={`Delete ${task.title}`} onClick={() => removeWork(task)}>×</button>
            </div>;
          })}</div>}
          <div className="mt-school-class-foot">
            <span>{openItems.length} open · {classNotes.length} class note{classNotes.length === 1 ? "" : "s"} · {gradedCount} graded</span>
            <div><button onClick={() => openWork(classItem.id, undefined, "assignment")}>＋ Assignment</button><button onClick={() => openWork(classItem.id, undefined, "exam")}>＋ Assessment</button><button onClick={() => openNote(classItem.id)}>＋ Note</button></div>
          </div>
          {classNotes.length > 0 && <div className="mt-class-notes">{classNotes.map((note) => <div key={note.id}><span><b>{note.title}</b><small>{note.topic || "Class note"}</small></span><button onClick={() => openNote(classItem.id, note)}>Edit</button></div>)}</div>}
          {items.length > 0 && <details className="mt-grade-settings">
            <summary>Grade calculation</summary>
            <p>{classItem.gradeMode === "weighted"
              ? "Calculated using the weighted average of work with a weight above 0%. Configure each item&apos;s weight; this does not assume your school&apos;s grading policy."
              : "Calculated as total earned points divided by total possible points. This does not assume your school&apos;s grading policy."}</p>
            <button onClick={() => openClass(classItem)}>Edit grade mode or manual grade</button>
          </details>}
        </article>;
      })}
      {!data.classes.length && <div className="mt-panel mt-school-empty"><b>No classes yet</b><p>Add your classes to organize work, grades, assessments, and notes. School features remain optional.</p><button className="mt-primary" onClick={() => openClass()}>＋ Add a class</button></div>}
    </div>

    <div className="mt-school-lower-grid">
      <section className="mt-panel"><div className="mt-panel-head"><div><h2>Upcoming schoolwork</h2><p>Assignments and assessments from your classes.</p></div></div>
        {upcoming.length ? upcoming.map((task) => <div className="mt-upcoming" key={task.id}><b>{task.date ? new Date(`${task.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No date"}</b><span>{task.title}<small>{task.schoolType} · {data.classes.find((item) => item.id === task.schoolClassId)?.name ?? "Class"}</small></span></div>) : <div className="mt-school-hint">No upcoming schoolwork. Add an assignment or assessment to a class.</div>}
      </section>
      <section className="mt-panel"><div className="mt-panel-head"><div><h2>Recent grades</h2><p>Percentages use the points you recorded.</p></div></div>
        {recentGrades.length ? recentGrades.map((task) => <div className="mt-upcoming" key={task.id}><b>{((task.earnedPoints ?? 0) / (task.totalPoints ?? 1) * 100).toFixed(1)}%</b><span>{task.title}<small>{task.earnedPoints}/{task.totalPoints} points · {data.classes.find((item) => item.id === task.schoolClassId)?.name ?? "Class"}</small></span></div>) : <div className="mt-school-hint">Grades are private and only calculated from points you enter.</div>}
      </section>
    </div>

    {modal && <div className="mt-modal-bg" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <form className="mt-modal mt-school-modal" onSubmit={save}>
        <div className="mt-modal-head"><div><span className="mt-eyebrow">YOUR SCHOOL SPACE</span><h2>{modalTitle}</h2></div><button type="button" onClick={close} aria-label="Close dialog">×</button></div>
        {modal === "class" && <>
          <label>Class name<input required autoFocus value={form.title ?? ""} onChange={(event) => change("title", event.target.value)} /></label>
          <div className="mt-two"><label>Subject<input value={form.subject ?? ""} onChange={(event) => change("subject", event.target.value)} placeholder="e.g. Mathematics" /></label><label>Teacher<input value={form.teacher ?? ""} onChange={(event) => change("teacher", event.target.value)} /></label></div>
          <div className="mt-two"><label>Room<input value={form.room ?? ""} onChange={(event) => change("room", event.target.value)} /></label><label>Class color<input type="color" value={form.color ?? "#8f88d9"} onChange={(event) => change("color", event.target.value)} /></label></div>
          <label>Description<textarea rows={2} value={form.description ?? ""} onChange={(event) => change("description", event.target.value)} /></label>
          <div className="mt-two"><label>Grade calculation<select value={form.gradeMode ?? "points"} onChange={(event) => change("gradeMode", event.target.value)}><option value="points">Points total</option><option value="weighted">Weighted work</option></select></label><label>Manual class grade (%)<input type="number" min="0" max="100" step="0.1" value={form.manualGrade ?? ""} onChange={(event) => change("manualGrade", event.target.value)} placeholder="Optional" /></label></div>
          {form.gradeMode === "weighted" && <p className="mt-school-hint">Weights are entered per schoolwork item. MeritTrail does not assume your school&apos;s grading rules.</p>}
        </>}
        {modal === "work" && <>
          <label>Title<input required autoFocus value={form.title ?? ""} onChange={(event) => change("title", event.target.value)} /></label>
          <div className="mt-two"><label>Class<select required value={form.classId ?? ""} onChange={(event) => change("classId", event.target.value)}>{data.classes.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>Type<select value={form.schoolType ?? "assignment"} onChange={(event) => change("schoolType", event.target.value)}>{workTypes.map((type) => <option value={type} key={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select></label></div>
          <div className="mt-two"><label>Due date<input required type="date" value={form.date ?? ""} onChange={(event) => change("date", event.target.value)} /></label><label>Priority<select value={form.priority ?? "Medium"} onChange={(event) => change("priority", event.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label></div>
          <div className="mt-two"><label>Status<select value={form.schoolStatus ?? "Not Started"} onChange={(event) => change("schoolStatus", event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><label>Topic<input value={form.topic ?? ""} onChange={(event) => change("topic", event.target.value)} /></label></div>
          <label>Description<textarea rows={2} value={form.description ?? ""} onChange={(event) => change("description", event.target.value)} /></label>
          {form.schoolType !== "assignment" && <label>Study notes<textarea rows={2} value={form.studyNotes ?? ""} onChange={(event) => change("studyNotes", event.target.value)} placeholder="Optional assessment notes" /></label>}
          <div className="mt-two"><label>Earned points<input type="number" min="0" step="any" value={form.earnedPoints ?? ""} onChange={(event) => change("earnedPoints", event.target.value)} /></label><label>Total possible<input type="number" min="0.01" step="any" value={form.totalPoints ?? ""} onChange={(event) => change("totalPoints", event.target.value)} /></label></div>
          {data.classes.find((item) => item.id === form.classId)?.gradeMode === "weighted" && <label>Optional grade weight (%)<input type="number" min="0" max="100" step="0.1" value={form.gradeWeight ?? ""} onChange={(event) => change("gradeWeight", event.target.value)} placeholder="Leave blank to exclude from weighted grade" /></label>}
        </>}
        {modal === "schedule" && <>
          <p className="mt-school-hint">A/B rotation and school days are optional. The start date is the first configured school day in the rotation.</p>
          <label>Rotation sequence<input required value={form.rotation ?? ""} onChange={(event) => change("rotation", event.target.value)} placeholder="A,B" /></label>
          <label>First rotation date<input required type="date" value={form.startDate ?? ""} onChange={(event) => change("startDate", event.target.value)} /></label>
          <label>School days (0 = Sunday, 6 = Saturday)<input required value={form.schoolDays ?? ""} onChange={(event) => change("schoolDays", event.target.value)} placeholder="1,2,3,4,5" /></label>
          {data.schedule && <button type="button" className="mt-danger mt-disable-schedule" onClick={() => { if (window.confirm("Remove the schedule and its configured periods? Classes, assignments, events, and notes will remain unchanged.")) { setData((old) => ({ ...old, schedule: null })); close(); } }}>Remove schedule</button>}
        </>}
        {modal === "period" && <>
          <label>Period label<input required autoFocus value={form.title ?? ""} onChange={(event) => change("title", event.target.value)} /></label>
          <div className="mt-two"><label>Day type<select value={form.dayType ?? "A"} onChange={(event) => change("dayType", event.target.value)}><option value="A">A-day</option><option value="B">B-day</option><option value="Regular">Regular day</option></select></label><label>Class<select required value={form.classId ?? ""} onChange={(event) => change("classId", event.target.value)}>{data.classes.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label></div>
          <div className="mt-two"><label>Start time<input type="time" value={form.startTime ?? ""} onChange={(event) => change("startTime", event.target.value)} /></label><label>End time<input type="time" value={form.endTime ?? ""} onChange={(event) => change("endTime", event.target.value)} /></label></div>
        </>}
        {modal === "note" && <>
          <label>Note title<input required autoFocus value={form.title ?? ""} onChange={(event) => change("title", event.target.value)} /></label>
          <div className="mt-two"><label>Class (optional)<select value={form.classId ?? ""} onChange={(event) => change("classId", event.target.value)}><option value="">No class</option>{data.classes.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label><label>Topic<input value={form.topic ?? ""} onChange={(event) => change("topic", event.target.value)} /></label></div>
          <label>Note<textarea rows={5} value={form.body ?? ""} onChange={(event) => change("body", event.target.value)} /></label>
        </>}
        {error && <p className="mt-school-error" role="alert">{error}</p>}
        <div className="mt-modal-actions"><button type="button" className="mt-secondary" onClick={close}>Cancel</button><button className="mt-primary" type="submit">Save</button></div>
      </form>
    </div>}
  </>;
}
