'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink } from 'lucide-react';
import './projectsScroll.css';

const projects = [
  {
    kind: 'shot',
    shot: '/projects/craftresume.jpg',
    tag: 'Live product',
    title: 'CraftResume AI',
    desc: 'AI career toolkit: import a resume, match it to a job, and generate a tailored resume and cover letter with an ATS score, template switching and PDF export.',
    stack: ['Gemini AI', 'ATS Score', 'Templates', 'PDF Export'],
    link: 'https://craftresume.dev',
    accent: '#a3e635',
  },
  {
    kind: 'shot',
    shot: '/projects/karobar.jpg',
    tag: 'SaaS, built solo',
    title: 'Karobar',
    desc: 'WhatsApp reminders, bookings and payments for gyms, clinics and construction businesses in India. Renewal reminders with a Pay Now link, appointment confirmations, receipts, and payments that go straight to the business\u2019s own Razorpay account.',
    stack: ['WhatsApp Business', 'Razorpay', 'Dashboard', 'Excel export'],
    link: 'https://karobar-xyz.vercel.app/',
    accent: '#818cf8',
  },
  {
    kind: 'shot',
    shot: '/projects/certifyagile.jpg',
    tag: 'Freelance, full stack',
    title: 'CertifyAgile',
    desc: 'Practice-exam platform for Scrum, Agile and SAFe certifications, with AI-powered answer explanations, secure Razorpay payments, learner login and a refund policy.',
    stack: ['MERN', 'Razorpay', 'AI Explanations', 'Admin Dashboard'],
    link: 'https://www.certifyagile.com/',
    accent: '#f59e0b',
  },
  {
    kind: 'tracker',
    tag: 'Side project',
    title: 'Fleet Document Expiry Tracker',
    desc: 'Fleet owners lose time and money when insurance, permits or fitness papers lapse unnoticed. This tracker keeps every vehicle document in one place and nudges the right person before it expires, including over WhatsApp.',
    stack: ['Angular', 'Flask', 'Celery', 'Redis', 'WhatsApp Business API'],
    accent: '#22d3ee',
  },
];

const docs = [
  { plate: 'DL 1C 4821', doc: 'Insurance', days: 4, tone: 'bad' },
  { plate: 'HR 26 7710', doc: 'Fitness', days: 18, tone: 'warn' },
  { plate: 'UP 14 3302', doc: 'PUC', days: 41, tone: 'ok' },
  { plate: 'DL 3S 9054', doc: 'Permit', days: 77, tone: 'ok' },
];

function TrackerVisual() {
  return (
    <div className="pj-tracker" aria-label="Illustrative dashboard">
      <div className="pj-tracker-top">
        <span>Documents expiring</span>
        <em>Illustrative UI, sample data</em>
      </div>
      {docs.map((d) => (
        <div key={d.plate} className={`pj-doc pj-doc--${d.tone}`}>
          <strong>{d.plate}</strong>
          <span>{d.doc}</span>
          <b>{d.days}d</b>
        </div>
      ))}
      <div className="pj-wa">
        <i />
        WhatsApp reminder queued
      </div>
    </div>
  );
}

export default function ProjectsScroll() {
  const stageRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = trackRef.current;
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top+=100',
          end: () => `+=${dist()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="project-section pj-root">
      <div className="section-inner">
        <div className="section-header">
          <p className="section-kicker">Selected Work</p>
          <h2 className="premium-heading">Projects</h2>
        </div>
      </div>

      <div ref={stageRef} className="pj-stage">
        <div ref={trackRef} className="pj-track">
          {projects.map((p, i) => (
            <article key={p.title} className={`pj-panel surface-panel${p.kind === 'shot' ? ' pj-panel--shot' : ''}`} style={{ '--accent': p.accent }}>
              <div className="pj-visual">
                {p.kind === 'video' && (
                  <video
                    src={p.video}
                    muted
                    loop
                    playsInline
                    autoPlay
                    preload="metadata"
                    aria-label={`${p.title} preview`}
                  />
                )}
                {p.kind === 'tracker' && <TrackerVisual />}
                {p.kind === 'shot' && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="pj-shot" src={p.shot} alt={`${p.title} website`} loading="lazy" />
                )}
                                <span className="pj-index">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="pj-body">
                <p className="pj-tag">{p.tag}</p>
                <h3>{p.title}</h3>
                <p className="pj-desc">{p.desc}</p>
                <div className="pj-stack">
                  {p.stack.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                {p.link && (
                  <Link className="pj-link" href={p.link} target="_blank" rel="noreferrer">
                    View Live <ExternalLink size={15} />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
        <div className="pj-progress" aria-hidden="true">
          <div ref={barRef} />
        </div>
      </div>
    </div>
  );
}
