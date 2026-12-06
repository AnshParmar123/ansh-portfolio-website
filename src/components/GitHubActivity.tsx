import "./styles/GitHubActivity.css";

const RAW = "https://raw.githubusercontent.com/AnshParmar123/AnshParmar123/output";

/** The contribution snake, regenerated every 6h by the profile repo's workflow. */
const GitHubActivity = () => (
  <section className="activity-section section-container" id="activity" aria-labelledby="activity-title">
    <div className="activity-container">
      <h2 id="activity-title" className="depth-heading" data-text="GitHub Activity">GitHub Activity</h2>
      <p className="activity-lede">
        My real contribution graph, eaten by a snake. It rebuilds itself every few hours.
      </p>
      <a className="activity-card" href="https://github.com/AnshParmar123" target="_blank" rel="noreferrer" data-cursor="disable">
        <picture>
          <source media="(prefers-color-scheme: light)" srcSet={`${RAW}/github-snake.svg`} />
          <img
            src={`${RAW}/github-snake-dark.svg`}
            alt="Animated snake eating Ansh Parmar's GitHub contribution graph"
            loading="lazy"
            decoding="async"
          />
        </picture>
      </a>
      <a className="activity-link" href="https://github.com/AnshParmar123" target="_blank" rel="noreferrer" data-cursor="disable">
        See everything on GitHub ↗
      </a>
    </div>
  </section>
);

export default GitHubActivity;
