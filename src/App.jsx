import { lazy, Suspense, useRef, useState } from "react";
import Engine from "./Engine";
import "./App.css";

const Demo = lazy(() => import("./Demo"));

const EMAIL = "aanjnaharshit@gmail.com";
const GITHUB = "https://github.com/harshitaanjna29";
const LINKEDIN = "https://www.linkedin.com/in/harshitaanjna/";

const DECODED = [
  ["62 10 00 5B", "Coolant temperature is 51 °C"],
  ["7F 22 31", "The ECU refused: request out of range"],
  ["54", "Trouble codes cleared"],
];

const PROJECTS = [
  {
    name: "Shiksha-setu", stack: "REST APIs, JWT, MySQL",
    text: "A learning platform with separate roles, sign-in and file uploads for course materials.",
  },
  {
    name: "Voice notes", stack: "JavaScript, Web Speech API", link: `${GITHUB}/text_to_speech`,
    text: "A study app that turns speech into written notes in the browser.",
  },
  {
    name: "Spring Boot applications", stack: "Java, Spring MVC, Spring Boot", link: `${GITHUB}/Advance_Java_CDAC`,
    text: "Library management, employee and student applications, built during PG-DAC.",
  },
];

const SKILLS = [
  ["Languages", "Java, C#, Python, JavaScript, TypeScript, SQL"],
  ["Automotive", "UDS diagnostics, ISO-TP, CAN and CAN FD logs, DBC files"],
  ["Backend", "Spring Boot, .NET, Node.js, REST APIs, Hibernate, microservices"],
  ["Frontend", "React, Redux, React Router, HTML5, CSS"],
  ["Data", "PostgreSQL, MySQL, MongoDB, Redis"],
  ["Tools", "Docker, Git, GitHub, CI/CD, JUnit, Mockito, Postman"],
  ["Learning now", "Artificial intelligence and machine learning"],
];

const PATH = [
  ["Now", "Associate Software Developer, KPIT", "Full-stack applications with C# and .NET."],
  ["2025 to 2026", "PG-DAC (Advanced Computing), CDAC Bangalore", "August 2025 to February 2026. CGPA 7.48."],
  ["2020 to 2024", "Bachelor of Technology", "CGPA 8.5."],
];

export default function App() {
  const [demoOpen, setDemoOpen] = useState(false);
  const opener = useRef(null);
  const openDemo = (event) => {
    opener.current = event.currentTarget;
    setDemoOpen(true);
  };
  const closeDemo = () => {
    setDemoOpen(false);
    // After the dialog is gone, so that keyboard users continue where they were.
    setTimeout(() => opener.current?.focus({ preventScroll: true }));
  };

  const sendMail = (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(data.get("message"))}`;
  };

  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">Harshit Anjana</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#path">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <h1>Software for cars. <span>AI is next under the hood.</span></h1>
            <p className="lead">
              I'm Harshit, a software developer at KPIT. I build vehicle diagnostics tools and full-stack
              applications, and I'm learning AI and machine learning.
            </p>
            <div className="actions">
              <button type="button" className="primary" onClick={openDemo}>Try my diagnostics tool</button>
              <a href={GITHUB}>GitHub</a>
              <a href={LINKEDIN}>LinkedIn</a>
            </div>
          </div>
          <Engine />
        </section>

        <section id="work">
          <h2>Work</h2>
          <article className="feature">
            <div>
              <h3>UDS Trace Analyzer</h3>
              <p>
                When a tester talks to a car's control units, the log is millions of lines of hex. This Windows
                program turns it into sentences an engineer can read, and shows what failed and why.
              </p>
              <ul>
                <li>Reads Vector ASC and BLF, PEAK TRC and candump logs, Classic CAN and CAN FD</li>
                <li>Decodes UDS sessions, security access, flashing and trouble codes</li>
                <li>Analyzed a generated 1 GB log with 15 million frames in 76 seconds on my PC</li>
                <li>Exports to Excel, PDF, HTML and CSV, and works offline</li>
              </ul>
              <p className="stack">Python, PySide6, SQLite. 673 automated tests.</p>
              <button type="button" className="primary" onClick={openDemo}>Open the demo</button>
              <p className="note">The source code is private. Contact me for a walkthrough.</p>
            </div>
            <div className="decoded" aria-label="Examples of decoded responses">
              {DECODED.map(([raw, text]) => (
                <div key={raw}><code>{raw}</code><p>{text}</p></div>
              ))}
            </div>
          </article>

          <div className="projects">
            {PROJECTS.map((project) => (
              <article key={project.name}>
                <h3>{project.name}</h3>
                <p>{project.text}</p>
                <p className="stack">{project.stack}</p>
                {project.link && <a href={project.link}>View code on GitHub</a>}
              </article>
            ))}
          </div>
        </section>

        <section id="skills">
          <h2>Skills</h2>
          <dl className="spec">
            {SKILLS.map(([name, items]) => <div key={name}><dt>{name}</dt><dd>{items}</dd></div>)}
          </dl>
        </section>

        <section id="path">
          <h2>Experience and education</h2>
          <dl className="spec">
            {PATH.map(([when, what, detail]) => (
              <div key={what}><dt>{when}</dt><dd><strong>{what}</strong><br />{detail}</dd></div>
            ))}
          </dl>
        </section>

        <section id="contact" className="contact">
          <div>
            <h2>Contact</h2>
            <p>Working on vehicle software, diagnostics or AI? Write to me.</p>
            <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
          </div>
          <form onSubmit={sendMail}>
            <label>Your name<input name="name" autoComplete="name" required /></label>
            <label>Message<textarea name="message" rows="5" required /></label>
            <button type="submit" className="primary">Write in my email app</button>
          </form>
        </section>
      </main>

      {demoOpen && <Suspense fallback={null}><Demo onClose={closeDemo} /></Suspense>}
    </>
  );
}
