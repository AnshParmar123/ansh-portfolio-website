import "./styles/About.css";
import { Hl } from "./Highlight";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title depth-heading" data-text="About Me">About Me</h3>
        <p className="para about-lead">
          I am <Hl>Ansh Parmar</Hl>, a <Hl tone="pink" delay={1}>Computer Science &amp; Engineering student at RAIT, DY Patil University</Hl>. I am passionate about building <Hl tone="violet" delay={2}>intelligent
          systems</Hl> that combine <Hl delay={3}>machine learning</Hl> with real-world applications.
        </p>
        <p className="para about-secondary">
          My work focuses on <Hl>computer vision</Hl>, <Hl tone="pink" delay={1}>automation</Hl>, and <Hl tone="violet" delay={2}>AI-driven problem
          solving</Hl>, where I aim to create impactful and scalable solutions. I
          enjoy experimenting with new technologies and continuously improving
          my technical and analytical skills.
        </p>
        <p className="para about-secondary">
          I am currently <Hl>exploring opportunities</Hl> in AI, machine learning, and
          software development.
        </p>
        <div className="about-points">
          <div>
            <span>Focus</span>
            Computer vision, intelligent automation, and practical AI systems
          </div>
          <div>
            <span>Strength</span>
            Translating technical ideas into usable, real-world products
          </div>
          <div>
            <span>Goal</span>
            Build meaningful software that is intelligent, scalable, and useful
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
