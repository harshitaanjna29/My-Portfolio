import { lazy, Suspense, useRef, useState } from "react";
import Backdrop from "./Backdrop";
import Decoder from "./Decoder";
import "./App.css";

const Demo = lazy(() => import("./Demo"));

const EMAIL = "aanjnaharshit@gmail.com";
const GITHUB = "https://github.com/harshitaanjna29";
const LINKEDIN = "https://www.linkedin.com/in/harshitaanjna/";

const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Read by the 3D scene in every frame, so changes need no new render. */
const scene = { rpm: 1400, paused: still, still };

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
  const [paused, setPaused] = useState(still);
  const [rpm, setRpm] = useState(scene.rpm);
  const togglePause = () => {
    scene.paused = !paused;
    setPaused(!paused);
  };
  const changeSpeed = (event) => {
    scene.rpm = Number(event.target.value);
    setRpm(scene.rpm);
  };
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
      <Backdrop scene={scene} />
      <header className="nav">
        <a className="brand" href="#top">Harshit Anjana</a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#path">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      {!still && (
        <button type="button" className="pause" onClick={togglePause}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? "M4 2l10 6-10 6z" : "M3 2h4v12H3zM9 2h4v12H9z"} /></svg>
          <span>{paused ? "Play animation" : "Pause animation"}</span>
        </button>
      )}

      <main id="top">
        <section className="hero" data-shot="hero">
          <h1>Cars talk in hex. I make them speak English.</h1>
          <p className="lead">
            I'm Harshit, a software developer at KPIT. I build vehicle diagnostics tools and full-stack
            applications, and I'm learning AI and machine learning.
          </p>
          <div className="actions">
            <button type="button" className="primary" onClick={openDemo}>Try my diagnostics tool</button>
            <a href={GITHUB}>GitHub</a>
            <a href={LINKEDIN}>LinkedIn</a>
          </div>
          <p className="note">The car is drawn as a LiDAR scanner sees it: points of light, no surfaces.</p>
        </section>

        <section className="hood" data-shot="engine">
          <h2>Under the hood</h2>
          <p>
            Four pistons on real crank geometry, firing in the order <span className="keep">1-3-4-2</span>, slowed down 60 times. The small
            network above them stands for the AI I'm learning: it decides, the engine follows.
          </p>
          <label className="throttle">
            <span>Throttle</span>
            <input type="range" min="800" max="5400" step="100" value={rpm} onChange={changeSpeed} aria-valuetext={`${rpm} rpm`} />
            <output>{rpm.toLocaleString("en-US")} rpm</output>
          </label>
        </section>

        <section id="work" data-shot="engine">
          <article className="feature">
            <div>
              <h2>UDS Trace Analyzer</h2>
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
            <Decoder paused={paused || demoOpen} />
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

        <section id="skills" className="narrow" data-shot="parts">
          <h2>Skills</h2>
          <dl className="spec">
            {SKILLS.map(([name, items]) => <div key={name}><dt>{name}</dt><dd>{items}</dd></div>)}
          </dl>
        </section>

        <section id="path" className="narrow" data-shot="road">
          <h2>Experience and education</h2>
          <dl className="spec">
            {PATH.map(([when, what, detail]) => (
              <div key={what}><dt>{when}</dt><dd><strong>{what}</strong><br />{detail}</dd></div>
            ))}
          </dl>
        </section>

        <section id="contact" className="contact narrow" data-shot="leave">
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
