# Design

This document records the planned user experience and interface decisions for MeritTrail. Details may change as the product is developed and tested.

## 1. Overall visual direction

MeritTrail should combine:
- The clean, minimal feel of Apple-style interfaces.
- The polished structure of modern SaaS products.
- A little student-friendly personality so it does not feel cold or overly corporate.

The experience should feel modern, premium, calm, and slightly playful. Avoid clutter, excessive decoration, and unnecessary steps.

The public landing page and logged-in workspace are separate experiences.

## 2. Public landing page

The landing page is what visitors see before signing up or logging in. It introduces MeritTrail and explains why students may find it useful.

Planned sections:
- Hero section with the tagline **"Your journey, all in one place."**
- Main features and product areas
- How it works
- Problems MeritTrail is designed to help students manage
- About MeritTrail
- Sign up and log in actions

The visual direction is a mix of clean minimal design and polished SaaS presentation, with a little student-friendly personality.

## 3. Student workspace

After logging in, students enter their own private workspace.

### Navigation

Initial navigation areas:
- Home
- School
- Planner
- Calendar
- Notes
- Projects
- Goals
- Achievements
- Files
- Portfolio
- Settings

This is a starting point, not a final fixed list. The navigation should be tested to make sure it does not feel crowded. Related sections may be grouped later.

Students should be able to choose between a sidebar and top navigation. The exact interaction and layout will be decided during implementation and testing.

### Section dashboards

Each major area should have its own useful overview. For example:
- School: classes, today's schedule, assignments, tests, and grades.
- Projects: project list, tasks, progress, files, notes, and collaborators.
- Planner: tasks grouped by date, status, and other useful views.
- Files: folders, recent files, and connected items.

### Top bar

The workspace should include:
- Global search
- A universal quick-add action
- A notification/inbox icon near the top right
- Profile and account controls

The notification icon should open a panel with reminders, project invitations, shared-file updates, and other notifications.

## 4. Signup and onboarding

After creating an account, students can go through a setup process to personalize their workspace.

### Sign-in options

Plan for:
- Email
- Google
- Apple
- Other sign-in options if they are practical to support

The exact providers depend on implementation cost and availability.

### Basic account information

Collect the information needed to create and secure an account, such as the student's name and sign-in details. Do not ask students to enter information again if they already provided it.

Students may choose a separate username and profile picture.

### Optional setup

Students may add:
- School and grade
- Classes and teachers
- School schedule
- A/B days or another rotating schedule
- Personal goals
- Planner and reminder preferences

### Skipping setup

- Optional setup must be skippable.
- Students can skip optional setup and go straight to their dashboard.
- MeritTrail should still work when a student has not added classes, a schedule, goals, or preferences.
- Students can complete or edit setup later.
- Use helpful empty states to explain how to add information.
- Do not block access or make students feel guilty for skipping setup.

## 5. Home dashboard

The dashboard is the first page students see after logging in. It gives them a quick overview of their day and what needs attention.

### Today's overview
- Current date and day of the week
- A short greeting
- Tasks due today
- Upcoming deadlines
- Important reminders

Only show information that is available. Do not display made-up counts or empty data as if it were real.

### Today's school schedule
- Class names
- Periods and times
- Room numbers, when provided
- Current A/B day or schedule type, when relevant

The schedule must adapt to the student's setup. Do not assume every student has an A/B schedule.

### Tasks and deadlines
- Tasks due today
- Overdue tasks
- Upcoming assignments and tests
- Task completion controls

Students should be able to mark tasks complete from the dashboard.

### Calendar and upcoming dates
- School holidays and no-school days
- School and personal events
- Tests, projects, and other deadlines

### Quick actions
A universal quick-add action should be available throughout the workspace. It can create:
- Task
- Event
- Assignment
- Note
- Goal
- Project
- Achievement

### Personal progress
A compact area may show:
- Active goals
- Current projects
- Recently earned achievements
- Personal progress

Do not let this section overwhelm the daily overview.

## 6. Dashboard customization

Students should be able to:
- Rearrange dashboard sections
- Hide sections they do not use
- Show hidden sections again
- Add, remove, and rearrange widgets
- Choose from layout options
- Customize themes and accent colors

The dashboard should have sensible default sections for new students. Customization should be optional and easy to understand. Hiding a section must not delete the information stored in it.

## 7. Calendar experience

MeritTrail has one main calendar that combines school, personal, project, and other events.

Students can filter the calendar by:
- All events
- School
- Personal
- Projects
- Other categories

Planned views:
- Day
- Week
- Month

Students can drag and drop events to change their dates. Classes can have their own colors, and those colors should be used consistently in calendar views.

The School area can show a filtered school calendar using the same events. Students should not need to enter the same event twice.

Google Calendar import is planned for a later integration stage.

## 8. Planner experience

The planner should include useful views:
- Today
- Tomorrow
- This week
- All tasks
- Completed
- Overdue

Students can drag tasks to organize their day. Recurring tasks are supported. Priority is optional.

## 9. Notes experience

Use a rich text editor with headings, lists, images, checkboxes, and other useful formatting.

Students can connect notes to classes and projects. Future study tools may turn permitted lecture recordings into notes and generate quizzes from a student's notes. These features must respect teacher rules, school policies, and the privacy and consent of everyone recorded.

## 10. Notifications and inbox

Place a notification/inbox icon in the top-right area of the workspace.

Planned notification methods:
- In-app notifications
- Browser notifications
- Mobile push notifications
- Optional email notifications
- SMS only if a reliable, affordable option is available

Students control notification types and timing. Do not send unwanted or manipulative reminders.

## 11. Responsive and offline experience

Development priority is desktop first. The website should still be designed with a responsive structure so phone and tablet support can be improved next.

MeritTrail should be installable as a Progressive Web App if practical.

When offline:
- Let students view previously saved or cached progress and information where possible.
- Disable features that need a live connection or heavy processing.
- Do not promise that offline edits will save or sync.
- Clearly show when the student is offline.

## 12. Privacy and sharing

- Student accounts and personal data are private by default.
- Files, notes, and achievements are not public by default.
- Portfolio content is only public when the student chooses to publish it.
- Students control exactly what appears in their portfolio.
- Shared projects and folders use explicit invitations and permissions.
- Students should be able to export their data and request permanent account and data deletion.

## 13. Feedback and admin tools

Include a way for students to submit feedback and report bugs.

A separate admin dashboard is planned for the product owner to:
- Manage accounts and platform settings
- Review bug reports and feedback
- Monitor platform health
- Manage AI credit settings

Admin access should not provide casual access to private student content. Use role-based permissions and access logs for sensitive administrative actions.

## 14. Design principles

- Make useful information easy to see quickly.
- Keep the layout clean and avoid crowding.
- Adapt to each student's setup and available information.
- Use helpful empty states instead of blank or confusing sections.
- Keep common actions easy to find.
- Make customization optional.
- Keep privacy controls understandable.
- Avoid guilt-based messages, forced streaks, fake urgency, and manipulative retention.
