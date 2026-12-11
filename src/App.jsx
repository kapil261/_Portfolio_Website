import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useInView, useReducedMotion } from 'framer-motion';
import { createHologram } from './hologram';
import {
  EMAIL,
  GITHUB,
  LINKEDIN,
  achievements,
  certifications,
  education,
  experience,
  learnings,
  moreProjects,
  projects,
  skillGroups,
} from './data';

const chapters = [
  { id: 'home', label: 'Home' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'learning', label: 'Learning' },
  { id: 'credentials', label: 'Credentials' },
  { id: 'contact', label: 'Contact' },
];
const TOTAL = chapters.length - 1;
const ease = [0.22, 1, 0.36, 1];

/* ── Decoding text: random glyphs settle into the real word ── */
const GLYPHS = '█▓▒░<>/\\=+*#01ABCDEFKXZ';
function Scramble({ text, className, as = 'span', delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (!inView || reduce) {
      setOut(text);
      return undefined;
    }
    let raf;
    const start = performance.now() + delay;
    const dur = 650 + text.length * 30;
    const tick = (now) => {
      const p = Math.min(Math.max((now - start) / dur, 0), 1);
      const settled = Math.floor(p * text.length);
      setOut(
        text
          .split('')
          .map((ch, i) => (i < settled || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('')
      );
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, text, delay]);
  const Tag = as;
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true">{out}</span>
    </Tag>
  );
}

const rise = {
  hidden: { opacity: 0, y: 30 },
  show: (d = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: d } }),
};
function Rise({ children, className, delay = 0, as = 'div' }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={rise} custom={delay} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
      {children}
    </Tag>
  );
}

/* ── Loader ── */
function Loader({ pct, done }) {
  return (
    <div className={`loader ${done ? 'done' : ''}`} aria-hidden={done}>
      <svg className="loader-ring" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="78" />
        <circle cx="100" cy="100" r="62" className="dash" />
        <polygon points="100,72 124,86 124,114 100,128 76,114 76,86" className="hex" />
        <circle cx="100" cy="100" r="78" className="progress" style={{ strokeDashoffset: 490 - (490 * pct) / 100 }} />
      </svg>
      <div className="loader-line" />
      <div className="loader-text">
        BOOTING KG.SYS <span>{String(pct).padStart(2, '0')} %</span>
      </div>
    </div>
  );
}

/* ── Hologram canvas ── */
function Hologram({ ready, motionOn }) {
  const ref = useRef(null);
  const engine = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    engine.current = createHologram(ref.current, { reduced: reduce || !motionOn });
    return () => engine.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    engine.current?.setReduced(reduce || !motionOn);
  }, [reduce, motionOn]);
  useEffect(() => {
    if (ready) engine.current?.start();
  }, [ready]);

  return <canvas ref={ref} className="holo-canvas" aria-hidden="true" />;
}

function ChapterHead({ n, title, sub }) {
  return (
    <header className="chapter-head">
      <Rise className="eyebrow">
        Chapter {n} of {TOTAL}
      </Rise>
      <Scramble as="h2" className="chapter-title" text={title} />
      {sub && (
        <Rise as="p" className="chapter-sub" delay={0.15}>
          {sub}
        </Rise>
      )}
    </header>
  );
}

function Panel({ children, className = '', delay = 0 }) {
  return (
    <Rise className={`panel ${className}`} delay={delay}>
      <span className="corner tl" />
      <span className="corner tr" />
      <span className="corner bl" />
      <span className="corner br" />
      {children}
    </Rise>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };
  return (
    <div className="copy-email">
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <button type="button" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

export default function App() {
  const [pct, setPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [motionOn, setMotionOn] = useState(true);

  // Boot sequence: wait for fonts (the hologram shapes use them) and count to 100.
  useEffect(() => {
    let raf;
    let fontsReady = false;
    document.fonts?.ready.then(() => {
      fontsReady = true;
    });
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / 1700, 1);
      const value = Math.floor((fontsReady ? p : Math.min(p, 0.9)) * 100);
      setPct(value);
      if (value >= 100) {
        setTimeout(() => setReady(true), 250);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.chapter));
        }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    document.querySelectorAll('[data-chapter]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion={motionOn ? 'user' : 'always'}>
      <Loader pct={pct} done={ready} />
      <Hologram ready={ready} motionOn={motionOn} />
      <div className="scanlines" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <div className="hud-corners" aria-hidden="true">
        <span className="tl" />
        <span className="tr" />
        <span className="bl" />
        <span className="br" />
      </div>

      <header className={`topbar ${ready ? 'in' : ''}`}>
        <a href="#home" className="brand">
          Kapil Goyal <span>Full-stack software engineer</span>
        </a>
        <nav>
          {chapters.slice(1).map((c, i) => (
            <a key={c.id} href={`#${c.id}`} className={active === i + 1 ? 'on' : ''}>
              {c.label}
            </a>
          ))}
          <button type="button" className="motion-toggle" onClick={() => setMotionOn((v) => !v)}>
            Motion: {motionOn ? 'On' : 'Off'}
          </button>
        </nav>
      </header>

      <aside className={`rail ${ready ? 'in' : ''}`} aria-label="Chapters">
        {chapters.map((c, i) => (
          <a key={c.id} href={`#${c.id}`} className={active === i ? 'on' : ''} aria-label={c.label}>
            <span className="rail-label">{c.label}</span>
          </a>
        ))}
      </aside>

      <div className={`hud-meta ${ready ? 'in' : ''}`} aria-hidden="true">
        <span>Scroll: morph</span>
        <span>
          SYS.KG // CH {String(active).padStart(2, '0')} · {chapters[active].label}
        </span>
      </div>

      <main>
        {/* 0 — Hero */}
        <section id="home" data-chapter="0" className="chapter hero">
          <div className="col">
            {ready && (
              <>
                <Rise className="eyebrow">Full-stack software engineer · SDE intern @ ShopDeck</Rise>
                <h1 className="giant">
                  <Scramble text="KAPIL" />
                  <Scramble text="GOYAL" delay={150} className="glow" />
                </h1>
                <Rise as="p" className="lead" delay={0.3}>
                  I build fast, reliable products, from microservices and data pipelines to offline-first,
                  AI-powered apps that real people use.
                </Rise>
                <Rise as="p" className="lead small" delay={0.4}>
                  React · Node.js · TypeScript · C++ · AWS · Applied AI
                </Rise>
                <Rise className="links" delay={0.5}>
                  <a href="#projects">See the work</a>
                  <a href={`mailto:${EMAIL}`}>Write</a>
                  <a href={GITHUB} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </Rise>
              </>
            )}
          </div>
        </section>

        {/* 1 — Experience */}
        <section id="experience" data-chapter="1" className="chapter">
          <div className="col">
            <ChapterHead n={1} title="EXPERIENCE" sub="Where I've been building." />
            {experience.map((job, i) => (
              <Panel key={job.company} delay={i * 0.1}>
                <div className="panel-top">
                  <div>
                    <h3>{job.role}</h3>
                    <div className="meta">
                      {job.company} · {job.place}
                    </div>
                  </div>
                  <span className={`tag ${job.current ? 'live' : ''}`}>{job.period}</span>
                </div>
                <ul className="bullets">
                  {job.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <div className="chips">
                  {job.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </Panel>
            ))}
          </div>
        </section>

        {/* 2 — Projects */}
        <section id="projects" data-chapter="2" className="chapter">
          <div className="col">
            <ChapterHead n={2} title="PROJECTS" sub="Three systems I'm proud of." />
            {projects.map((p, i) => (
              <Panel key={p.title} delay={i * 0.1} className="project">
                <div className="panel-top">
                  <div>
                    <span className="index">P{i + 1}</span>
                    <h3 className="project-name">{p.title}</h3>
                    <div className="meta">{p.subtitle}</div>
                  </div>
                  <span className="tag">{p.badge}</span>
                </div>
                <p className="desc">{p.description}</p>
                <ul className="bullets">
                  {p.highlights.slice(0, 3).map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <div className="chips">
                  {p.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <a className="arrow-link" href={p.url} target="_blank" rel="noreferrer">
                  View on GitHub →
                </a>
              </Panel>
            ))}
            <Rise className="more">
              More:
              {moreProjects.map((m) => (
                <a key={m.name} href={m.url} target="_blank" rel="noreferrer">
                  {m.name}
                </a>
              ))}
            </Rise>
          </div>
        </section>

        {/* 3 — Skills */}
        <section id="skills" data-chapter="3" className="chapter">
          <div className="col">
            <ChapterHead n={3} title="SKILLS" sub="The tools I reach for." />
            <div className="grid-2">
              {skillGroups.map((g, i) => (
                <Panel key={g.title} delay={(i % 2) * 0.08} className="compact">
                  <h3 className="small-title">
                    <span>{String(i + 1).padStart(2, '0')}</span> {g.title}
                  </h3>
                  <div className="chips">
                    {g.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </Panel>
              ))}
            </div>
          </div>
        </section>

        {/* 4 — Learning */}
        <section id="learning" data-chapter="4" className="chapter">
          <div className="col">
            <ChapterHead n={4} title="WHAT I LEARNED" sub="Lessons from real work." />
            <ol className="learn-list">
              {learnings.map((l, i) => (
                <Rise as="li" key={l.title} delay={(i % 2) * 0.06}>
                  <span className="num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{l.title}</h3>
                    <p>{l.text}</p>
                  </div>
                </Rise>
              ))}
            </ol>
          </div>
        </section>

        {/* 5 — Credentials */}
        <section id="credentials" data-chapter="5" className="chapter">
          <div className="col">
            <ChapterHead n={5} title="CREDENTIALS" sub="Certifications, research and recognition." />
            <Panel className="list-panel">
              {certifications.map((c) => (
                <div key={c.name} className="row">
                  <div>
                    <div className="row-title">{c.name}</div>
                    <div className="row-sub">{c.issuer}</div>
                  </div>
                  <span className="row-note">{c.note}</span>
                </div>
              ))}
            </Panel>
            <div className="grid-2">
              {achievements.map((a, i) => (
                <Panel key={a.title} delay={(i % 2) * 0.08} className="compact">
                  <h3 className="small-title">{a.title}</h3>
                  <p className="desc">{a.text}</p>
                </Panel>
              ))}
            </div>
            <Rise className="edu">
              {education.map((e) => (
                <div key={e.year}>
                  <span>{e.year}</span> {e.degree} · {e.score}
                </div>
              ))}
            </Rise>
          </div>
        </section>

        {/* 6 — Contact */}
        <section id="contact" data-chapter="6" className="chapter contact">
          <div className="col">
            <Rise className="eyebrow">
              Chapter {TOTAL} of {TOTAL}
            </Rise>
            <Scramble as="h2" className="giant" text="LET'S TALK." />
            <Rise as="p" className="lead" delay={0.15}>
              Open to full-time SDE roles, internships and collaborations.
            </Rise>
            <Rise delay={0.25}>
              <CopyEmail />
            </Rise>
            <Rise className="links" delay={0.35}>
              <a href={`mailto:${EMAIL}`}>Write</a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <a href={GITHUB} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </Rise>
          </div>
        </section>
      </main>

      <footer>
        <span>© 2026 Kapil Goyal</span>
        <span>Built with React, canvas and a lot of pixels</span>
      </footer>
    </MotionConfig>
  );
}
