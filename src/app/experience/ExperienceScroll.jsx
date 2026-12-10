'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './experienceScroll.css';

// Facts below come from the existing site, plus the Roadcast start date and the MCA
// that were not on the site before. Edit freely.
const chapters = [
  {
    year: '2026',
    range: 'Feb 2026 - Present',
    title: 'Full Stack Developer',
    company: 'Roadcast Technologies',
    place: 'GPS fleet tracking and logistics, Delhi',
    img: '/images/developer.png',
    accent: '#a3e635',
    details: [
      'Building full-stack product features with Angular on the frontend and Python services on the backend.',
      'Working with data models, APIs, dashboards and operational workflows.',
      'Responsive UI polish, integrations and production fixes across active modules.',
    ],
  },
  {
    year: '2025',
    range: 'March 2025 - July 2025',
    title: 'Freelance Full-Stack Developer',
    company: 'Certifagile - Axial Coder',
    place: 'Remote',
    img: '/projects/certifyagile.jpg',
    accent: '#f59e0b',
    details: [
      'Developed and deployed a full-stack MERN application.',
      'Built authentication, an admin dashboard and production REST APIs.',
      'Collaborated remotely on requirements, fixes and deployment.',
    ],
  },
  {
    year: '2024',
    range: 'March 2024 - August 2024',
    title: 'Freelance Frontend Developer',
    company: 'Cansell.in',
    place: 'Remote',
    img: '/projects/P2.png',
    accent: '#34d399',
    details: [
      'Developed a responsive frontend using Next.js.',
      'Implemented navigation, carousel interactions and optimized layouts.',
      'Handled interface updates, bug fixes and post-launch support.',
    ],
  },
  {
    year: '2023',
    range: 'March 2023 - June 2023',
    title: 'Full Stack Developer Intern',
    company: 'Naresh IT Hyderabad',
    place: 'Hyderabad',
    img: '/images/naresh.png',
    accent: '#22d3ee',
    details: [
      'Built an e-commerce store with the MERN stack.',
      'Integrated authentication, payments, REST APIs and MongoDB storage.',
      'Improved UI structure for product browsing and checkout flows.',
    ],
  },
];

const education = {
  label: 'Alongside work',
  title: 'MCA (online)',
  detail: 'IIIT Ranchi x IIT Patna collaborative program',
};

export default function ExperienceScroll() {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const fillRef = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const n = chapters.length;
      const st = ScrollTrigger.create({
        trigger: stageRef.current,
        start: 'top top+=100',
        end: () => `+=${window.innerHeight * 0.75 * n}`,
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const idx = Math.min(n - 1, Math.floor(self.progress * n));
          setActive((prev) => (prev === idx ? prev : idx));
          if (fillRef.current) fillRef.current.style.transform = `scaleY(${self.progress})`;
        },
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={rootRef} className="section-inner xp-root">
      <div className="section-header">
        <p className="section-kicker">Career Signal</p>
        <h2 className="premium-heading">Experience</h2>
      </div>

      <div ref={stageRef} className="xp-stage" data-active={active}>
        <aside className="xp-rail" aria-hidden="true">
          <div className="xp-rail-line">
            <div ref={fillRef} className="xp-rail-fill" />
          </div>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.year} className={i === active ? 'is-active' : ''} style={{ '--accent': c.accent }}>
                {c.year}
              </li>
            ))}
          </ol>
        </aside>

        <div className="xp-chapters">
          {chapters.map((c, i) => (
            <article
              key={c.company}
              className={`xp-chapter ${i === active ? 'is-active' : ''}`}
              style={{ '--accent': c.accent }}
              aria-hidden={undefined}
            >
              <div className="xp-big-year" aria-hidden="true">{c.year}</div>
              <div className="xp-copy">
                <p className="xp-range">{c.range}</p>
                <h3>{c.title}</h3>
                <p className="xp-company">
                  {c.company}
                  <span>{c.place}</span>
                </p>
                <ul>
                  {c.details.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="xp-shot">
                <Image src={c.img} alt={`${c.company}`} width={560} height={350} />
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="xp-edu surface-panel">
        <span>{education.label}</span>
        <strong>{education.title}</strong>
        <em>{education.detail}</em>
      </div>
    </div>
  );
}
