# Technical Plan

This document records the proposed technical direction. The stack is chosen to keep early development affordable and accessible. Free plans and provider limits can change, so check current terms and limits before launch.

## 1. Technical goals

- Start with tools that have useful free plans.
- Keep the codebase maintainable as features grow.
- Build desktop first, while keeping the layout responsive.
- Use secure authentication and access controls.
- Keep student data private by default.
- Avoid locking the project into a service before its cost and limits are understood.
- Do not add AI infrastructure until the core product is working.

## 2. Proposed stack

Initial recommendation:

- **Framework:** Next.js
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI components:** shadcn/ui where useful
- **Database:** Supabase Postgres
- **Authentication:** Supabase Auth, with email and supported OAuth providers
- **File storage:** Supabase Storage, subject to storage and bandwidth limits
- **Source control:** GitHub
- **Deployment:** Start with a suitable free hosting option. Check its current terms, usage limits, and commercial restrictions before using it for a public or paid service.

This is a proposed starting stack, not a permanent requirement. Keep provider-specific code isolated where practical so services can be changed later.

## 3. Cost and free-tier limits

The goal is to develop and test without paying for tools where possible. A free tier does not mean unlimited use or guaranteed free operation forever.

Before launch, review:
- Database size and request limits
- File storage and bandwidth limits
- Authentication provider limits
- Hosting usage and commercial terms
- Email delivery limits
- Backup and recovery options
- Costs that may appear as the number of users grows

Do not promise users unlimited file storage, unlimited notifications, or unlimited service usage until costs are understood.

## 4. Application structure

Keep the code organized by product area, such as:
- Authentication and profiles
- Dashboard and widgets
- School and classes
- Planner and tasks
- Calendar and events
- Notes
- Projects and collaboration
- Goals and habits
- Achievements
- Files
- Portfolio
- Notifications
- Admin tools

Shared UI components and common data rules should be reused instead of copied across sections.

## 5. Data and relationships

Plan the database so one item can appear in multiple places without being duplicated.

Examples:
- A class assignment can appear in a class page, task list, and calendar.
- A project task can appear in the project and the student's planner.
- A file can be stored once and linked from a class, project, or achievement.
- A school calendar is a filtered view of school events from the main calendar.

Use stable IDs and explicit relationships between records.

## 6. Security and privacy

- Require authentication for private workspace data.
- Enforce access rules on the server and database, not only in the user interface.
- Use row-level security or equivalent database access controls.
- Check project membership and permissions before returning shared content.
- Validate uploads by content and allowed file type, not just file extension.
- Set reasonable upload size limits.
- Block executable and unsafe uploads.
- Keep secrets and API keys out of client-side code and Git.
- Use secure session handling and protect account recovery flows.
- Provide data export and account deletion workflows.
- Keep admin permissions limited and log sensitive administrative actions.

## 7. Student privacy and safety

MeritTrail is intended for high school and college students, including minors. Before public launch, review applicable privacy, child-safety, education-data, and consumer-protection requirements with qualified guidance. Collect only the data needed to provide the service. Do not assume a school integration gives permission to access every student record.

Public portfolios must be opt-in and show only content the student deliberately selects. Shared projects must use explicit invitations and clear permissions.

## 8. Offline and PWA plan

PWA support is planned if it can be implemented safely.

Initial offline behavior:
- Display previously cached information and progress where available.
- Clearly show offline status.
- Disable actions that require a server connection or heavy processing.
- Do not silently claim that edits have been saved offline.
- Add offline editing and later syncing only if conflict handling and data safety are properly designed.

## 9. Integrations

Potential future integrations:
- Google Calendar
- PowerSchool
- Infinite Campus
- Canvas
- Email and push notification providers

Use official APIs and supported authorization flows. Integration availability depends on provider access, school settings, permissions, and terms. Do not scrape protected school portals or store school passwords.

## 10. AI architecture (later)

Do not build AI into the first release.

When added:
- AI use must be optional.
- Use a credit allowance and clearly show usage.
- Offer optional paid credits only after the free allowance is used.
- Never lock core features or saved data behind AI credits.
- Protect student data and avoid sending private content to an AI provider without clear disclosure and appropriate controls.
- Set limits to prevent unexpected costs.

## 11. Development practices

- Keep changes small and test them as features are added.
- Use environment variables for secrets.
- Add database migrations to source control.
- Test access rules for private and shared records.
- Test important flows on desktop and phone sizes.
- Keep setup instructions in the README as the project becomes runnable.
- Review dependency and hosting costs before public release.
