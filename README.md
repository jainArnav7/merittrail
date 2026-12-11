# MeritTrail

**Your journey, all in one place.**

MeritTrail is an all-in-one workspace designed to help students organize school, personal life, projects, goals, and achievements in one place.

## Current status

The public landing page is now being moved onto the main application stack. The project uses:

- **Next.js** and **React** for the website and reusable interface components.
- **TypeScript** for safer code.
- **Tailwind CSS** for styling foundations, alongside the custom visual styles.
- **GitHub** for source control.

The current landing page is a front-end preview. Signup, login, student accounts, and saved workspace data are not connected yet.

## Run locally

You need Node.js installed.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To create a production build:

```bash
npm run build
npm start
```

## Product areas

- **Home:** A customizable overview of the student's day, tasks, classes, deadlines, and progress.
- **School:** Classes, schedules, assignments, tests, notes, grades, and school calendars.
- **Planner:** Tasks, recurring tasks, priorities, and deadlines.
- **Calendar:** One calendar combining school, personal, project, and other events.
- **Notes:** Rich notes, class-linked notes, and future study tools.
- **Projects:** Goals, tasks, files, notes, links, progress, and collaboration.
- **Goals and habits:** Short-term and long-term goals, smaller steps, and daily or weekly habit tracking.
- **Achievements:** Awards, certificates, activities, leadership, milestones, and other accomplishments.
- **Files:** A central file library with folders and links to classes, projects, and achievements.
- **Portfolio:** A shareable portfolio that can use selected achievements and work, with student control over what is public.

These are planned product areas, not claims that every feature is already built.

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

Development should use free and open-source tools wherever possible. Hosting, databases, storage, and other providers may have free-plan limits or change their terms. No paid service or paid API should be required for the core product. Any future service choice must be checked before it is added.

## Documentation

- [VISION.md](VISION.md): Purpose, audience, and product principles.
- [FEATURES.md](FEATURES.md): Planned features and behavior.
- [DESIGN.md](DESIGN.md): Visual direction, navigation, onboarding, and user experience.
- [ROADMAP.md](ROADMAP.md): Development phases and release plan.
- [TECHNICAL.md](TECHNICAL.md): Proposed technology stack and architecture.
- [CHANGELOG.md](CHANGELOG.md): Project updates.
