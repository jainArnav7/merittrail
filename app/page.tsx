"use client";

import { useState } from "react";

const features = [
  {
    number: "01 / SCHOOL",
    icon: "▤",
    title: <>Keep school<br />in check.</>,
    description: "Bring your classes, assignments, notes, and grades into one organized space.",
    color: "lavender",
  },
  {
    number: "02 / PLANNER",
    icon: "◷",
    title: <>Know what<br />comes next.</>,
    description: "See what needs your attention today, tomorrow, or later.",
    color: "peach",
  },
  {
    number: "03 / PROJECTS",
    icon: "◇",
    title: <>Make room<br />for big ideas.</>,
    description: "Keep project plans, tasks, files, and teammates together.",
    color: "mint",
  },
  {
    number: "04 / ACHIEVEMENTS",
    icon: "✳",
    title: <>Keep your wins<br />close.</>,
    description: "Save certificates, awards, milestones, and moments you&apos;re proud of.",
    color: "blue",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="announcement"><span className="announcement-dot" />A calmer way to keep everything moving<span className="announcement-arrow">↗</span></div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="MeritTrail home"><span className="brand-mark"><i /><i /><i /></span><span>merittrail</span></a>
        <button className="menu-toggle" aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? "×" : "☰"}</button>
        <nav className={`nav-links ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
          <a href="#features" onClick={closeMenu}>Features</a>
          <a href="#how-it-works" onClick={closeMenu}>How it works</a>
          <a href="#why-merittrail" onClick={closeMenu}>Why MeritTrail</a>
        </nav>
        <div className="nav-actions"><a className="login-link" href="/merittrail/workspace/">Open workspace</a><a className="button button-small button-dark" href="/merittrail/workspace/">Get started <span>↗</span></a></div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-icon">✳</span> MADE FOR THE MANY SIDES OF YOU</div>
            <h1>Your journey,<br /><span>all in one place.</span></h1>
            <p className="hero-description">School, plans, projects, and the things you&apos;re proud of. Keep it all together, find your next step, and make room for what matters.</p>
            <div className="hero-actions"><a className="button button-dark" href="/merittrail/workspace/">Explore MeritTrail <span>↗</span></a><a className="text-link" href="#features">See what you can do <span>↓</span></a></div>
            <div className="hero-note"><span className="avatar-stack"><i>A</i><i>M</i><i>J</i></span><span>A workspace that grows with you.</span></div>
          </div>

          <div className="preview-wrap" aria-label="Preview of the MeritTrail student dashboard">
            <div className="preview-glow" />
            <div className="dashboard-preview">
              <aside className="preview-sidebar">
                <div className="mini-brand"><span className="brand-mark"><i /><i /><i /></span> merittrail</div>
                <div className="mini-label">WORKSPACE</div>
                <div className="mini-nav active"><b>⌂</b> Overview</div>
                <div className="mini-nav"><b>▤</b> School</div>
                <div className="mini-nav"><b>◷</b> Planner</div>
                <div className="mini-nav"><b>▦</b> Calendar</div>
                <div className="mini-nav"><b>▧</b> Notes</div>
                <div className="mini-nav"><b>◇</b> Projects</div>
                <div className="mini-nav"><b>✳</b> Achievements</div>
                <div className="mini-bottom"><span className="mini-avatar">A</span><span>My workspace</span><b>···</b></div>
              </aside>
              <div className="preview-main">
                <div className="preview-top"><span>Tuesday, December 10</span><span className="preview-top-icons">⌕　◌　<span className="mini-avatar">A</span></span></div>
                <div className="preview-greeting"><div><span className="muted-label">YOUR SPACE</span><h2>Good morning, Alex <span>✳</span></h2><p>One step at a time. You&apos;ve got this.</p></div><div className="date-chip">DEC <strong>10</strong></div></div>
                <div className="preview-grid">
                  <div className="preview-card task-card"><div className="card-heading"><span>Today&apos;s focus</span><span className="tiny-pill">2 of 4 done</span></div><div className="progress-track"><span /></div>
                    <div className="task-row done"><i>✓</i><span>Review biology notes</span><small>School</small></div><div className="task-row"><i /><span>Finish history outline</span><small>School</small></div><div className="task-row"><i /><span>Work on science project</span><small>Project</small></div><div className="task-row done"><i>✓</i><span>Read for 20 minutes</span><small>Personal</small></div>
                  </div>
                  <div className="preview-card week-card"><div className="card-heading"><span>This week</span><span>↗</span></div><div className="week-number">04 <small>things coming up</small></div><div className="event-line"><i className="event-dot purple" /><span>Math quiz</span><b>Thu</b></div><div className="event-line"><i className="event-dot orange" /><span>Project check-in</span><b>Fri</b></div><div className="event-line"><i className="event-dot blue" /><span>Club meeting</span><b>Sat</b></div></div>
                  <div className="preview-card progress-card"><div className="card-heading"><span>Little by little</span><span>✳</span></div><div className="progress-bottom"><div className="ring"><span>68<small>%</small></span></div><div><strong>You&apos;re making progress.</strong><p>Keep showing up for what matters to you.</p></div></div></div>
                  <div className="preview-card note-card"><div className="card-heading"><span>Quick note</span><span>＋</span></div><p>Ideas for the next project...</p><div className="note-lines" /><div className="note-lines short" /></div>
                </div>
              </div>
            </div>
            <div className="float-card float-one"><span className="float-icon">✦</span><span><b>Your wins count.</b><small>Big and small.</small></span></div>
            <div className="float-card float-two"><span className="float-check">✓</span><span><b>One thing at a time</b><small>Keep your next step clear.</small></span></div>
          </div>
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        </section>

        <section className="trust-strip"><span>ONE SPACE FOR</span><b>School</b><i>✳</i><b>Everyday plans</b><i>✳</i><b>Big ideas</b><i>✳</i><b>Personal wins</b></section>

        <section className="section features-section" id="features">
          <div className="section-intro"><div className="eyebrow">LESS SCATTERED. MORE YOU.</div><h2>All the pieces of your life<br /><span>can fit together.</span></h2><p>Stop jumping between a bunch of different places. MeritTrail gives your plans, work, and progress a home.</p></div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className={`feature-card ${feature.color}`} key={feature.number}>
                <div className="feature-icon">{feature.icon}</div><div className="feature-kicker">{feature.number}</div><h3>{feature.title}</h3><p>{feature.description}</p>
                {feature.color === "lavender" && <div className="feature-visual school-visual"><div className="school-row"><i className="course-dot c1" /><span>Algebra II</span><b>Room 214</b></div><div className="school-row"><i className="course-dot c2" /><span>Chemistry</span><b>Room 108</b></div><div className="school-row"><i className="course-dot c3" /><span>Computer Science</span><b>Room 302</b></div></div>}
                {feature.color === "peach" && <div className="planner-visual"><div><span>MON</span><b>09</b></div><div className="selected"><span>TUE</span><b>10</b><i /></div><div><span>WED</span><b>11</b></div><div><span>THU</span><b>12</b></div><div><span>FRI</span><b>13</b></div></div>}
                {feature.color === "mint" && <div className="project-visual"><div className="project-top"><span>Website redesign</span><b>↗</b></div><div className="project-bar"><i /></div><small>Progress <strong>72%</strong></small></div>}
                {feature.color === "blue" && <div className="award-visual"><span>✦</span><div><b>Something worth keeping</b><small>Your achievements, your story.</small></div></div>}
              </article>
            ))}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-inner">
            <div className="how-copy"><div className="eyebrow">A FRESH START, NOT MORE WORK</div><h2>Make it yours.<br /><span>Take it at your pace.</span></h2><p>Start with what you need. Add the rest when you&apos;re ready. Your space should work around your life, not the other way around.</p><a className="button button-light" href="#get-started">That&apos;s the idea <span>↗</span></a></div>
            <div className="steps"><div className="step"><span>01</span><div><h3>Set up your space</h3><p>Add your classes and schedule, or skip it and start fresh.</p></div><b>↗</b></div><div className="step"><span>02</span><div><h3>Bring your stuff together</h3><p>Add tasks, notes, goals, projects, and anything you want to keep.</p></div><b>↗</b></div><div className="step"><span>03</span><div><h3>Keep moving forward</h3><p>See what&apos;s next and keep track of the progress you&apos;re making.</p></div><b>↗</b></div></div>
          </div>
        </section>

        <section className="why-section section" id="why-merittrail">
          <div className="why-heading"><div className="eyebrow">BUILT AROUND REAL STUDENT LIFE</div><h2>You have a lot going on.<br /><span>Your tools should make it easier.</span></h2></div>
          <div className="why-points"><div><span className="why-symbol">⌘</span><h3>One connected workspace</h3><p>Your school tasks, project plans, notes, and files can live together instead of getting lost across different apps.</p></div><div><span className="why-symbol">♡</span><h3>Your space, your rules</h3><p>Keep things private, choose what matters, and make your dashboard feel right for you.</p></div><div><span className="why-symbol">↗</span><h3>Progress without pressure</h3><p>No guilt trips or forced streaks. Just a clearer way to see your next step.</p></div></div>
        </section>

        <section className="cta-section" id="get-started"><div className="cta-spark">✳</div><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h2>There&apos;s a place for<br /><span>everything you&apos;re becoming.</span></h2><p>MeritTrail is being built one step at a time.</p><a className="button button-dark" href="/merittrail/workspace/">Open the demo workspace <span>↗</span></a><small>This is a local demo. Accounts and cloud sync are coming later.</small></section>
      </main>

      <footer className="footer"><a className="brand" href="#"><span className="brand-mark"><i /><i /><i /></span><span>merittrail</span></a><span>Your journey, all in one place.</span><span>Made for the many sides of you. <b>© 2026 MeritTrail</b></span></footer>
    </>
  );
}
