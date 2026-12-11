import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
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

const rise = {
  hidden: { opacity: 0, y: 34 },
  show: (d = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: d } }),
};
function Rise({ children, className, delay = 0, as = 'div' }) {
  const Tag = motion[as];
  return (
    <Tag className={className} variants={rise} custom={delay} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }}>
      {children}
    </Tag>
  );
}

/* Title that slides up letter by letter, like the reference */
function BigTitle({ text, as = 'h2', className = 'chapter-title' }) {
  const Tag = motion[as];
  return (
    <Tag className={className} aria-label={text} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.5 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035 } } }}>
      {text.split(' ').map((word, w) => (
        <span key={w} className="word" aria-hidden="true">
          {word.split('').map((ch, i) => (
            <span key={i} className="mask">
              <motion.span
                className="ch"
                variants={{ hidden: { y: '105%' }, show: { y: '0%', transition: { duration: 0.8, ease } } }}
              >
                {ch}
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}

/* Text dissolve: while the dust morphs, the leaving chapter breaks into grain
   and blur, and the arriving one sharpens in from it. Driven by scroll. */
const DISSOLVE_N = 7;
function DissolveFilters() {
  return (
    <svg className="sr-only" aria-hidden="true" focusable="false">
      {Array.from({ length: DISSOLVE_N }, (_, i) => (
        <filter key={i} id={`dz${i}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed={i + 3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      ))}
    </svg>
  );
}

function useTextDissolve(enabled) {
  useEffect(() => {
    const cols = [...document.querySelectorAll('[data-chapter] > .col')];
    const maps = cols.map((_, i) => document.querySelector(`#dz${i} feDisplacementMap`));
    const small = window.matchMedia('(max-width: 900px)').matches;
    const clear = () =>
      cols.forEach((c) => {
        c.style.filter = '';
        c.style.opacity = '';
      });
    if (!enabled) {
      clear();
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      const amount = new Array(cols.length).fill(0);
      cols.forEach((c, i) => {
        if (i === cols.length - 1) return;
        const r = c.parentElement.getBoundingClientRect();
        const f = Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
        const local = Math.min(Math.max((f - 0.6) / 0.4, 0), 1);
        // leaving text dissolves fast, arriving text forms as the dust settles
        amount[i] = Math.max(amount[i], Math.min(local * 1.6, 1));
        amount[i + 1] = Math.max(amount[i + 1], local > 0 ? Math.max(1 - local * 1.25, 0) : 0);
      });
      cols.forEach((c, i) => {
        const d = amount[i];
        if (d < 0.01) {
          c.style.filter = '';
          c.style.opacity = '';
          return;
        }
        if (maps[i] && !small) maps[i].setAttribute('scale', (d * 70).toFixed(1));
        c.style.filter = `${small ? '' : `url(#dz${i}) `}blur(${(d * 6).toFixed(2)}px)`;
        c.style.opacity = String(1 - d * 0.9);
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      clear();
    };
  }, [enabled]);
}

function Loader({ pct, done }) {
  return (
    <div className={`loader ${done ? 'done' : ''}`} aria-hidden={done}>
      <svg className="loader-art" viewBox="0 0 240 160">
        <circle cx="120" cy="62" r="36" className="c1" />
        <circle cx="120" cy="62" r="28" className="c2" />
        <polygon points="120,46 134,54 134,70 120,78 106,70 106,54" className="hex" />
        <rect x="102" y="96" width="8" height="8" className="leg" />
        <rect x="130" y="96" width="8" height="8" className="leg" />
        <ellipse cx="120" cy="112" rx="58" ry="10" className="base" />
      </svg>
      <div className="loader-horizon">
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="loader-text">
        Gathering the dust <span>{pct} %</span>
      </div>
    </div>
  );
}

function World({ onReady, onHover, motionOn }) {
  const ref = useRef(null);
  const world = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    let alive = true;
    const mobile = window.matchMedia('(max-width: 900px)').matches;
    import('./world/dust')
      .then(({ createWorld }) => createWorld(ref.current, { mobile, reduced: reduce || !motionOn, onHover }))
      .then((w) => {
        if (!alive) {
          w.destroy();
          return;
        }
        world.current = w;
        onReady(w);
      })
      .catch((err) => {
        console.error('3D world failed to start', err);
        onReady(null);
      });
    return () => {
      alive = false;
      world.current?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    world.current?.setReduced(reduce || !motionOn);
  }, [reduce, motionOn]);
  return <canvas ref={ref} className="world" aria-hidden="true" />;
}

function ChapterHead({ n, title, sub }) {
  return (
    <header className="chapter-head">
      <Rise className="eyebrow">
        Chapter {n} of {TOTAL}
      </Rise>
      <BigTitle text={title} />
      {sub && (
        <Rise as="p" className="chapter-sub" delay={0.2}>
          {sub}
        </Rise>
      )}
    </header>
  );
}

function Panel({ children, className = '', delay = 0 }) {
  return (
    <Rise className={`panel ${className}`} delay={delay}>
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
  const [worldReady, setWorldReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [motionOn, setMotionOn] = useState(true);
  const [tip, setTip] = useState(null);
  const worldRef = useRef(null);
  const reduceMotion = useReducedMotion();
  useTextDissolve(ready && motionOn && !reduceMotion);

  // Loader: counts up while the 3D world builds, finishes when it is ready.
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 2200, 1);
      const cap = worldReady ? 100 : 92;
      setPct(Math.floor(Math.min(t * 100, cap)));
      if (worldReady && t >= 1) {
        setTimeout(() => {
          worldRef.current?.start();
          setReady(true);
        }, 200);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [worldReady]);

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
      <World
        motionOn={motionOn}
        onHover={setTip}
        onReady={(w) => {
          worldRef.current = w;
          setWorldReady(true);
        }}
      />
      <div className={`shade ${active % 2 === 0 ? "on" : ""}`} aria-hidden="true" />
      <div className={`shade shade-r ${active % 2 === 0 ? "" : "on"}`} aria-hidden="true" />
      <DissolveFilters />
      <div className="grain" aria-hidden="true" />

      {tip && (
        <div className="tooltip" style={{ left: tip.x, top: tip.y }}>
          <span className="tooltip-label">{tip.label}</span>
          <span className="tooltip-sub">{tip.sub}</span>
        </div>
      )}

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

      <div className={`hints ${ready && active < 6 ? 'in' : ''} ${active % 2 === 1 ? 'left' : ''}`} aria-hidden="true">
        <span>Scroll</span>
        <span>Move: look</span>
        <span>Hover: scatter the dust</span>
      </div>

      <main>
        <section id="home" data-chapter="0" className="chapter hero">
          <div className="col">
            {!ready && <h1 className="sr-only">Kapil Goyal</h1>}
            {ready && (
              <>
                <Rise className="eyebrow">Full-stack software engineer · SDE intern @ ShopDeck</Rise>
                <BigTitle as="h1" text="KAPIL GOYAL" className="chapter-title hero-title" />
                <Rise as="p" className="lead" delay={0.15}>
                  I build fast, reliable products for real users, from microservices and data pipelines to
                  offline-first, AI-powered apps.
                </Rise>
                <Rise as="p" className="lead dim" delay={0.25}>
                  React · Node.js · TypeScript · C++ · AWS · Applied AI
                </Rise>
                <Rise className="links" delay={0.35}>
                  <a href="#projects">See the projects</a>
                  <a href={`mailto:${EMAIL}`}>Write</a>
                </Rise>
              </>
            )}
          </div>
        </section>

        <section id="experience" data-chapter="1" className="chapter flip">
          <div className="col">
            <ChapterHead n={1} title="EXPERIENCE" sub="A data platform by day, C++ and networks before that." />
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

        <section id="projects" data-chapter="2" className="chapter">
          <div className="col">
            <ChapterHead n={2} title="PROJECTS" sub="A lighthouse for elders, an eye that reads, a drop that tests." />
            {projects.map((p, i) => (
              <Panel key={p.title} delay={i * 0.1}>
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

        <section id="skills" data-chapter="3" className="chapter flip">
          <div className="col">
            <ChapterHead n={3} title="SKILLS" sub="Eight rings, turning together." />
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

        <section id="learning" data-chapter="4" className="chapter">
          <div className="col">
            <ChapterHead n={4} title="WHAT I LEARNED" sub="Eight lessons, orbiting one crystal." />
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

        <section id="credentials" data-chapter="5" className="chapter flip">
          <div className="col">
            <ChapterHead n={5} title="CREDENTIALS" sub="Eight badges, one star." />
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

        <section id="contact" data-chapter="6" className="chapter contact">
          <div className="col">
            <Rise className="eyebrow">
              Chapter {TOTAL} of {TOTAL}
            </Rise>
            <BigTitle text="LET'S TALK." className="chapter-title huge" />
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
        <span>© 2026 Kapil Goyal. All rights reserved.</span>
        <span>Built with React and three.js</span>
      </footer>
    </MotionConfig>
  );
}
