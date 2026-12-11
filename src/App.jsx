import { useEffect, useRef, useState } from 'react';
import {
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  EMAIL,
  GITHUB,
  LINKEDIN,
  achievements,
  certifications,
  education,
  experience,
  heroRoles,
  learnings,
  marquee,
  moreProjects,
  navLinks,
  orbitInner,
  orbitOuter,
  projects,
  skillGroups,
  stats,
} from './data';

const ease = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease, delay } }),
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const pop = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.6, ease } },
};

function Reveal({ children, delay = 0, className, as = 'div' }) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      variants={fadeUp}
      custom={delay}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </Tag>
  );
}

function SectionHead({ index, label, title }) {
  return (
    <div className="section-head">
      <Reveal className="section-label">
        <span className="section-index">{index}</span> {label}
      </Reveal>
      <Reveal as="h2" className="section-title" delay={0.1}>
        {title}
      </Reveal>
    </div>
  );
}

/* ── Cursor (only on mouse devices) ── */
function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    document.body.classList.add('has-cursor');
    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let frame;

    const move = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px)`;
    };
    const over = (e) => {
      const hovered = Boolean(e.target.closest('a, button, .hoverable'));
      dot.current?.classList.toggle('hovered', hovered);
      ring.current?.classList.toggle('hovered', hovered);
    };
    const loop = () => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      if (ring.current) ring.current.style.transform = `translate(${rx}px, ${ry}px)`;
      frame = requestAnimationFrame(loop);
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseover', over);
    loop();
    return () => {
      document.body.classList.remove('has-cursor');
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', over);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="cursor" ref={dot} />
      <div className="cursor-ring" ref={ring} />
    </>
  );
}

/* ── Navigation with active section ── */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    navLinks.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <motion.nav
        className={`nav ${scrolled ? 'scrolled' : ''}`}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease, delay: 0.2 }}
      >
        <a href="#hero" className="nav-logo">
          KG<span>.</span>
        </a>
        <ul className={`nav-links ${open ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <li key={link.id}>
              <a
                href={`#${link.id}`}
                className={active === link.id ? 'active' : ''}
                onClick={() => setOpen(false)}
              >
                {link.label}
                {active === link.id && <motion.span layoutId="nav-pill" className="nav-pill" />}
              </a>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={`nav-toggle ${open ? 'open' : ''}`}
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </motion.nav>
    </>
  );
}

/* ── Typewriter ── */
function useTypewriter(words) {
  const [text, setText] = useState('');
  useEffect(() => {
    let word = 0;
    let char = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      const current = words[word];
      char += deleting ? -1 : 1;
      setText(current.slice(0, char));
      let delay = deleting ? 35 : 75;
      if (!deleting && char === current.length) {
        deleting = true;
        delay = 2000;
      } else if (deleting && char === 0) {
        deleting = false;
        word = (word + 1) % words.length;
        delay = 350;
      }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 1400);
    return () => clearTimeout(timer);
  }, [words]);
  return text;
}

function SplitName({ text, className, delay = 0 }) {
  return (
    <span className={`split ${className || ''}`} aria-label={text}>
      {text.split('').map((ch, i) => (
        <span key={i} className="split-mask" aria-hidden="true">
          <motion.span
            className="split-char"
            initial={{ y: '110%', rotate: 8 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{ duration: 0.9, ease, delay: delay + i * 0.05 }}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

function Orbit() {
  return (
    <motion.div
      className="orbit"
      initial={{ opacity: 0, scale: 0.6, rotate: -30 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ duration: 1.4, ease, delay: 0.6 }}
    >
      <div className="orbit-core">
        <span>KG</span>
      </div>
      <div className="orbit-ring ring-1">
        {orbitInner.map((t, i) => (
          <span key={t} className="orbit-item" style={{ '--angle': `${(360 / orbitInner.length) * i}deg` }}>
            <span className="orbit-chip">{t}</span>
          </span>
        ))}
      </div>
      <div className="orbit-ring ring-2">
        {orbitOuter.map((t, i) => (
          <span key={t} className="orbit-item" style={{ '--angle': `${(360 / orbitOuter.length) * i}deg` }}>
            <span className="orbit-chip">{t}</span>
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function Hero() {
  const role = useTypewriter(heroRoles);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 20 });
  const sy = useSpring(my, { stiffness: 40, damping: 20 });
  const glow1x = useTransform(sx, (v) => v * 40);
  const glow1y = useTransform(sy, (v) => v * 40);
  const glow2x = useTransform(sx, (v) => v * -60);
  const glow2y = useTransform(sy, (v) => v * -60);

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 120]);
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);

  const onMove = (e) => {
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section id="hero" onMouseMove={onMove}>
      <div className="hero-grid-bg" />
      <motion.div className="hero-glow" style={{ x: glow1x, y: glow1y }} />
      <motion.div className="hero-glow2" style={{ x: glow2x, y: glow2y }} />

      <motion.div className="hero-inner" style={{ y: heroY, opacity: heroOpacity }}>
        <div className="hero-content">
          <motion.div
            className="hero-status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.3 }}
          >
            <span className="dot" />
            SDE Intern @ ShopDeck · Open to opportunities
          </motion.div>

          <h1 className="hero-name">
            <SplitName text="Kapil" delay={0.4} />
            <br />
            <SplitName text="Goyal" className="accent" delay={0.65} />
          </h1>

          <motion.p
            className="hero-headline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 1.1 }}
          >
            Full-Stack Software Engineer <span>|</span> React · Node.js · AWS · Applied AI
          </motion.p>

          <motion.p
            className="hero-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
          >
            <span className="prompt">&gt;</span> {role}
            <span className="caret" />
          </motion.p>

          <motion.p
            className="hero-tagline"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 1.4 }}
          >
            I build fast, reliable products — from microservices and data pipelines to offline-first,
            AI-powered apps that real people use.
          </motion.p>

          <motion.div
            className="hero-cta"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 1.55 }}
          >
            <Magnetic>
              <a href="#projects" className="btn-primary">
                View My Work <span className="arrow">→</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a href="#contact" className="btn-ghost">
                Let&apos;s Connect
              </a>
            </Magnetic>
          </motion.div>
        </div>

        <Orbit />
      </motion.div>

      <motion.a
        href="#about"
        className="scroll-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        aria-label="Scroll down"
      >
        <span className="mouse">
          <span className="wheel" />
        </span>
      </motion.a>
    </section>
  );
}

/* ── Magnetic button wrapper ── */
function Magnetic({ children }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 200, damping: 15 });
  const sy = useSpring(y, { stiffness: 200, damping: 15 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.3);
    y.set((e.clientY - r.top - r.height / 2) * 0.3);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.div className="magnetic" style={{ x: sx, y: sy }} onMouseMove={onMove} onMouseLeave={reset}>
      {children}
    </motion.div>
  );
}

function Marquee() {
  const items = [...marquee, ...marquee];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {items.map((t, i) => (
          <span key={i} className="marquee-item">
            {t} <span className="marquee-star">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Counter({ to, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    if (reduce) {
      setVal(to);
      return undefined;
    }
    const controls = animate(0, to, { duration: 1.8, ease: 'easeOut', onUpdate: (v) => setVal(Math.round(v)) });
    return () => controls.stop();
  }, [inView, reduce, to]);
  return (
    <span ref={ref}>
      {val}
      {suffix}
    </span>
  );
}

function About() {
  return (
    <section id="about">
      <SectionHead index="01" label="About Me" title={<>Engineering that ships,<br />scales and helps.</>} />
      <div className="about-grid">
        <div className="about-text">
          <Reveal as="p">
            I&apos;m <strong>Kapil Goyal</strong>, a final-year B.Tech CSIT student at Acropolis Institute of
            Technology and Research, Indore, and a <strong>Software Development Engineer Intern at ShopDeck</strong>,
            Bengaluru.
          </Reveal>
          <Reveal as="p" delay={0.1}>
            At ShopDeck I work across a real microservice system: <strong>SQS queues, Airflow pipelines,
            BigQuery, payment webhooks</strong> and React dashboards, with every change going through code review
            and a staging release.
          </Reveal>
          <Reveal as="p" delay={0.2}>
            I led the frontend of <strong>OHARA</strong>, an offline-first AI care companion for elders with
            dementia, and I love turning explainable AI into products that feel simple and kind to use.
          </Reveal>
        </div>

        <motion.div
          className="about-stats"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          {stats.map((s) => (
            <motion.div key={s.label} className="stat-card hoverable" variants={pop} whileHover={{ y: -6 }}>
              <div className="stat-number">
                <Counter to={s.value} suffix={s.suffix} />
              </div>
              <div className="stat-label">{s.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function Experience() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  return (
    <section id="experience">
      <SectionHead index="02" label="Experience" title={<>Where I&apos;ve been<br />building.</>} />
      <div className="timeline" ref={ref}>
        <div className="timeline-track" />
        <motion.div className="timeline-line" style={{ scaleY }} />
        {experience.map((job, i) => (
          <motion.article
            key={job.company}
            className="timeline-item"
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease, delay: i * 0.1 }}
          >
            <span className={`timeline-dot ${job.current ? 'current' : ''}`} />
            <div className="job-card hoverable">
              <div className="job-top">
                <div>
                  <h3 className="job-role">{job.role}</h3>
                  <div className="job-company">
                    {job.company} <span>· {job.place}</span>
                  </div>
                </div>
                <span className={`job-period ${job.current ? 'current' : ''}`}>{job.period}</span>
              </div>
              <ul className="job-points">
                {job.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <div className="pill-row">
                {job.tags.map((t) => (
                  <span key={t} className="pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function TiltCard({ children, className, style }) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(y, [0, 1], [7, -7]), { stiffness: 180, damping: 18 });
  const rotateY = useSpring(useTransform(x, [0, 1], [-7, 7]), { stiffness: 180, damping: 18 });

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    x.set(px);
    y.set(py);
    e.currentTarget.style.setProperty('--mx', `${px * 100}%`);
    e.currentTarget.style.setProperty('--my', `${py * 100}%`);
  };
  const reset = () => {
    x.set(0.5);
    y.set(0.5);
  };

  return (
    <motion.div
      className={className}
      style={{ ...style, rotateX, rotateY, transformPerspective: 1100 }}
      onMouseMove={onMove}
      onMouseLeave={reset}
      variants={pop}
    >
      {children}
    </motion.div>
  );
}

function Projects() {
  return (
    <section id="projects">
      <SectionHead index="03" label="Featured Work" title={<>Projects that<br />matter.</>} />
      <motion.div
        className="projects-grid"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
      >
        {projects.map((p, i) => (
          <TiltCard
            key={p.title}
            className={`project-card hoverable ${i === 0 ? 'featured' : ''}`}
            style={{ '--accent-c': p.accent }}
          >
            <div className="project-glow" />
            <div className="project-head">
              <span className="project-tag">{p.tag}</span>
              <span className="project-badge">{p.badge}</span>
            </div>
            <h3 className="project-title">{p.title}</h3>
            <div className="project-sub">{p.subtitle}</div>
            <p className="project-desc">{p.description}</p>
            <ul className="project-highlights">
              {p.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="pill-row">
              {p.stack.map((s) => (
                <span key={s} className="pill">
                  {s}
                </span>
              ))}
            </div>
            <a href={p.url} target="_blank" rel="noreferrer" className="project-link">
              View on GitHub <span className="arrow">→</span>
            </a>
          </TiltCard>
        ))}
      </motion.div>

      <Reveal className="more-projects">
        <span>More on GitHub:</span>
        {moreProjects.map((m) => (
          <a key={m.name} href={m.url} target="_blank" rel="noreferrer" className="more-link">
            {m.name}
          </a>
        ))}
        <a href={GITHUB} target="_blank" rel="noreferrer" className="more-link all">
          All repos →
        </a>
      </Reveal>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills">
      <SectionHead index="04" label="Technical Arsenal" title={<>Skills &amp;<br />technologies.</>} />
      <motion.div
        className="skills-grid"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
      >
        {skillGroups.map((g) => (
          <motion.div key={g.title} className="skill-group hoverable" variants={pop} whileHover={{ y: -6 }}>
            <div className="skill-group-head">
              <span className="skill-icon">{g.icon}</span>
              <h3>{g.title}</h3>
            </div>
            <div className="pill-row">
              {g.items.map((item) => (
                <span key={item} className="pill skill-pill">
                  {item}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function Learning() {
  return (
    <section id="learning">
      <SectionHead index="05" label="What I Learned" title={<>Lessons from<br />real work.</>} />
      <motion.div
        className="learn-grid"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
      >
        {learnings.map((l, i) => (
          <motion.div key={l.title} className="learn-card hoverable" variants={pop}>
            <span className="learn-num">{String(i + 1).padStart(2, '0')}</span>
            <motion.span
              className="learn-icon"
              whileHover={{ rotate: [0, -12, 12, 0], scale: 1.2 }}
              transition={{ duration: 0.5 }}
            >
              {l.icon}
            </motion.span>
            <h3>{l.title}</h3>
            <p>{l.text}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function Credentials() {
  return (
    <section id="credentials">
      <SectionHead index="06" label="Credentials" title={<>Certifications &amp;<br />achievements.</>} />
      <motion.div
        className="cert-grid"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.1 }}
      >
        {certifications.map((c) => (
          <motion.div key={c.name} className="cert-card hoverable" variants={pop} whileHover={{ x: 6 }}>
            <span className="cert-icon">{c.icon}</span>
            <div>
              <div className="cert-name">{c.name}</div>
              <div className="cert-issuer">{c.issuer}</div>
              <div className="cert-note">{c.note}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="achieve-grid"
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
      >
        {achievements.map((a) => (
          <motion.div key={a.title} className="achieve-card hoverable" variants={pop} whileHover={{ y: -6 }}>
            <span className="achieve-icon">{a.icon}</span>
            <h3>{a.title}</h3>
            <p>{a.text}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function Education() {
  return (
    <section id="education">
      <SectionHead index="07" label="Academic Journey" title="Education." />
      <div className="edu-list">
        {education.map((e, i) => (
          <motion.div
            key={e.year}
            className="edu-item hoverable"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, ease, delay: i * 0.12 }}
          >
            <span className="edu-year">{e.year}</span>
            <div>
              <div className="edu-degree">{e.degree}</div>
              <div className="edu-school">{e.school}</div>
            </div>
            <span className="edu-score">{e.score}</span>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

const icons = {
  mail: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 .5a12 12 0 00-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0012 .5z" />
    </svg>
  ),
};

function Contact() {
  const links = [
    { label: 'Email', href: `mailto:${EMAIL}`, icon: icons.mail },
    { label: 'LinkedIn', href: LINKEDIN, icon: icons.linkedin },
    { label: 'GitHub', href: GITHUB, icon: icons.github },
  ];
  return (
    <section id="contact">
      <div className="contact-orb" />
      <div className="contact-inner">
        <Reveal className="section-label center">
          <span className="section-index">08</span> Let&apos;s Talk
        </Reveal>
        <Reveal as="h2" className="contact-title" delay={0.1}>
          Have an idea or a role?
          <br />
          <span className="gradient-text">Let&apos;s build it.</span>
        </Reveal>
        <Reveal as="p" className="contact-sub" delay={0.2}>
          Open to full-time SDE roles, internships and collaborations. My inbox is always open.
        </Reveal>
        <motion.div
          className="contact-links"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
        >
          {links.map((l) => (
            <motion.a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="contact-link"
              variants={pop}
              whileHover={{ y: -4 }}
            >
              {l.icon}
              {l.label}
            </motion.a>
          ))}
        </motion.div>
        <Reveal delay={0.3}>
          <Magnetic>
            <a href={`mailto:${EMAIL}`} className="btn-primary big">
              Say Hello 👋
            </a>
          </Magnetic>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Cursor />
      <div className="noise" />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Learning />
        <Credentials />
        <Education />
        <Contact />
      </main>
      <footer>
        <span className="logo">
          Kapil Goyal<span>.</span>
        </span>
        <span>Designed &amp; developed with ♥ in Indore · 2026</span>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </footer>
    </MotionConfig>
  );
}
