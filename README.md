# MeritTrail

**Your journey, all in one place.**

MeritTrail is an all-in-one student workspace for school, personal life, projects, goals, and achievements.

## Current build

The repository contains a Next.js, React, TypeScript, and Tailwind CSS application.

- Public product landing page.
- Student workspace with overview dashboard.
- Planner with task creation, completion, deletion, due dates, and priority.
- Calendar with month navigation and tasks shown on their due dates.
- School area for classes and teacher/period details.
- Notes that can be edited and deleted.
- Projects with progress tracking.
- Achievements list.
- Workspace settings, local data export, and sample-data reset.
- Search for tasks.
- Responsive desktop and mobile layouts.

The workspace currently runs in **demo mode**. It saves data in the current browser using local storage. It does not have user accounts, cloud sync, shared projects, secure file uploads, grades, notifications, or a live database yet. Do not enter sensitive personal information into the demo.

## Run locally

Install Node.js 22 or newer, then run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To check the production build:

```bash
npm run build
```

## Deployment preview

The project is configured for a static export under the GitHub Pages project path. A GitHub Actions workflow is included at `.github/workflows/deploy.yml`.

GitHub Pages on the GitHub Free plan requires a public repository. The site is public once published. Review the repository contents and visibility before enabling Pages. This static demo is a preview, not the final multi-user MeritTrail service.

## Product areas planned

- **School:** Classes, schedules, assignments, tests, notes, grades, and school calendars.
- **Planner:** Tasks, recurring tasks, priorities, and deadlines.
- **Calendar:** One calendar combining school, personal, project, and other events.
- **Notes:** Rich notes, class-linked notes, and future study tools.
- **Projects:** Goals, tasks, files, notes, links, progress, and collaboration.
- **Goals and habits:** Short-term and long-term goals, smaller steps, and daily or weekly habit tracking.
- **Achievements:** Awards, certificates, activities, leadership, milestones, and other accomplishments.
- **Files:** A central file library with folders and links to classes, projects, and achievements.
- **Portfolio:** A shareable portfolio controlled by the student.

## Product principles

- Keep the core student workspace free.
- Never paywall access to a student's own saved schoolwork, notes, files, or achievements.
- Keep student information private by default.
- Let students choose which optional information and task fields they use.
- Make onboarding skippable after basic account information.
- Support different school schedules, including A/B and rotating schedules.
- Avoid guilt, forced streaks, fake urgency, and manipulative reminders.
- Make the website useful on desktop first, then improve the mobile experience.

## Free development rule

Use free and open-source tools wherever possible. Free hosting and database plans have limits and can change. No paid service or paid API should be required for the core product. Check provider terms and limits before adding a service.

## Documentation

- [VISION.md](VISION.md)
- [FEATURES.md](FEATURES.md)
- [DESIGN.md](DESIGN.md)
- [ROADMAP.md](ROADMAP.md)
- [TECHNICAL.md](TECHNICAL.md)
- [CHANGELOG.md](CHANGELOG.md)
