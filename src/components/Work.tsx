import "./styles/Work.css";
import { highlight } from "./highlightText";
import WorkImage from "./WorkImage";
import { useState } from "react";
import { findCaseStudy } from "../data/caseStudies";
import { rememberHomeScroll } from "../utils/returnNav";

const WORK_HL = [
  "73,000+ events",
  "100% of major cascades",
  "0.14–0.18/week",
  "81% of eventually-liquidated USD",
];

const projectTitleParts: Record<string, string[]> = {
  CascadeSignal: ["Cascade", "Signal"],
  "LipSync AI": ["LipSync", "AI"],
  InsightX: ["Insight", "X"],
  "Smart Attendance System": ["Smart", "Attendance", "System"],
  "SupportTriage AI": ["Support", "Triage", "AI"],
};

const ProjectTitle = ({ name }: { name: string }) => (
  <>
    {(projectTitleParts[name] ?? [name]).map((part, index) => (
      <span key={part} className={index % 2 === 0 ? "project-name-white" : "project-name-lime"}>
        {index > 0 ? " " : ""}{part}
      </span>
    ))}
  </>
);

const projects = [
  {
    name: "CascadeSignal",
    category: "Quantitative Research",
    tagline: "Early-warning signal for DeFi liquidation cascades",
    tech: "Python, Hawkes Point Processes, On-Chain Data, Pandas",
    description:
      "Modeled a lending protocol's on-chain liquidation stream (73,000+ events across Aave v2/v3) as a self-exciting Hawkes point process, deriving a USD-marked branching-ratio signal as a real-time early-warning indicator for DeFi liquidation cascades, as part of a 3-person research team. Caught 100% of major cascades (98/98 Aave v2, 45/45 Aave v3 episodes) under pre-registered, walk-forward evaluation, holding false alarms to 0.14–0.18/week out-of-sample and warning ahead of 81% of eventually-liquidated USD on Aave v2 ($3.34B of $4.11B); co-authoring the results for a peer-reviewed journal.",
    image: "/images/project-cascadesignal.svg",
    features: [
      "Self-exciting Hawkes point process model",
      "Real-time branching-ratio early-warning signal",
      "100% major-cascade detection, walk-forward validated",
      "0.14–0.18 false alarms per week out-of-sample",
    ],
    github: "https://github.com/AnshParmar123/CascadeSignal",
    slug: "cascadesignal",
  },
  {
    name: "LipSync AI",
    category: "Computer Vision",
    tagline: "Real-time lip-reading pipeline with facial emotion analysis",
    tech: "Python, PyTorch, MediaPipe, Django REST Framework",
    description:
      "Built a real-time lip-reading pipeline that extracts and normalizes MediaPipe FaceMesh landmarks and classifies word and phrase sequences with a bidirectional GRU — stratified splits, augmentation, gradient clipping, and temperature-scaled calibration. Served via a Django REST Framework backend with JWT auth, a session-based prediction API, and per-session feature caching, alongside real-time facial emotion analysis and a Vue/Nuxt frontend.",
    image: "/images/project-lipsync.svg",
    features: [
      "Real-time FaceMesh landmark extraction",
      "Bidirectional GRU word/phrase classification",
      "Real-time facial emotion analysis",
      "JWT-authenticated prediction API",
    ],
    slug: "lipsync-ai",
  },
  {
    name: "SupportTriage AI",
    category: "Applied AI",
    tagline: "Support-triage assistant that knows when to hand off to a human",
    tech: "Python, scikit-learn, Retrieval, Streamlit, pytest",
    description:
      "Classifies customer-support messages into 8 intents, retrieves how similar cases were resolved before, drafts a traceable reply, and escalates risky cases to a human with a written reason. Evaluated on 200 reviewed Delta Air Lines support tweets from a public Kaggle dataset: 85.7% macro F1 and 86.4% escalation recall, against trivial and keyword baselines.",
    image: "/images/project-supporttriage.svg",
    features: [
      "8-intent classifier with retrieval of past resolutions",
      "Safety policy that escalates with an explicit reason",
      "Golden-set evaluation against two baselines",
      "Streamlit app to inspect every decision",
    ],
    github: "https://github.com/AnshParmar123/supporttriage-ai",
    slug: "supporttriage-ai",
  },
  {
    name: "InsightX",
    category: "AI Analytics",
    tagline: "LLM-powered complaint intelligence dashboard",
    tech: "Python, Streamlit, LangChain, Llama 3",
    description:
      "Built an LLM-powered pipeline using LangChain over a local Llama 3 endpoint that ingests customer complaint text and surfaces the most-affected product categories, locations, and sentiment trends through an interactive Streamlit dashboard with one-click report export.",
    image: "/images/project-insightx.svg",
    features: [
      "LangChain pipeline over a local Llama 3 endpoint",
      "Product, location, and sentiment trend surfacing",
      "Interactive Streamlit dashboard",
      "One-click report export",
    ],
    github: "https://github.com/AnshParmar123/insight-x",
  },
  {
    name: "Smart Attendance System",
    category: "Face Recognition",
    tagline: "Real-time, role-based face recognition attendance platform",
    tech: "Python, Tkinter, face_recognition (dlib), OpenCV, Pandas",
    description:
      "Built a real-time, role-based (Admin/Faculty/Parent/Student) desktop attendance platform using live webcam face recognition and time-limited QR-code check-in, with automated weekly and monthly email and PDF/Excel reporting and an audit log.",
    image: "/images/project-attendance.svg",
    features: [
      "Live webcam face recognition",
      "Time-limited QR-code check-in",
      "Automated weekly/monthly PDF and Excel reporting",
      "Full audit log",
    ],
  },
];

const Work = () => {
  const [selectedProject, setSelectedProject] = useState<(typeof projects)[number] | null>(null);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <p className="work-eyebrow">Selected projects · 2025—2026</p>
        <h2 id="work-heading" className="depth-heading" data-text="Built for real-world use.">
          <span className="work-word-white">Built</span>{" "}
          <span className="work-word-lime">for real-world</span>{" "}
          <span className="work-word-white">use.</span>
        </h2>
        <p className="work-intro">
          Applied AI, research systems, and software products designed around
          clear problems, measurable outcomes, and usable interfaces.
        </p>
        <div className="work-flex" aria-labelledby="work-heading">
          {projects.map((project) => (
            <article className="work-box" key={project.name} onMouseEnter={() => window.dispatchEvent(new CustomEvent("neural-field-energy", { detail: true }))} onMouseLeave={() => window.dispatchEvent(new CustomEvent("neural-field-energy", { detail: false }))}>
              <WorkImage
                image={project.image}
                alt={`${project.name} project preview`}
                link={project.github}
              />
              <div className="work-info">
                <div className="work-title">
                  <div>
                    <h4 className="depth-heading" data-text={project.name}>
                      <ProjectTitle name={project.name} />
                    </h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <p className="work-tagline">{project.tagline}</p>
                <p className="work-description">{highlight(project.description, WORK_HL)}</p>
                <div className="work-stack">
                  <span>Tech Stack</span>
                  <p>{project.tech}</p>
                </div>
                <div className="work-features">
                  <span>Key Features</span>
                  <ul>
                    {project.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                </div>
                <div className="work-actions">
                  {"slug" in project && project.slug && findCaseStudy(project.slug) ? (
                    <a className="work-case-study" href={`/projects/${project.slug}`} onClick={rememberHomeScroll}>Full Case Study →</a>
                  ) : (
                    <button type="button" className="work-case-study" onClick={() => setSelectedProject(project)}>Case Study ↗</button>
                  )}
                  <a
                    href="#contact"
                    data-href="#contact"
                    aria-label={`Contact Ansh about ${project.name}`}
                  >
                    Discuss Project
                  </a>
                  {project.github ? (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="disable"
                      aria-label={`Open ${project.name} GitHub repository`}
                    >
                      GitHub
                    </a>
                  ) : (
                    <span className="work-action-disabled">Available On Request</span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      {selectedProject && <div className="project-modal" role="dialog" aria-modal="true" aria-labelledby="case-study-title" onClick={() => setSelectedProject(null)}><article className="project-modal-card" onClick={(event) => event.stopPropagation()}><button className="project-modal-close" type="button" aria-label="Close case study" onClick={() => setSelectedProject(null)}>×</button><p>{selectedProject.category} / Case study</p><h3 id="case-study-title"><ProjectTitle name={selectedProject.name} /></h3><p className="project-modal-tagline">{selectedProject.tagline}</p><p>{highlight(selectedProject.description, WORK_HL)}</p><div><strong>Tech stack</strong><span>{selectedProject.tech}</span></div><div><strong>Highlights</strong><ul>{selectedProject.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></div>{selectedProject.github && <a href={selectedProject.github} target="_blank" rel="noreferrer">View on GitHub ↗</a>}</article></div>}
    </div>
  );
};

export default Work;
