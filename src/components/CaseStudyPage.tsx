import { useEffect } from "react";
import { findCaseStudy, type Chart } from "../data/caseStudies";
import "./styles/CaseStudyPage.css";
import { markReturnToProjects } from "../utils/returnNav";

const BarChart = ({ chart }: { chart: Chart }) => (
  <figure className="cs-chart">
    <figcaption>
      <h3>{chart.title}</h3>
    </figcaption>
    <ul>
      {chart.bars.map((bar) => (
        <li key={bar.label}>
          <div className="cs-bar-label">
            <span>{bar.label}</span>
            {bar.sub && <small>{bar.sub}</small>}
          </div>
          <div className="cs-bar-track" aria-hidden="true">
            <div className="cs-bar-fill" style={{ width: `${Math.max(1.5, (bar.value / chart.max) * 100)}%` }} />
          </div>
          <strong>{bar.display}</strong>
        </li>
      ))}
    </ul>
    <p className="cs-chart-caption">{chart.caption}</p>
  </figure>
);

const CaseStudyPage = ({ slug }: { slug: string }) => {
  const study = findCaseStudy(slug);

  useEffect(() => {
    document.title = study ? `${study.name} — Case study | Ansh Parmar` : "Not found | Ansh Parmar";
    window.scrollTo(0, 0);
  }, [study]);

  if (!study) {
    return (
      <main className="cs-page cs-missing">
        <a className="cs-back" href="/" onClick={markReturnToProjects}>← All projects</a>
        <h1>That project page doesn’t exist.</h1>
      </main>
    );
  }

  return (
    <main className="cs-page">
      <nav className="cs-nav">
        <a className="cs-back" href="/" onClick={markReturnToProjects}>← All projects</a>
        <a href="/">Ansh Parmar</a>
      </nav>

      <header className="cs-hero">
        <p className="cs-eyebrow">{study.category} · {study.year}</p>
        <h1>{study.name}</h1>
        <p className="cs-lede">{study.oneLiner}</p>
        <dl className="cs-meta">
          <div><dt>Role</dt><dd>{study.role}</dd></div>
          <div><dt>Team</dt><dd>{study.team}</dd></div>
          <div><dt>Stack</dt><dd>{study.stack.join(" · ")}</dd></div>
        </dl>
        <div className="cs-links">
          {study.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a>
          ))}
          {study.linkNote && <span className="cs-link-note">{study.linkNote}</span>}
        </div>
      </header>

      <section className="cs-stats" aria-label="Key results">
        {study.stats.map((s) => (
          <div key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
            {s.note && <small>{s.note}</small>}
          </div>
        ))}
      </section>

      <section className="cs-section">
        <h2>The problem</h2>
        {study.problem.map((p) => <p key={p}>{p}</p>)}
      </section>

      <section className="cs-section">
        <h2>How it works</h2>
        <ol className="cs-pipeline">
          {study.pipeline.map((step, i) => (
            <li key={step.title}>
              <span className="cs-step-no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="cs-section">
        <h2>Key decisions</h2>
        <div className="cs-decisions">
          {study.decisions.map((d) => (
            <article key={d.title}>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cs-section">
        <h2>Results</h2>
        <ul className="cs-list">
          {study.results.map((r) => <li key={r}>{r}</li>)}
        </ul>
        <div className="cs-charts">
          {study.charts.map((c) => <BarChart key={c.title} chart={c} />)}
        </div>
        {study.figures?.map((f) => (
          <figure key={f.src} className="cs-figure">
            <img src={f.src} alt={f.alt} loading="lazy" />
            <figcaption>{f.caption}</figcaption>
          </figure>
        ))}
      </section>

      <section className="cs-section cs-two">
        <div>
          <h2>My contribution</h2>
          <ul className="cs-list">{study.contribution.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
        <div>
          <h2>Limitations</h2>
          <ul className="cs-list">{study.limitations.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </section>

      <section className="cs-section">
        <h2>What I learned</h2>
        <ul className="cs-list">{study.learned.map((r) => <li key={r}>{r}</li>)}</ul>
      </section>

      <footer className="cs-footer">
        <a className="cs-back" href="/" onClick={markReturnToProjects}>← Back to all projects</a>
        <a href="mailto:anshparmar.work@gmail.com">anshparmar.work@gmail.com</a>
      </footer>
    </main>
  );
};

export default CaseStudyPage;
