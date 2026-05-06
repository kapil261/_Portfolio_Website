import { useEffect, useRef, useState } from 'react';

const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Education', href: '#education' },
  { label: 'Contact', href: '#contact' },
];

const heroRoles = ['Full Stack Developer', 'MERN Stack Engineer', 'Problem Solver', 'UI Enthusiast'];
const techTags = ['React.js', 'Node.js', 'JavaScript', 'DSA / C++', 'Docker', 'Figma'];
const skills = [
  { icon: '⚛️', name: 'React.js' },
  { icon: '🟨', name: 'JavaScript' },
  { icon: '🟦', name: 'C++' },
  { icon: '🌿', name: 'Node.js' },
  { icon: '🎯', name: 'DSA' },
  { icon: '🌐', name: 'HTML5' },
  { icon: '🎨', name: 'CSS3' },
  { icon: '🐙', name: 'Git' },
  { icon: '🐳', name: 'Docker' },
  { icon: '🖌️', name: 'Figma' },
];

const projects = [
  {
    number: '01',
    tag: '🤖 AI · Recommendation',
    title: 'NetGPT',
    description:
      "An AI-powered platform fusing ChatGPT's conversational intelligence with Netflix-style personalized content recommendations. Users receive curated movie suggestions based on natural language interactions and preference modeling.",
    stack: ['React.js', 'Redux', 'GPT API', 'Firebase', 'Tailwind'],
    url: 'https://github.com/kapil261',
  },
  {
    number: '02',
    tag: '⚔️ AI · Benchmarking',
    title: 'AI Battle Arena',
    description:
      'A competitive playground for AI models — test and benchmark ChatGPT vs Google Gemini side by side. Users can compare model responses, evaluate output quality, and identify the best AI for any given task with real-time analysis.',
    stack: ['React.js', 'Node.js', 'OpenAI API', 'Gemini API', 'REST API'],
    url: 'https://github.com/kapil261',
  },
  {
    number: '03',
    tag: '🥛 AI · IoT · AgriTech',
    title: 'MilkoSense',
    description:
      'An AI-based milk quality testing system that analyzes physical and chemical parameters to detect adulteration, ensure dairy safety, and guarantee purity. Features multi-sensor integration and real-time smart reporting for the dairy industry.',
    stack: ['React.js', 'AI/ML', 'IoT Sensors', 'Node.js', 'MongoDB'],
    url: 'https://github.com/kapil261',
  },
];

const education = [
  {
    year: '2023 — 2027 (Ongoing)',
    degree: 'B.Tech in Computer Science & IT (CSIT)',
    school: 'Acropolis Institute of Technology and Research (AITR), Indore — Affiliated to RGPV Bhopal',
    score: "Average: 76% · 🏆 Chairman's Award",
  },
  {
    year: '2022',
    degree: 'Higher Secondary Certificate (HSC)',
    school: 'Nav Bharat Senior Secondary School, Indore — State Board',
    score: 'Score: 87%',
  },
  {
    year: '2020',
    degree: 'Secondary School Certificate (SSC)',
    school: 'Nav Bharat Senior Secondary School, Indore — State Board',
    score: 'Score: 93%',
  },
];

const certifications = [
  {
    icon: '🎓',
    name: 'Object-Oriented Programming (OOPs)',
    issuer: 'NPTEL — IIT Certified Examination',
    score: 'Score: 81%',
  },
  {
    icon: '🗄️',
    name: 'Database Management Systems (DBMS)',
    issuer: 'NPTEL — IIT Certified Examination',
    score: 'Score: 73%',
  },
];

const contactLinks = [
  {
    label: 'Email Me',
    href: 'mailto:kapilgoel2606@gmail.com',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/kapil-goel-796a96343/',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    label: 'GitHub',
    href: 'https://github.com/kapil261',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" />
      </svg>
    ),
  },
];

function App() {
  const cursorRef = useRef(null);
  const cursorRingRef = useRef(null);
  const [heroTitle, setHeroTitle] = useState('Full Stack Web Developer');

  useEffect(() => {
    const cursor = cursorRef.current;
    const cursorRing = cursorRingRef.current;
    if (!cursor || !cursorRing) return;

    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;
    let animationFrame;
    let typeTimeout;
    let titleTimeout;

    const handleMouseMove = (event) => {
      mx = event.clientX;
      my = event.clientY;
      cursor.style.left = `${mx}px`;
      cursor.style.top = `${my}px`;
    };

    const animateRing = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      cursorRing.style.left = `${rx}px`;
      cursorRing.style.top = `${ry}px`;
      animationFrame = requestAnimationFrame(animateRing);
    };

    const setHoverState = (hovered) => {
      cursor.classList.toggle('hovered', hovered);
      cursorRing.classList.toggle('hovered', hovered);
    };

    const hoverTargets = document.querySelectorAll('a, button, .skill-card, .project-card, .stat-card');
    const hoverEnter = () => setHoverState(true);
    const hoverLeave = () => setHoverState(false);
    hoverTargets.forEach((target) => {
      target.addEventListener('mouseenter', hoverEnter);
      target.addEventListener('mouseleave', hoverLeave);
    });

    const navbar = document.getElementById('navbar');
    const handleScroll = () => {
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.12 }
    );

    const revealElements = document.querySelectorAll('.reveal, .edu-item');
    revealElements.forEach((el) => revealObserver.observe(el));

    const projectCards = document.querySelectorAll('.project-card');
    const handleProjectMouse = (event) => {
      const card = event.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    };
    projectCards.forEach((card) => card.addEventListener('mousemove', handleProjectMouse));

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    const typewrite = () => {
      const current = heroRoles[roleIndex];
      if (isDeleting) {
        setHeroTitle(current.slice(0, charIndex));
        charIndex -= 1;
        if (charIndex < 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % heroRoles.length;
          charIndex = 0;
          titleTimeout = setTimeout(typewrite, 400);
          return;
        }
      } else {
        setHeroTitle(current.slice(0, charIndex));
        charIndex += 1;
        if (charIndex > current.length) {
          isDeleting = true;
          titleTimeout = setTimeout(typewrite, 2200);
          return;
        }
      }
      typeTimeout = setTimeout(typewrite, isDeleting ? 40 : 80);
    };
    titleTimeout = setTimeout(typewrite, 1800);

    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    const handleAnchorClick = (event) => {
      event.preventDefault();
      const target = document.querySelector(event.currentTarget.getAttribute('href'));
      target?.scrollIntoView({ behavior: 'smooth' });
    };
    anchorLinks.forEach((anchor) => anchor.addEventListener('click', handleAnchorClick));

    window.addEventListener('mousemove', handleMouseMove);
    animateRing();
    handleScroll();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrame);
      clearTimeout(typeTimeout);
      clearTimeout(titleTimeout);
      hoverTargets.forEach((target) => {
        target.removeEventListener('mouseenter', hoverEnter);
        target.removeEventListener('mouseleave', hoverLeave);
      });
      projectCards.forEach((card) => card.removeEventListener('mousemove', handleProjectMouse));
      anchorLinks.forEach((anchor) => anchor.removeEventListener('click', handleAnchorClick));
      revealObserver.disconnect();
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={cursorRef} />
      <div className="cursor-ring" ref={cursorRingRef} />

      <nav id="navbar">
        <a href="#hero" className="nav-logo">
          KG<span>.</span>
        </a>
        <ul className="nav-links">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <section id="hero">
        <div className="hero-grid-bg" />
        <div className="hero-glow" />
        <div className="hero-glow2" />

        <div className="hero-content">
          <div className="hero-status">
            <span className="dot" />
            Available for opportunities
          </div>

          <h1 className="hero-name">
            Kapil<br />
            <span className="accent">Goyal</span>
          </h1>

          <p className="hero-title">{heroTitle}</p>

          <p className="hero-tagline">
            Building clean, high-impact web apps that work beautifully and scale reliably.
          </p>

          <div className="hero-cta">
            <a href="#projects" className="btn-primary">
              View My Work →
            </a>
            <a href="#contact" className="btn-ghost">
              Let's Connect
            </a>
          </div>
        </div>

        <div className="hero-tags">
          {techTags.map((tag) => (
            <div key={tag} className="tech-tag">
              {tag}
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section id="about">
        <div className="section-label">About Me</div>
        <h2 className="section-title reveal">
          Building the web,
          <br />
          one commit at a time.
        </h2>

        <div className="about-grid">
          <div className="about-text reveal reveal-delay-1">
            <p>
              I’m <strong>Kapil Goyal</strong>, a B.Tech CSIT student at Acropolis Institute of Technology and Research,
              passionate about building real-world solutions through clean and efficient engineering.
            </p>
            <p>
              I specialize in <strong>MERN Stack development</strong>, crafting seamless user experiences with React
              and building scalable backends using Node.js. With a strong foundation in Data Structures and Algorithms,
              I approach problems with clarity and efficiency.
            </p>
            <p>
              I’m driven by curiosity, constantly exploring new technologies and creating AI-powered, user-centric
              applications.
            </p>

            <div className="about-stats">
              <div className="stat-card reveal reveal-delay-2">
                <div className="stat-number">3+</div>
                <div className="stat-label">Projects Shipped</div>
              </div>
              <div className="stat-card reveal reveal-delay-2">
                <div className="stat-number">76%</div>
                <div className="stat-label">B.Tech Average</div>
              </div>
              <div className="stat-card reveal reveal-delay-3">
                <div className="stat-number">2</div>
                <div className="stat-label">NPTEL Certifications</div>
              </div>
              <div className="stat-card reveal reveal-delay-3">
                <div className="stat-number">∞</div>
                <div className="stat-label">Lines of Curiosity</div>
              </div>
            </div>
          </div>

          <div className="about-info reveal reveal-delay-2">
            <div className="info-row">
              <span className="info-key">Location</span>
              <span className="info-val">Indore, M.P., India</span>
            </div>
            <div className="info-row">
              <span className="info-key">Degree</span>
              <span className="info-val">B.Tech CSIT — AITR (2023–27)</span>
            </div>
            <div className="info-row">
              <span className="info-key">Email</span>
              <span className="info-val">
                <a href="mailto:kapilgoel2606@gmail.com">kapilgoel2606@gmail.com</a>
              </span>
            </div>
            <div className="info-row">
              <span className="info-key">GitHub</span>
              <span className="info-val">
                <a href="https://github.com/kapil261" target="_blank" rel="noreferrer">
                  github.com/kapil261
                </a>
              </span>
            </div>
            <div className="info-row">
              <span className="info-key">LinkedIn</span>
              <span className="info-val">
                <a href="https://www.linkedin.com/in/kapil-goel-796a96343/" target="_blank" rel="noreferrer">
                  kapil-goel-796a96343
                </a>
              </span>
            </div>
            <div className="info-row">
              <span className="info-key">Interest</span>
              <span className="info-val">Problem Solving · AI · Web Dev</span>
            </div>
            <div className="info-row">
              <span className="info-key">Languages</span>
              <span className="info-val">Hindi · English</span>
            </div>
            <div className="info-row">
              <span className="info-key">Award</span>
              <span className="info-val">🏆 Chairman's Award — 80%+ Attendance</span>
            </div>
          </div>
        </div>
      </section>

      <div className="divider" />

      <section id="skills">
        <div className="section-label">Technical Arsenal</div>
        <h2 className="section-title reveal">Skills & Technologies</h2>

        <div className="skills-container">
          {skills.map((skill) => (
            <div key={skill.name} className="skill-card reveal">
              <div className="skill-icon">{skill.icon}</div>
              <div className="skill-name">{skill.name}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section id="projects">
        <div className="section-label">Featured Work</div>
        <h2 className="section-title reveal">Projects That<br />Ship & Scale</h2>

        <div className="projects-grid">
          {projects.map((project) => (
            <div key={project.number} className="project-card reveal">
              <div className="project-number">{project.number}</div>
              <div className="project-tag">{project.tag}</div>
              <h3 className="project-title">{project.title}</h3>
              <p className="project-desc">{project.description}</p>
              <div className="project-stack">
                {project.stack.map((item) => (
                  <span key={item} className="stack-pill">
                    {item}
                  </span>
                ))}
              </div>
              <a href={project.url} target="_blank" rel="noreferrer" className="project-link">
                View Project <span className="arrow">→</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section id="education">
        <div className="section-label">Academic Journey</div>
        <h2 className="section-title reveal">Education</h2>

        <div className="edu-timeline">
          {education.map((item) => (
            <div key={item.year} className="edu-item reveal">
              <div className="edu-year">{item.year}</div>
              <div className="edu-degree">{item.degree}</div>
              <div className="edu-school">{item.school}</div>
              <span className="edu-score">{item.score}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section id="certifications">
        <div className="section-label">Credentials</div>
        <h2 className="section-title reveal">Certifications</h2>

        <div className="cert-grid">
          {certifications.map((cert) => (
            <div key={cert.name} className="cert-card reveal">
              <div className="cert-icon">{cert.icon}</div>
              <div className="cert-body">
                <div className="cert-name">{cert.name}</div>
                <div className="cert-issuer">{cert.issuer}</div>
                <div className="cert-score">{cert.score}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider" />

      <section id="contact">
        <div className="contact-inner">
          <div className="section-label" style={{ justifyContent: 'center', marginBottom: '16px' }}>
            Let's Talk
          </div>
          <h2 className="contact-title reveal">
            Have a project in
            <br />
            mind? <span>Let's build.</span>
          </h2>
          <p className="contact-sub reveal reveal-delay-1">
            Whether it's a collaboration, internship opportunity, or just a conversation about building
            something cool — my inbox is always open.
          </p>

          <div className="contact-links reveal reveal-delay-2">
            {contactLinks.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="contact-link">
                {item.icon}
                {item.label}
              </a>
            ))}
          </div>

          <a href="mailto:kapilgoel2606@gmail.com" className="btn-primary" style={{ margin: '0 auto', display: 'inline-flex' }}>
            Say Hello 👋
          </a>
        </div>
      </section>

      <footer>
        <span className="logo">Kapil Goyal</span>
        <span>Designed & Developed with ♥ in Indore · 2025</span>
        <span style={{ color: 'var(--green)' }}>kapilgoel2606@gmail.com</span>
      </footer>
    </>
  );
}

export default App;
