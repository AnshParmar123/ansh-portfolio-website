import "./styles/Career.css";
import "./styles/Experience.css";
import { highlight } from "./highlightText";

const EXP_HL = [
  "production marketing website",
  "Playwright test suite",
  "n8n",
  "AI chatbot",
  "lead-intake and follow-up workflow",
  "12 viewport widths",
  "on-page SEO",
  "Python (Pandas)",
  "insights and summary reports",
  "Full Stack Development",
];

const experienceItems = [
  {
    title: "Web Developer & AI Automation Intern",
    subtitle: "3DOTS CREATIVE SOLUTIONS · Remote",
    marker: "JUL '26 — NOV '26",
    description:
      "Designed and shipped a production marketing website for a creative agency using Astro, TypeScript, and CSS, implementing on-page SEO (dynamic sitemap, robots.txt, schema.org markup), an accessibility-first motion system, and a Playwright test suite covering forms, navigation, and responsive layout across 12 viewport widths. Automated the agency's lead-intake and follow-up workflow with n8n, routing website form submissions to email and WhatsApp automatically, and worked on extending it with an AI chatbot for customer interaction and lead handling.",
  },
  {
    title: "Full Stack Development Intern",
    subtitle: "DecodeLabs · Virtual",
    marker: "SEP '26 — OCT '26",
    description:
      "Completed the DecodeLabs Virtual Internship Program in Full Stack Development, applying hands-on problem-solving skills across real-world projects and collaborative tasks.",
    certificate: "/documents/decodelabs-full-stack-internship-certificate.pdf",
  },
  {
    title: "Data Analytics Intern",
    subtitle: "DY Patil University",
    marker: "MAY '26 — JUN '26",
    description:
      "Cleaned and engineered features across large, real-world datasets in Python (Pandas), building reusable scripts that turned raw data into concrete insights and summary reports for faculty stakeholders.",
    certificate: "/documents/dy-patil-internship-certificate.pdf",
  },
];

const Experience = () => {
  return (
    <div className="experience-section section-container" id="experience">
      <div className="experience-container">
        <h2 className="depth-heading" data-text="Experience">Experience</h2>
        <div className="career-info">
          <div className="career-timeline" aria-hidden="true">
            <div className="career-line"></div>
            <div className="career-dot"></div>
          </div>
          {experienceItems.map((item) => (
            <div className="career-info-box" key={item.marker}>
              <div className="career-info-left">
                <h4 className="experience-role">{item.title}</h4>
                <h5>{item.subtitle}</h5>
                {item.certificate && (
                  <a
                    className="experience-certificate-link"
                    href={item.certificate}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Certificate ↗
                  </a>
                )}
              </div>
              <div className="career-info-center">
                <span>{item.marker}</span>
              </div>
              <p>{highlight(item.description, EXP_HL)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Experience;
