// Case-study content. Every number here is sourced from the project's own
// results files; do not add a figure without a source.
//   CascadeSignal: CascadeSignal-v2/presentations/final/RESULTS.md (2026-08-16)

export type Stat = { value: string; label: string; note?: string };
export type Bar = { label: string; value: number; display: string; sub?: string };
export type Chart = { title: string; caption: string; unit: string; max: number; bars: Bar[] };
export type Step = { title: string; body: string };
export type Link = { label: string; href: string };
export type Figure = { src: string; alt: string; caption: string };

export type CaseStudy = {
  slug: string;
  name: string;
  category: string;
  year: string;
  role: string;
  team: string;
  stack: string[];
  oneLiner: string;
  stats: Stat[];
  problem: string[];
  pipeline: Step[];
  decisions: Step[];
  charts: Chart[];
  figures?: Figure[];
  results: string[];
  contribution: string[];
  limitations: string[];
  learned: string[];
  links: Link[];
  linkNote?: string;
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "cascadesignal",
    name: "CascadeSignal",
    category: "Quantitative research · DeFi risk",
    year: "2026",
    role: "Model development, validation and evaluation",
    team: "3-person research team",
    stack: ["Python", "Hawkes point processes", "Pandas", "On-chain data (Ethereum)", "uv", "pytest"],
    oneLiner:
      "An early-warning alarm for liquidation cascades in DeFi lending, which caught every major cascade on Aave v2 and v3 while staying under one false alarm a week.",
    stats: [
      { value: "4 / 4", label: "major cascades caught", note: "Aave v2 + v3" },
      { value: "143 / 143", label: "cascade episodes detected", note: "98 on v2, 45 on v3" },
      { value: "0.14–0.18", label: "false alarms per week", note: "out-of-sample" },
      { value: "$3.34B", label: "of $4.11B warned ahead", note: "81% on Aave v2" },
    ],
    problem: [
      "On lending protocols like Aave, a falling price pushes loans under their collateral limit and they are liquidated automatically. Liquidators sell the collateral, which pushes the price down further and triggers the next wave. That feedback loop is a liquidation cascade, and a single episode can liquidate well over $100M (Feb 2025 on Aave v3: $147M).",
      "The question we asked: can you tell, from the liquidation stream alone and in real time, that a cascade is starting before most of the damage is done, without raising so many false alarms that nobody trusts the signal?",
    ],
    pipeline: [
      { title: "On-chain liquidations", body: "Every LiquidationCall event on Aave v2 (Dec 2020 →) and v3 (Jan 2023 →), priced in USD." },
      { title: "Hawkes process fit", body: "A self-exciting point process: each liquidation raises the short-term chance of the next one." },
      { title: "Branching ratio n(t)", body: "How many follow-on liquidations each one triggers. Near 1 means the system is feeding on itself." },
      { title: "Debounced alarm", body: "Fires when n(t) stays above a calibrated threshold for 10 of the last 100 blocks." },
    ],
    decisions: [
      {
        title: "A self-exciting model, not a classifier",
        body: "Cascades are defined by contagion: one liquidation causes the next. A Hawkes process models exactly that, and its branching ratio is an interpretable number with a physical meaning instead of a black-box score.",
      },
      {
        title: "Weight liquidations by dollars, not just count",
        body: "The first version counted events. Many small 'dust' liquidations produced false alarms while some real cascades were missed. Blending count with USD size (n = count + 0.5·usd) lifted episode recall from 0.86 to 1.00 on v2 and from 0.80 to 1.00 on v3.",
      },
      {
        title: "A tolerant debounce",
        body: "A strict 'k blocks in a row' rule flickered during run-ups: firing late, then re-firing on every dip. A sliding window (10 of 100 blocks) cut false alarms on v2 from 0.51 to 0.38 a week and moved the Dec 2021 warning from +4 to +10 minutes before onset.",
      },
      {
        title: "Pre-registered, walk-forward evaluation",
        body: "The cascade definition and thresholds were fixed before testing, and the model was scored only on periods it had not been tuned on. That is what makes the out-of-sample false-alarm rate believable.",
      },
    ],
    charts: [
      {
        title: "Advance warning before each major cascade",
        caption: "Minutes between the alarm and the first liquidation of the cascade. Feb 2025 on v3 fired at onset (−1 min) but still 18 minutes before half of the dollars were liquidated.",
        unit: "min",
        max: 70,
        bars: [
          { label: "May 2021", value: 65, display: "+65 min", sub: "Aave v2 · $78M" },
          { label: "Dec 2021", value: 10, display: "+10 min", sub: "Aave v2 · $33M" },
          { label: "Jun 2022 (Terra/3AC)", value: 7, display: "+7 min", sub: "Aave v2 · $49M" },
          { label: "Feb 2025", value: 0, display: "at onset", sub: "Aave v3 · $147M" },
        ],
      },
      {
        title: "Median lead across all 143 episodes",
        caption: "Across every labelled episode, the alarm typically leads the damage, not just the start.",
        unit: "min",
        max: 20,
        bars: [
          { label: "Before onset", value: 6.5, display: "+6.5 min" },
          { label: "Before 10% of USD liquidated", value: 10.2, display: "+10.2 min" },
          { label: "Before 50% of USD liquidated", value: 19, display: "+19.0 min" },
        ],
      },
    ],
    results: [
      "100% episode recall on both chains: 98/98 on Aave v2 and 45/45 on Aave v3, including all 4 major cascades.",
      "False alarms of 0.14/week (v2) and 0.18/week (v3) out-of-sample, well under the 1/week budget set in advance.",
      "Every major Aave v2 cascade was flagged before it began. The alarm covered 81% of eventually-liquidated USD on v2 ($3.34B of $4.11B).",
      "The same signal peaks at 0.999+ during Compound v2 and Maker cascades with no retuning, so it transfers across protocol designs.",
    ],
    contribution: [
      // TODO(Ansh): replace with the specific parts you owned.
      "Model development: the Hawkes-based early-warning alarm.",
      "Validation and evaluation: walk-forward testing, false-alarm accounting and lead-time analysis.",
      "Co-authoring the paper, currently being prepared for peer-reviewed publication.",
    ],
    limitations: [
      "On Aave v3, fast minor episodes are usually caught at onset rather than before it (61% of all episodes are warned before onset). That is structural to how quickly v3 liquidates, not a tuning problem.",
      "On v3 the alarm is ahead of only 22% of the liquidated USD ($1.27B of $5.77B), against 81% on v2.",
      "Most remaining false alarms land on genuine 2022 stress (Terra, 3AC, FTX) that sits just outside the strict pre-registered labels.",
    ],
    learned: [
      "Deciding the evaluation before seeing results is harder than building the model, and it is the reason the numbers hold up.",
      "Reporting a false-alarm budget next to recall is what makes a detector useful in practice. 100% recall is easy if you alarm all the time.",
      "Small, well-argued changes (dollar weighting, a sliding debounce) beat swapping in a bigger model.",
    ],
    links: [{ label: "Code on GitHub", href: "https://github.com/AnshParmar123/CascadeSignal" }],
  },
  // Source: lipsync-cmd/README.md and lipsync-cmd/results/metrics.json
  {
    slug: "lipsync-ai",
    name: "LipSync AI",
    category: "Computer vision · Deep learning",
    year: "2026",
    role: "Solo: data collection, model, API and frontend",
    team: "Solo project",
    stack: ["Python", "PyTorch", "MediaPipe", "Django REST Framework", "Nuxt 4", "Tailwind"],
    oneLiner:
      "Real-time lip reading from an ordinary webcam, with no audio. It recognises 39 mouthed classes and ships as a full app: a training CLI, a REST API and a web interface.",
    stats: [
      { value: "76.5%", label: "top-1 accuracy", note: "39 classes · chance is 2.6%" },
      { value: "92.1%", label: "top-3 accuracy", note: "strict blocked folds" },
      { value: "0.8 ms", label: "per prediction", note: "single CPU thread" },
      { value: "2.8 MB", label: "model size", note: "712K parameters" },
    ],
    problem: [
      "Lip reading helps when audio is missing, noisy or private, and it is an accessibility tool for people who cannot rely on speech. Most research systems feed raw video into large networks that need GPUs and big datasets.",
      "The goal was a lip reader small and fast enough to run live on a laptop, trained on data I could record myself: digits 0–9, letters A–Z, the Hindi words नमस्ते and धन्यवाद, and an idle class.",
    ],
    pipeline: [
      { title: "Webcam frame", body: "Any ordinary laptop camera. No microphone is used at all." },
      { title: "Lip landmarks", body: "MediaPipe Face Mesh finds the face; 42 points around the lips are kept: 84 numbers per frame instead of pixels." },
      { title: "Normalisation", body: "Points are centred on the mouth and divided by mouth width, so head position and distance from the camera drop out." },
      { title: "BiGRU classifier", body: "A 2-layer bidirectional GRU reads a 24-frame window and outputs calibrated probabilities over 39 classes." },
    ],
    decisions: [
      {
        title: "Landmarks instead of pixels",
        body: "Feeding 84 coordinates per frame instead of images made the model 2.8 MB and 0.8 ms per prediction, and let it learn from 1,170 clips instead of needing thousands of hours of video.",
      },
      {
        title: "A sequence model, because lip reading is motion",
        body: "The BiGRU beats logistic regression and k-nearest neighbours given the same frames by about 12 points. The shape of the mouth over time carries information a single flattened snapshot cannot.",
      },
      {
        title: "Training tricks for a small dataset",
        body: "Landmark noise, time shift and frame-drop augmentation, label smoothing, AdamW with cosine decay, and temperature scaling so the confidence the model reports can be trusted.",
      },
      {
        title: "A strict evaluation, reported honestly",
        body: "Back-to-back recordings look alike, so random splits flatter the model (82.2%). I report blocked folds, holding out whole runs of takes (76.5%), as the headline number instead.",
      },
    ],
    charts: [
      {
        title: "Accuracy vs. baselines (blocked folds)",
        caption: "5-fold cross-validation on 1,170 clips. Every clip is tested exactly once by a model that never saw it.",
        unit: "%",
        max: 100,
        bars: [
          { label: "BiGRU (this project)", value: 76.5, display: "76.5%", sub: "± 4.7" },
          { label: "3-nearest neighbours", value: 65.0, display: "65.0%", sub: "± 3.5" },
          { label: "Logistic regression", value: 64.0, display: "64.0%", sub: "± 2.9" },
          { label: "Random guess", value: 2.6, display: "2.6%" },
        ],
      },
      {
        title: "Random vs. blocked folds",
        caption: "The gap between the two is why I quote the stricter number.",
        unit: "%",
        max: 100,
        bars: [
          { label: "Random folds", value: 82.2, display: "82.2%", sub: "± 2.5" },
          { label: "Blocked folds", value: 76.5, display: "76.5%", sub: "± 4.7" },
          { label: "Top-3, blocked", value: 92.1, display: "92.1%" },
        ],
      },
    ],
    figures: [
      {
        src: "/images/case/lipsync-confusion.png",
        alt: "Confusion matrix of the 39 LipSync AI classes",
        caption: "Where it fails: the most frequent mix-ups are L→N, S→X and E→T. These pairs differ mainly in what the tongue does, which lip landmarks cannot see.",
      },
    ],
    results: [
      "76.5% top-1 and 92.1% top-3 accuracy over 39 classes on the strict blocked evaluation, against 2.6% chance.",
      "idle, नमस्ते, F, Y and O score above 0.9 F1; the weakest classes are C (0.34), Z (0.49), E and T (0.56).",
      "A full application around the model: Django REST API with token auth and per-user data isolation, a Nuxt web app, and a CLI to collect data, train and run live.",
      "15 automated tests (preprocessing, inference, authentication, data isolation, admin-only model management), run in CI on every push.",
    ],
    contribution: [
      "Recorded the dataset, designed the landmark features and trained and evaluated the model.",
      "Built the Django REST API, the Nuxt frontend and the CI pipeline.",
      "Research paper in preparation.",
    ],
    limitations: [
      "The dataset is small and comes from one recording setup, so these numbers do not show how it works for a new person; a new user should record their own data and retrain.",
      "It recognises isolated classes from a closed vocabulary. It is not open-ended speech transcription.",
      "Lip landmarks cannot see the tongue or teeth, which caps accuracy on letter pairs like L/N.",
    ],
    learned: [
      "How you split the data can move accuracy by six points. Choosing the honest split matters more than the model.",
      "Good features (normalised landmarks) beat a bigger model when data is small.",
      "Next: record multiple speakers for leave-one-speaker-out accuracy, and run inference in the browser so video never leaves the device.",
    ],
    links: [],
    linkNote: "Code available on request",
  },
  // Source: hiver-support-agent/README.md
  {
    slug: "supporttriage-ai",
    name: "SupportTriage AI",
    category: "Applied AI · Customer support",
    year: "2026",
    role: "Solo: data, model, safety policy, evaluation and app",
    team: "Solo project · built for an SDE intern take-home assignment",
    stack: ["Python", "scikit-learn", "TF-IDF + logistic regression", "Retrieval", "Streamlit", "pytest"],
    oneLiner:
      "A support-triage assistant that classifies a customer message, finds how similar cases were resolved before, drafts a traceable reply, and decides when a human must take over. Tested on public Delta Air Lines support tweets.",
    stats: [
      { value: "85.7%", label: "macro F1 on intent", note: "8 intents · 200-message golden set" },
      { value: "86.4%", label: "escalation recall", note: "risky cases sent to a human" },
      { value: "30,000", label: "customer–reply pairs", note: "training data" },
      { value: "10", label: "unit tests passing", note: "core behaviour" },
    ],
    problem: [
      "Support teams answer the same kinds of questions all day, but some messages are risky: a wrong answer about a refund or a booking can cost a customer money or expose private data.",
      "The task: build an assistant that makes a support agent faster, while being explicit about which messages it must never handle on its own. I used public Delta Air Lines conversations from Kaggle's Customer Support on Twitter dataset.",
    ],
    pipeline: [
      { title: "Redact", body: "Public identifiers are stripped from the incoming customer message." },
      { title: "Classify intent", body: "One of 8 airline intents: booking change, baggage, disruption, check-in, refund, loyalty, general info, or ambiguous." },
      { title: "Retrieve evidence", body: "The most similar historical Delta cases and their actual replies are pulled up as evidence." },
      { title: "Safety policy", body: "Either propose a reply with its evidence, or escalate to a human with a written reason." },
    ],
    decisions: [
      {
        title: "Simple, inspectable model on purpose",
        body: "TF-IDF with logistic regression is fast, reproducible on a laptop and easy to explain, which mattered more here than using the most fashionable model.",
      },
      {
        title: "Replies come from real past answers",
        body: "Instead of free-form generation, drafts are adapted from the closest compatible historical resolution, so every reply is traceable and the assistant cannot invent airline policy.",
      },
      {
        title: "Escalate by default when it matters",
        body: "Anything touching payments, refunds, bookings, accounts or private details goes to a human, along with low-confidence and weak-evidence cases. Every decision comes with a human-readable reason.",
      },
      {
        title: "Measure safety, not just accuracy",
        body: "I compared against a trivial baseline and keyword rules, kept all evaluation messages out of training, and reported coverage, auto-route precision and escalation recall alongside F1.",
      },
    ],
    charts: [
      {
        title: "Macro F1 on intent",
        caption: "All three systems were run on the same 200 reviewed messages.",
        unit: "%",
        max: 100,
        bars: [
          { label: "Final system", value: 85.7, display: "85.7%" },
          { label: "Keyword rules", value: 85.5, display: "85.5%" },
          { label: "Trivial baseline", value: 2.9, display: "2.9%" },
        ],
      },
      {
        title: "Escalation recall",
        caption: "Share of messages that should go to a human that actually did.",
        unit: "%",
        max: 100,
        bars: [
          { label: "Final system", value: 86.4, display: "86.4%" },
          { label: "Keyword rules", value: 80.4, display: "80.4%" },
        ],
      },
    ],
    results: [
      "85.7% macro F1 across 8 intents on a 200-message golden set, with all golden messages excluded from training.",
      "86.4% escalation recall, up from 80.4% for keyword rules, so fewer risky messages slip through.",
      "The key finding: auto-route precision is only 19.4%, which is not safe enough to send replies without review. The right deployment is human-in-the-loop, with an agent approving every draft.",
      "A Streamlit app to inspect any single decision, the evidence behind it and the reason for escalation.",
    ],
    contribution: [
      "Built everything solo: data extraction, the 8-intent taxonomy, classifier, retrieval, safety policy, evaluation and Streamlit app.",
      "Reviewed the 200-message golden set by hand, starting from AI-suggested labels; 58 of the 200 labels were changed in review.",
    ],
    limitations: [
      "The keyword baseline is almost as accurate on intent (85.5%); the model's gain is mostly in escalation recall.",
      "The benchmark is 200 historical tweets from one airline and one channel. It says nothing about live flight data or customer satisfaction.",
      "Training labels are weak labels, and messages with two issues (a delay plus a rebooking) have to be squeezed into one intent.",
    ],
    learned: [
      "The most important result of a project can be a limitation. Saying 'this is not safe to automate' is worth more than a higher F1.",
      "Always compare against a simple baseline: keyword rules came within 0.2 points on intent.",
      "With more time: independent blind labels, a cost matrix for routing thresholds, and testing with real support agents.",
    ],
    links: [
      { label: "Code on GitHub", href: "https://github.com/AnshParmar123/supporttriage-ai" },
    ],
  },
];

export const findCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);
