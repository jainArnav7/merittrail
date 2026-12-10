# Design

This document records the planned user experience and interface decisions for MeritTrail. Details may change as the product is developed.

## 1. Two separate experiences

MeritTrail has a public website and a private student workspace. They serve different purposes and should not be mixed together.

### Public landing page

The landing page is what visitors see before signing up or logging in. It should introduce MeritTrail and explain why students may find it useful.

Planned sections:
- Hero section explaining what MeritTrail is
- Main features and product areas
- How it works
- Problems MeritTrail is designed to help students manage
- About MeritTrail
- Sign up and log in actions

### Student workspace

After logging in, students enter their own workspace. This is where they manage school, personal life, tasks, projects, goals, and achievements.

## 2. Signup and onboarding

After creating an account, students can go through a setup process to personalize their workspace.

### Required account information

- Name
- Email
- Password or another supported sign-in method

Do not ask students to enter information again if they already provided it during signup.

### Optional setup

Students may add:
- School and grade
- Classes and teachers
- School schedule
- A/B days or another rotating schedule
- Personal goals
- Planner and reminder preferences

### Skipping setup

- The optional setup process must be skippable.
- Students can skip all optional setup and go straight to their dashboard.
- MeritTrail should still work when a student has not added classes, a schedule, goals, or preferences.
- Students can complete or edit setup later.
- Use helpful empty states to explain how to add information. Do not block access or make students feel guilty for skipping setup.

## 3. Student dashboard

The dashboard is the first page students see after logging in. It should give them a quick overview of their day and help them understand what needs their attention.

### Today's overview

Show a useful glance at the day, such as:
- Current date and day of the week
- A short greeting
- Tasks due today
- Upcoming deadlines
- Important reminders

Only show information that is available. Do not display made-up counts or empty data as if it were real.

### Today's school schedule

Show the classes the student has that day, including:
- Class names
- Periods and times
- Room numbers, when provided
- The current A/B day or schedule type, when relevant

The schedule must adapt to the student's school setup. Do not assume every student has an A/B schedule.

### Tasks and deadlines

Give students a quick view of:
- Tasks due today
- Overdue tasks
- Upcoming assignments and tests
- Task completion controls

Students should be able to mark tasks complete from the dashboard.

### Calendar and upcoming dates

Show relevant upcoming dates, including:
- School holidays and no-school days
- School and personal events
- Tests, projects, and other deadlines

### Quick actions

Provide easy ways to add common items without making students search through menus:
- Add task
- Add event
- Add assignment
- Add note
- Add goal

### Personal progress

A compact area may show:
- Active goals
- Current projects
- Recently earned achievements
- Personal progress

Do not let this section overwhelm the daily overview.

## 4. Dashboard customization

Students should be able to personalize the dashboard layout.

They can:
- Rearrange dashboard sections
- Hide sections they do not use
- Show hidden sections again
- Choose a layout that works for them

The dashboard should have sensible default sections for new students. Customization should be optional and easy to understand. Hiding a section must not delete the information stored in that section.

## 5. Dashboard design principles

- Make the most useful information easy to see quickly.
- Keep the layout clean and avoid crowding the page.
- Prioritize today's tasks, schedule, and upcoming deadlines.
- Make quick actions easy to find.
- Adapt to each student's setup and available information.
- Use helpful empty states instead of showing blank or confusing sections.
- Avoid guilt-based messages, forced streaks, or fake urgency.
- Keep the experience welcoming, calm, and easy to use.
