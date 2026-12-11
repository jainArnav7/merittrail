# Features

This document describes MeritTrail's planned features and how they should work. These are product plans, not claims that features have already been built.

## 1. Main calendar

One main calendar brings a student's events and deadlines together.

It can include:
- School assignments and due dates
- Tests, quizzes, projects, and presentations
- Class schedules and school events
- Personal events and tasks with dates
- Project deadlines
- Holidays and no-school days

### Views and filters

Views:
- Day
- Week
- Month

Filters:
- All events
- School
- Personal
- Projects
- Other categories

Students can drag and drop events to change dates. Classes can each have a different color, used consistently in calendar views.

The School area has a filtered school calendar using the same event records. Students should never need to enter the same event twice.

Google Calendar import is planned for a later stage.

## 2. School

The School area gives students one place to organize classes and schoolwork.

### Classes

Students can add and manage classes. Each class can include:
- Class name
- Teacher
- Room number
- Meeting times and schedule
- Class color
- Optional grade information

Support regular daily schedules, A/B schedules, rotating schedules, and custom schedules. Do not assume every student follows an A/B schedule.

### Individual class pages

Each class page can contain:
- Assignments
- Notes
- Tests and quizzes
- Class resources and files
- Grades
- A calendar view for that class

### Daily school overview

Show:
- Classes scheduled for today or tomorrow
- School tasks due that day
- Upcoming school deadlines
- Tests, quizzes, and school events

### Assignments and tasks

Students can create tasks and connect them to a class or project if they want. An assignment can appear in the task list, class page, and relevant calendars as the same item, not separate copies.

## 3. Planner and tasks

Students can create tasks with a title. Other fields are optional and can include:
- Description
- Due date and time
- Priority
- Category
- Connected class or project
- Subtasks
- Attachments
- Completion status

Do not make every field required. Keep task creation quick, with optional details available when students want them.

Planned views:
- Today
- Tomorrow
- This week
- All tasks
- Completed
- Overdue

Students can drag tasks to organize their day. Recurring tasks are supported. Priority levels can be used when the student chooses to set one.

## 4. Notes and study tools

Use a rich text editor with headings, lists, images, checkboxes, and other useful formatting.

Students can connect notes to classes and projects.

Future study tools may include:
- Turning permitted lecture recordings into written notes
- Creating quizzes from a student's notes
- Summarizing and organizing study material

Recording and transcription tools must respect teacher permission, school rules, and the consent and privacy of everyone recorded. AI study tools are planned for a later release.

## 5. Grades and exams

Students can enter grades manually. MeritTrail may also import grades from supported school systems in the future.

A test and exam tracker can show upcoming assessments, related classes, dates, and connected study materials.

Potential school integrations include PowerSchool, Infinite Campus, and Canvas. Availability depends on official access, supported APIs, school settings, and provider rules. Do not promise an integration until it has been tested and approved.

## 6. Personal goals and habits

Goals support:
- Short-term and long-term goals
- Progress tracking
- Target dates
- Smaller steps
- Notes

Habits support daily or weekly tracking. Progress should be useful without using guilt or pressure.

## 7. Projects and collaboration

Each project can include:
- Project name and description
- Goals
- Tasks and subtasks
- Deadlines
- Files and attachments
- Progress tracking
- Notes
- Links

Students can invite other students to collaborate. Collaboration should feel like working in a shared Google Drive folder:
- Invite teammates
- Share project files
- Work with shared tasks and notes
- Track project progress together

Project owners should control teammate access, including who can view or edit. Use clear roles and permissions.

## 8. Achievements

The Achievement Vault lets students save accomplishments they are proud of, such as:
- Awards and certificates
- Competitions
- Leadership roles
- Volunteer work
- School accomplishments
- Personal milestones
- Skills learned
- Other meaningful accomplishments

Students can upload pictures and PDFs as proof. Achievements are private by default.

## 9. Portfolio

Each student can have a portfolio that can be updated using selected achievements, projects, skills, and other work.

Students control exactly what appears publicly. Nothing should be published automatically without the student's choice. The portfolio can be shared through a link when the student enables it.

## 10. Central file library

Provide one central file library with folders and subfolders.

Files can also be connected to classes, projects, and achievements without creating duplicate copies.

Support common document, image, audio, and video formats, plus other safe formats where practical. Validate file type and size, scan uploads where possible, and block executable or unsafe files. Never trust a file based only on its extension.

## 11. Global search

Global search is a core feature.

Students can search across:
- Classes
- Assignments and tasks
- Notes
- Files
- Calendar events
- Projects
- Goals
- Achievements

Search results should show where each match came from and open the relevant item. Respect permissions and only show information the current student is allowed to access.

## 12. Quick add

A universal quick-add action should be available throughout the workspace.

It can create:
- Task
- Event
- Assignment
- Note
- Goal
- Project
- Achievement

## 13. Notifications and inbox

An inbox/notification panel appears from an icon near the top-right of the workspace.

It can contain:
- Assignment and task reminders
- Upcoming test reminders
- Project invitations
- Shared-file updates
- Other useful account notifications

Planned delivery methods:
- In-app
- Browser notifications
- Mobile push notifications
- Optional email
- SMS only if a reliable and affordable provider is available

Students control notification types and timing. Email and other external notifications are opt-in.

## 14. Accounts and profiles

Plan for sign-in using email, Google, Apple, and other practical providers.

Student profiles can include a profile picture and a username separate from the student's real name.

Only collect information needed for the service. Optional profile details should remain optional.

## 15. Customization

Students can:
- Rearrange, hide, and restore dashboard sections
- Add, remove, and rearrange widgets
- Choose layout options
- Select light or dark mode
- Choose accent colors and themes
- Choose sidebar or top navigation

Customization should not make the product difficult to use.

## 16. Data, privacy, and control

- Student accounts and personal information are private by default.
- Notes, files, and achievements are private by default.
- Students choose what appears on a public portfolio.
- Shared projects and folders require invitations and permissions.
- Students can export their data.
- Students can permanently delete their accounts and data.
- Core features and access to saved student data remain free.

## 17. AI features planned for later

AI is not part of the first build. Future AI tools may help with study notes, quizzes, planning, task breakdown, explanations, and finding information in a student's own workspace.

AI will be optional and use a credit system. Students receive a free allowance; if they want to use more after the allowance is used, they may be offered paid credits. AI limits must never lock students out of their saved data or core non-AI features.

## 18. Feedback and administration

Students can submit feedback and report bugs inside MeritTrail.

A separate admin dashboard is planned for account and platform management, feedback review, platform health, and AI credit settings. Admin access should follow least-privilege rules and should not expose private student content without a valid need and appropriate controls.
