import { useEffect } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import "./App.css";

import profile from "./assets/photo.avif";

// ICONS
import {
  FaJava,
  FaReact,
  FaNodeJs,
  FaDatabase,
  FaDocker,
  FaGitAlt
} from "react-icons/fa";

import {
  SiJavascript,
  SiMysql,
  SiSpringboot,
  SiTypescript,
  SiPostgresql,
  SiRedis,
  SiMongodb,
  SiHtml5,
  SiPostman
} from "react-icons/si";

function App() {

 useEffect(() => {
  AOS.init({
    duration: 1000,
    once: true,
  });

  // 🔥 CURSOR
  const cursor = document.querySelector(".cursor-glow");

  const moveCursor = (e) => {
    if (cursor) {
      cursor.style.left = e.clientX + "px";
      cursor.style.top = e.clientY + "px";
    }
  };

  window.addEventListener("mousemove", moveCursor);

  // 🔥 TYPING ANIMATION (IMPORTANT: yahi andar hona chahiye)
  const texts = [
    "Software Engineer",
    "Full Stack Developer",
    "Java Developer"
  ];

  let index = 0;
  let charIndex = 0;
  let isDeleting = false;

  const type = () => {
    const element = document.querySelector(".typing-text");
    if (!element) return;

    const current = texts[index];

    if (isDeleting) {
      charIndex--;
    } else {
      charIndex++;
    }

    element.textContent = current.substring(0, charIndex);

    if (!isDeleting && charIndex === current.length) {
      isDeleting = true;
      setTimeout(type, 1200);
      return;
    }

    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      index = (index + 1) % texts.length;
    }

    setTimeout(type, isDeleting ? 60 : 100);
  };

  type();

  // CLEANUP
  return () => window.removeEventListener("mousemove", moveCursor);

}, []);
  // 🔥 FORM SUBMIT HANDLER (ADDED)
  const handleSubmit = (e) => {
    e.preventDefault();

    const name = e.target[0].value;
    const email = e.target[1].value;
    const message = e.target[2].value;

    console.log({ name, email, message });

    alert("Message sent successfully ✅");

    e.target.reset();
  };

  return (
   <>
    <div className="smoke-bg">
      <span></span>
      <span></span>
      <span></span>
      <span></span>
      <span></span>
    </div>

    <div className="cursor-glow"></div>

    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <h2>Harshit Anjana</h2>
        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href="#education">Education</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">

        <div className="hero-container">

          {/* LEFT */}
          <div className="hero-left" data-aos="fade-right">

            <h1 className="gradient-text">
              <span className="typing-text">Software Engineer</span>
            </h1>

            <p>
              Full-Stack Java Developer with experience building scalable applications using C#, .Net, Java, Spring Boot, React, and MySQL.
            </p>

            <p>
              Passionate about backend systems, REST APIs, and modern frontend design. Strong interest in microservices and system design.
            </p>

            <p>
              Currently learning advanced full-stack development at CDAC Bangalore and working as an associate softawre developer at KPIT.
            </p>

          </div>

          {/* RIGHT */}
          <div className="hero-right" data-aos="fade-left">

            <div className="image-wrapper">
              <img src={profile} alt="profile" />
            </div>

            <div className="social-icons">
              <a href="mailto:aanjnaharshit@gmail.com">📧</a>
              <a href="https://www.linkedin.com/in/harshitaanjna/">🔗</a>
              <a href="https://github.com/harshitaanjna29">💻</a>
              
            </div>

          </div>

        </div>

      </section>

      {/* ABOUT */}
      <section id="about" className="section" data-aos="fade-up">
        <h2>About Me</h2>
        <p>
          Associate Software Developer at KPIT 
        </p>
      </section>

      {/* SKILLS */}
      <section id="skills" className="section" data-aos="fade-up">
        <h2 className="section-title">Technical Skills</h2>

        <div className="skills-container">

          <div className="skills-box">
            <h3>Programming Languages</h3>
            <div className="skills-grid">
              <div className="skill"><FaJava /> Java</div>
              <div className="skill"><SiJavascript /> JavaScript</div>
              <div className="skill"><SiTypescript /> TypeScript</div>
              <div className="skill"><FaDatabase /> SQL</div>
            </div>
          </div>

          <div className="skills-box">
            <h3>Backend Technologies</h3>
            <div className="skills-grid">
              <div className="skill"><SiSpringboot /> Spring Boot</div>
              <div className="skill"><FaNodeJs /> Node.js</div>
              <div className="skill">REST APIs</div>
              <div className="skill">Hibernate</div>
              <div className="skill">Microservices</div>
            </div>
          </div>

          <div className="skills-box">
            <h3>Databases & Caching</h3>
            <div className="skills-grid">
              <div className="skill"><SiPostgresql /> PostgreSQL</div>
              <div className="skill"><SiRedis /> Redis</div>
              <div className="skill"><SiMongodb /> MongoDB</div>
              <div className="skill"><SiMysql /> MySQL</div>
            </div>
          </div>

          <div className="skills-box">
            <h3>Frontend Technologies</h3>
            <div className="skills-grid">
              <div className="skill"><FaReact /> React</div>
              <div className="skill"><SiHtml5 /> HTML5</div>
              <div className="skill">CSS</div>
              <div className="skill">Redux</div>
              <div className="skill">React Router</div>
            </div>
          </div>

          <div className="skills-box">
            <h3>DevOps & Cloud</h3>
            <div className="skills-grid">
              <div className="skill"><FaDocker /> Docker</div>
              <div className="skill"><FaGitAlt /> Git</div>
              <div className="skill">GitHub</div>
              <div className="skill">CI/CD</div>
            </div>
          </div>

          <div className="skills-box">
            <h3>Testing & Tools</h3>
            <div className="skills-grid">
              <div className="skill"><SiPostman /> Postman</div>
              <div className="skill">JUnit</div>
              <div className="skill">Mockito</div>
              <div className="skill">IntelliJ</div>
              <div className="skill">VS Code</div>
            </div>
          </div>

        </div>
      </section>

      {/* EDUCATION */}
      <section id="education" className="section" data-aos="fade-up">
        <h2>Education</h2>

        <div className="education-card">
          <h3>PG-DAC (Advanced Computing)</h3>
          <p>CDAC Bangalore</p>
          <span>August 2025 - February 2026</span>
          <p>CGPA: 7.48</p>
        </div>

        <div className="education-card">
          <h3>Bachelor of Technology</h3>
          <p>Engineering College</p>
          <span>2020 - 2024</span>
          <p>CGPA: 8.5</p>
        </div>
      </section>

      {/* EXPERIENCE */}
<section id="experience" className="section" data-aos="fade-up">
  <h2>Experience</h2>

  <div className="timeline">

    {/* LEFT */}
    <div className="timeline-item left">
      <div className="timeline-dot"></div>
      <div className="timeline-content">
        <h3>Associate Software Developer</h3>
        <span className="company">KPIT</span>
        <p>Working on full stack applications using C# and .Net</p>
      </div>
    </div>

    {/* RIGHT */}
    <div className="timeline-item right">
      <div className="timeline-dot"></div>
      <div className="timeline-content">
        <h3>PG-DAC Student</h3>
        <span className="company">CDAC Bangalore</span>
        <p>Learning backend, frontend and system design.</p>
      </div>
    </div>

  </div>
</section>

      {/* CONTACT */}
      <section id="contact" className="section" data-aos="fade-up">
        <h2 className="section-title">Contact Me</h2>

        <div className="contact-container">

          <div className="contact-left">
            <h3>Get In Touch</h3>
            <p>Feel free to contact me for any work or suggestions below.</p>

            <p>📧 aanjnaharshit@gmail.com</p>
            <p>🔗 https://www.linkedin.com/in/harshitaanjna/</p>
            <p>💻 https://github.com/harshitaanjna29</p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <input type="text" placeholder="Your name" />
            <input type="email" placeholder="Your email" />
            <textarea placeholder="Your message"></textarea>
            <button type="submit">Send Message</button>
          </form>

        </div>
      </section>

    </div></>
  );
}

export default App;
