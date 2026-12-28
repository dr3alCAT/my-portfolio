import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mail, Github, MapPin, Lock,
  Sigma, Menu, X, ExternalLink, ChevronUp, ChevronLeft, ChevronRight, Sun, Moon, Monitor, Check,
  Plus, ArrowUpRight, ArrowRight, Cpu, AudioWaveform, ScanEye, Gauge, Sparkles, PanelLeft, ChevronDown, RotateCw, Share2
} from 'lucide-react';

const IMG_SRC = '/portrait.jpg';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ─── AI Assistant ─────────────────────────────────────────────────────────────
const SYS_PROMPT = `You are the AI assistant for Abodunrin Charles (Charles Toluwanimi Abodunrin), a 4th-year Electrical & Electronic Engineering undergraduate at Obafemi Awolowo University (OAU), Ile-Ife, Nigeria, and an engineering researcher.
His work sits at the intersection of applied mathematics, artificial intelligence, computer vision, signal processing, and intelligent embedded systems. He enjoys building systems from first principles, from the mathematics through to practical implementation.
His projects include: mycv (a mathematics-first computer vision library built with NumPy), Nodule (an adaptive learning platform built around Aacha, a model of the learner), the ESP32-CAM Smart Doorbell Pro (FreeRTOS, Telegram API, on-device face recognition), Discrete Template Matching via Cross-Correlation, Spectral Audio Fingerprinting, and PID & LQR Control for Magnetic Levitation.
He co-authored "State-Adaptive Autonomous Drone Systems for Energy Infrastructure Inspection" (SPE Nigeria Annual International Conference and Exhibition, 2026). His mathematical writings include "The Lobachevsky Integral Identity", "Integral Representation of the Dirichlet Eta Function", and "The Cayley-Hamilton Theorem".
Be concise, clear, and professional. Keep answers under 3 sentences unless technical details are requested.`;

const fetchWithRetry = async (url, options, retries = 3) => {
  let lastError;
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return await res.json();
      lastError = new Error(`Request failed with status ${res.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < retries - 1) {
      await new Promise(resolve => setTimeout(resolve, 500 * 2 ** attempt));
    }
  }
  throw lastError;
};

const AiChat = () => {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: "Hello. I'm Charles's AI assistant. Ask me about his research interests, publications, or engineering projects." }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); }, [msgs, loading, open]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input.trim() };

    // Build history for Gemini
    const history = [...msgs.slice(1), userMsg].map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    setMsgs(p => [...p, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const apiKey = ''; // Environment provides key automatically
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;
      const payload = {
        systemInstruction: { parts: [{ text: SYS_PROMPT }] },
        contents: history
      };

      const data = await fetchWithRetry(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to respond. Please try again.';
      setMsgs(p => [...p, { role: 'assistant', content: reply }]);
    } catch {
      setMsgs(p => [...p, { role: 'assistant', content: 'Connection error. Please try again.' }]);
    }
    setLoading(false);
  };

  return (
    <>
      <div id="ai-panel" className={`ai-panel${open ? ' open' : ''}`} aria-hidden={!open}>
        <div className="ai-head">
          <div>
            <p className="ai-head-title">AI Assistant</p>
            <p className="ai-head-sub">Ask about Charles&apos;s work</p>
          </div>
          <span className="ai-status"><span className="ai-status-dot" aria-hidden="true" />Online</span>
        </div>
        <div className="ai-body">
          {msgs.map((m, i) => (
            <div key={i} className={`ai-row ${m.role}`}>
              <div className="ai-bubble">{m.content}</div>
            </div>
          ))}
          {loading && (
            <div className="ai-typing" aria-label="Assistant is typing">
              {[0, 1, 2].map(i => <span key={i} />)}
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="ai-form">
          <input
            className="ai-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask about Charles's work..."
            aria-label="Ask the AI assistant a question"
          />
          <button className="ai-send" type="button" onClick={send} disabled={loading} aria-label="Send message">
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
      <button
        type="button"
        className={`ai-fab${open ? ' open' : ''}`}
        onClick={() => setOpen(p => !p)}
        aria-expanded={open}
        aria-controls="ai-panel"
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
      >
        {open ? <X size={14} /> : <Sparkles size={14} />}
        {open ? 'Close' : 'Ask AI'}
      </button>
    </>
  );
};

// ─── Signal Canvas ────────────────────────────────────────────────────────────
const useSignalCanvas = (ref, theme) => {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf;
    let t = 0;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    window.addEventListener('resize', resize);
    resize();

    const waves = theme === 'light'
      ? [
          { a: 40, f: 0.003, p: t, c: 'rgba(37,99,235,0.14)' },
          { a: 25, f: 0.01, p: t * 1.5, c: 'rgba(37,99,235,0.08)' },
          { a: 60, f: 0.002, p: -t * 0.5, c: 'rgba(15,23,42,0.055)' }
        ]
      : [
          { a: 40, f: 0.003, p: t, c: 'rgba(106,165,255,0.11)' },
          { a: 25, f: 0.01, p: t * 1.5, c: 'rgba(106,165,255,0.065)' },
          { a: 60, f: 0.002, p: -t * 0.5, c: 'rgba(255,255,255,0.035)' }
        ];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cy = canvas.height / 2;
      const w = canvas.width;
      waves.forEach(({ a, f, p, c }) => {
        ctx.beginPath();
        ctx.strokeStyle = c;
        ctx.lineWidth = 1.2;
        for (let x = 0; x < w; x++) {
          ctx.lineTo(x, cy + Math.sin(x * f + p) * a + Math.sin(x * f * 2.5 + p) * (a * 0.3));
        }
        ctx.stroke();
      });
    };

    if (prefersReducedMotion()) {
      render();
      return () => window.removeEventListener('resize', resize);
    }

    const draw = () => {
      t += 0.008;
      render();
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [ref, theme]);
};

// ─── Navigation ───────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'writing', label: 'Publications' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: <Sun size={14} /> },
  { value: 'dark', label: 'Dark', icon: <Moon size={14} /> },
  { value: 'system', label: 'System', icon: <Monitor size={14} /> },
];

const BrandName = () => (
  <>
    <span className="brand-name">Abodunrin Charles</span><span className="brand-dot" aria-hidden="true">.</span>
  </>
);

const Nav = ({ active, setActive, themeMode, setThemeMode, resolvedTheme }) => {
  const [mob, setMob] = useState(false);
  const [pop, setPop] = useState(false);
  const popRef = useRef(null);

  useEffect(() => {
    if (!pop) return;
    const onDown = e => { if (popRef.current && !popRef.current.contains(e.target)) setPop(false); };
    const onKey = e => { if (e.key === 'Escape') setPop(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [pop]);

  useEffect(() => {
    if (!mob) return;
    const onKey = e => { if (e.key === 'Escape') setMob(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mob]);

  const go = id => { setActive(id); setMob(false); setPop(false); };

  return (
    <>
      <header className="site-header">
        <div className="header-bar">
          <button type="button" className="brand" onClick={() => go('home')} aria-label="Abodunrin Charles home">
            <BrandName />
          </button>

          <nav className="desk-nav" aria-label="Primary">
            {NAV_ITEMS.map(n => (
              <button
                key={n.id}
                type="button"
                className={`nav-link${active === n.id ? ' active' : ''}`}
                onClick={() => go(n.id)}
                aria-current={active === n.id ? 'page' : undefined}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <div ref={popRef} style={{ position: 'relative' }}>
              <button
                type="button"
                className={`theme-btn${pop ? ' open' : ''}`}
                onClick={() => setPop(p => !p)}
                aria-label="Appearance settings"
                aria-haspopup="true"
                aria-expanded={pop}
                aria-controls="theme-popover"
                title="Appearance"
              >
                {resolvedTheme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
              <div id="theme-popover" className={`theme-popover${pop ? ' open' : ''}`} role="group" aria-label="Theme">
                <p className="theme-pop-label">Appearance</p>
                {THEME_OPTIONS.map(({ value, label, icon }) => (
                  <button
                    key={value}
                    type="button"
                    className={`theme-option${themeMode === value ? ' active' : ''}`}
                    onClick={() => { setThemeMode(value); setPop(false); }}
                    aria-pressed={themeMode === value}
                  >
                    {icon}
                    {label}
                    {themeMode === value && <Check size={14} className="theme-check" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMob(p => !p)}
              aria-label={mob ? 'Close menu' : 'Open menu'}
              aria-expanded={mob}
              aria-controls="mobile-menu"
            >
              {mob ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu${mob ? ' open' : ''}`} aria-hidden={!mob}>
        <nav className="mobile-nav-list" aria-label="Mobile">
          {NAV_ITEMS.map((n, i) => (
            <button
              key={n.id}
              type="button"
              className={`mobile-nav-link${active === n.id ? ' active' : ''}`}
              onClick={() => go(n.id)}
              style={{ transitionDelay: mob ? `${70 + i * 45}ms` : '0ms' }}
              aria-current={active === n.id ? 'page' : undefined}
              tabIndex={mob ? 0 : -1}
            >
              <span className="mobile-nav-index">{String(i).padStart(2, '0')}</span>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="mobile-menu-foot">
          <div className="mobile-theme" role="group" aria-label="Theme">
            {THEME_OPTIONS.map(({ value, label, icon }) => (
              <button
                key={value}
                type="button"
                className={`mobile-theme-btn${themeMode === value ? ' active' : ''}`}
                onClick={() => setThemeMode(value)}
                aria-pressed={themeMode === value}
                tabIndex={mob ? 0 : -1}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>
          <p className="mobile-menu-note">Abodunrin Charles · OAU, Ile-Ife</p>
        </div>
      </div>
    </>
  );
};

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ title, subtitle, index }) => (
  <header className="section-header">
    {index && <span className="section-watermark" aria-hidden="true">{index}</span>}
    <h2 className="section-title">{title}</h2>
    {subtitle && <p className="section-sub">{subtitle}</p>}
  </header>
);

// ─── Small UI ─────────────────────────────────────────────────────────────────
const TechTag = ({ label }) => <span className="tech-tag">{label}</span>;

// ─── Skills data & icons ──────────────────────────────────────────────────────
const SKILL_SETS = [
  { slug: 'languages', category: 'Languages & Environments', skills: ['C', 'C++', 'Python', 'JavaScript', 'MATLAB', 'LabVIEW', 'LaTeX'] },
  { slug: 'embedded-platforms', category: 'Embedded Platforms', skills: ['ESP32', 'Arduino', 'FreeRTOS', 'Embedded Linux'] },
  { slug: 'software-ai-product', category: 'Software, AI & Product', skills: ['React', 'TypeScript', 'Supabase', 'Three.js', 'Git', 'PostgreSQL', 'OpenCV', 'NumPy', 'PyAV'] },
  { slug: 'core-domains', category: 'Core Domains', skills: ['Embedded Systems', 'Signal Processing', 'Control Theory', 'Computer Vision', 'Mathematical Analysis'] },
];

const SKILL_ICONS = {
  'C': { type: 'img', src: '/tech/c.svg' },
  'C++': { type: 'img', src: '/tech/cplusplus.svg' },
  'Python': { type: 'img', src: '/tech/python.svg' },
  'JavaScript': { type: 'img', src: '/tech/javascript.svg' },
  'MATLAB': { type: 'img', src: '/tech/matlab.svg' },
  'LabVIEW': { type: 'img', src: '/tech/labview.svg' },
  'LaTeX': { type: 'img', src: '/tech/latex.svg' },
  'ESP32': { type: 'img', src: '/tech/espressif.svg' },
  'Arduino': { type: 'img', src: '/tech/arduino.svg' },
  'FreeRTOS': { type: 'node', node: <Cpu size={29} strokeWidth={1.5} style={{ color: '#f97316' }} aria-hidden="true" /> },
  'Embedded Linux': { type: 'img', src: '/tech/linux.svg' },
  'React': { type: 'img', src: '/tech/react.svg' },
  'TypeScript': { type: 'img', src: '/tech/typescript.svg' },
  'Supabase': { type: 'img', src: '/tech/supabase.svg' },
  'Three.js': { type: 'img', src: '/tech/threedotjs.svg' },
  'Git': { type: 'img', src: '/tech/git.svg' },
  'PostgreSQL': { type: 'img', src: '/tech/postgresql.svg' },
  'OpenCV': { type: 'img', src: '/tech/opencv.svg' },
  'NumPy': { type: 'img', src: '/tech/numpy.svg' },
  'PyAV': { type: 'img', src: '/tech/ffmpeg.svg' },
  'Embedded Systems': { type: 'node', node: <Cpu size={29} strokeWidth={1.5} style={{ color: '#f97316' }} aria-hidden="true" /> },
  'Signal Processing': { type: 'node', node: <AudioWaveform size={29} strokeWidth={1.5} style={{ color: '#22d3ee' }} aria-hidden="true" /> },
  'Control Theory': { type: 'node', node: <Gauge size={29} strokeWidth={1.5} style={{ color: '#a78bfa' }} aria-hidden="true" /> },
  'Computer Vision': { type: 'node', node: <ScanEye size={29} strokeWidth={1.5} style={{ color: '#34d399' }} aria-hidden="true" /> },
  'Mathematical Analysis': { type: 'node', node: <Sigma size={29} strokeWidth={1.5} style={{ color: '#f472b6' }} aria-hidden="true" /> },
};

const SkillTile = ({ name, category }) => {
  const icon = SKILL_ICONS[name];
  const tip = `${name} · ${category}`;
  let content = null;
  if (icon?.type === 'img') {
    content = <img src={icon.src} alt="" loading="lazy" />;
  } else if (icon?.type === 'node') {
    content = icon.node;
  }
  return (
    <div className="skill-tile" data-tip={tip}>
      <span className="skill-icon" aria-hidden="true">{content}</span>
      <span className="skill-name">{name}</span>
    </div>
  );
};

// ─── Data ─────────────────────────────────────────────────────────────────────
const PROJECT_GROUPS = [
  {
    id: 'research',
    slug: 'research-and-vision',
    title: 'Research & Vision',
    caption: 'Adaptive intelligence and first-principles computer vision',
    projects: [
      {
        slug: 'nodule',
        kind: 'AI · Adaptive Learning',
        title: 'Nodule: Adaptive Learning Platform',
        tech: ['React', 'TypeScript', 'Supabase', 'Three.js', 'AI Systems'],
        description: 'An adaptive learning platform built around Aacha, an evolving model of the learner. It connects learning material, diagnostic practice, confidence signals and concept relationships to help determine what a learner should work on next.',
        methodology: ['Designed around a learner model rather than a generic chatbot or one-shot quiz generator.', 'Connects adaptive lessons, a living knowledge map, guided practice and reinforcement.', 'Built with a React and TypeScript application stack backed by Supabase.'],
        link: 'https://github.com/dr3alCAT/Nodule',
      },
      {
        slug: 'mycv',
        kind: 'Computer Vision',
        title: 'mycv: Computer Vision from First Principles',
        tech: ['Python', 'NumPy', 'Computer Vision', 'Kalman Tracking', 'Shape CNN'],
        description: 'A from-scratch computer-vision and image-processing library. Its core algorithms are implemented with NumPy, making the mathematical operations visible instead of delegating the vision pipeline to OpenCV or another compiled backend.',
        methodology: ['Implements filtering, morphology, geometric transforms, feature extraction and template matching.', 'Includes Gaussian pyramids, non-maximum suppression, motion detection and Kalman-based tracking.', 'Includes a small NumPy neural-network toolkit and a shape CNN alongside heuristic shape analysis.'],
        link: 'https://github.com/dr3alCAT/mycv2',
      },
      {
        slug: 'template-matching',
        kind: 'Image Processing',
        title: 'Discrete Template Matching via Cross-Correlation',
        tech: ['MATLAB', 'Linear Algebra', 'Image Processing'],
        description: 'Designed a manual optical character recognition pipeline without high-level CV libraries, demonstrating a fundamental understanding of 2D convolution and matched filters in noisy environments.',
        methodology: ['Implemented Normalized Cross-Correlation (NCC) from first principles to handle varying lighting conditions.', 'Optimized the sliding window by converting spatial convolution to frequency-domain multiplication (FFT) for O(N log N) complexity.', 'Conducted sensitivity analysis against Gaussian noise up to −10 dB SNR.'],
      },
    ],
  },
  {
    id: 'embedded',
    slug: 'embedded-systems',
    title: 'Embedded Systems',
    caption: 'Connected hardware that holds up in the real world',
    projects: [
      {
        slug: 'doorbell',
        kind: 'Embedded · IoT',
        title: 'ESP32-CAM Smart Doorbell Pro',
        tech: ['ESP32-CAM', 'C++', 'Telegram API', 'FreeRTOS'],
        description: 'Full-stack embedded system with Telegram bot integration, on-device face recognition, OLED status display, and relay-controlled door actuation, designed for reliability in real-world WiFi environments.',
        methodology: ['Implemented frame validation and JPEG decompression error recovery for stable camera pipeline operation.', 'Engineered fast WiFi reconnection using RTC-cached BSSID/channel and static IP for sub-second recovery.', 'Designed ForceReply keyboard flows, anti-spam cooldowns, and inline Telegram keyboards for polished UX.'],
        link: 'https://github.com/dr3alCAT/-ESP32-CAM-Smart-Doorbell-Pro',
      },
    ],
  },
  {
    id: 'control',
    slug: 'control-and-signal',
    title: 'Control & Signal',
    caption: 'Models, transforms and controllers for physical systems',
    projects: [
      {
        slug: 'audio',
        kind: 'Signal Processing',
        title: 'Spectral Audio Fingerprinting',
        tech: ['LabVIEW', 'Signal Processing', 'Hashing'],
        description: 'An acoustic analysis system capable of identifying audio segments from a database. Focus was on robustness against distortion and time-shifting.',
        methodology: ['Designed a custom Short-Time Fourier Transform (STFT) pipeline to generate spectrograms.', 'Implemented a constellation map algorithm to extract robust spectral peaks (anchors).', 'Created a time-invariant hashing scheme pairing anchor points with target zones for O(1) database retrieval.'],
      },
      {
        slug: 'maglev',
        kind: 'Control Systems',
        title: 'PID & LQR Control for Magnetic Levitation',
        tech: ['Python', 'Control Theory', 'Embedded C'],
        description: 'Simulation and firmware implementation for an unstable magnetic levitation system. Compared classical control methods against modern state-space approaches.',
        methodology: ['Derived non-linear equations of motion and linearized them around the equilibrium point.', 'Designed a PID controller using Root Locus analysis for transient response requirements.', 'Implemented a Linear Quadratic Regulator (LQR) to optimise control effort vs. error state.'],
      },
    ],
  },
];

const WRITING = [
  {
    title: 'The Lobachevsky Integral Identity', date: 'JUN 2025', category: 'mathematical-analysis',
    excerpt: 'A profound result in mathematical analysis providing a remarkable transformation formula for integrals involving the sinc function, one of the most elegant integral transformations in classical analysis.',
    equation: '∫₀^∞ f(x) (sin x / x) dx = ∫₀^{π/2} f(x) dx',
    proof: 'The proof proceeds by expressing sin(x)/x via its integral representation, interchanging the order of integration (justified by Fubini\'s theorem), and exploiting the periodicity of the integrand. The sum of f evaluated over shifted half-period intervals collapses cleanly to the right-hand side.',
    keyResult: 'Any weighted-sinc integral over the positive half-line reduces to an ordinary integral over [0, π/2], dramatically simplifying a broad class of otherwise intractable integrals, provided f satisfies mild regularity conditions.',
  },
  {
    title: 'Integral Representation of the Dirichlet Eta Function', date: 'MAY 2025', category: 'mathematical-analysis',
    excerpt: 'A rigorous proof of the integral representation of the Dirichlet eta function using complex analysis and the residue theorem, establishing analytic continuation to the entire complex plane.',
    equation: 'η(s) = (1 / Γ(s)) ∫₀^∞ x^{s−1} / (eˣ + 1) dx',
    proof: 'The derivation expresses 1/(eˣ+1) as a convergent geometric series, integrates term by term to recover the eta series, then deforms the contour to the Hankel contour for analytic continuation. Pole contributions are computed via the residue theorem.',
    keyResult: 'Valid for Re(s) > 0 and, after continuation, for all s ∈ ℂ \\\\ {1}. Provides the direct bridge η(s) = (1 − 2^{1−s}) ζ(s) linking the Riemann zeta function with the Gamma function.',
  },
  {
    title: 'The Cayley-Hamilton Theorem: A Fundamental Result', date: 'APR 2025', category: 'linear-algebra',
    excerpt: 'Explores this cornerstone of linear algebra: every square matrix satisfies its own characteristic equation. Includes proof, applications, and implications for matrix computations.',
    equation: 'p(λ) = det(A − λI) = 0  ⟹  p(A) = 0',
    proof: 'The proof constructs adj(λI − A) as a polynomial in λ with matrix coefficients, multiplies both sides by (λI − A), and equates powers of λ. Substituting A for λ and using the annihilation property of the determinant completes the argument.',
    keyResult: 'Every n×n matrix A satisfies p(A) = 0. This means Aⁿ and all higher powers are linear combinations of I, A, …, A^{n−1}, enabling closed-form computation of matrix functions, exponentials, and inverses.',
  },
  {
    title: 'State-Adaptive Autonomous Drone Systems for Energy Infrastructure Inspection',
    date: 'AUG 2026', category: 'engineering-research',
    excerpt: 'A co-authored conference paper proposing a conceptual framework for autonomous UAVs that adapt to changing inspection conditions across energy infrastructure operations.',
    authors: 'G. I. Akanbi, O. M. Kolade, S. Akande, V. A. Adeleke, and C. T. Abodunrin',
    publication: 'SPE-235102-MS · SPE Nigeria Annual International Conference and Exhibition · Lagos, Nigeria',
    publicationSummary: 'The paper considers sensing, perception, decision-making, control and communication as coordinated layers that can respond to changing mission conditions, with applications to pipeline and energy-infrastructure inspection.',
    url: 'https://www.researchgate.net/publication/412060332_State-Adaptive_Autonomous_Drone_Systems_for_Energy_Infrastructure_Inspection',
    doiUrl: 'https://doi.org/10.2118/235102-MS',
  },
];

// ─── Workspace routes ─────────────────────────────────────────────────────────
const ABOUT_TABS = [
  { id: 'background', label: 'Background', path: 'background' },
  { id: 'education', label: 'Education', path: 'education' },
  { id: 'research-interests', label: 'Research Interests', path: 'research-interests' },
];

const PROJECT_TABS = PROJECT_GROUPS.map(g => ({
  id: g.id, label: g.title, path: g.slug, count: g.projects.length,
}));

const PUBLICATION_TABS = [
  { id: 'mathematical-analysis', label: 'Mathematical Analysis & Integrals', path: 'mathematical-analysis' },
  { id: 'linear-algebra', label: 'Linear Algebra', path: 'linear-algebra' },
  { id: 'engineering-research', label: 'Engineering Research', path: 'engineering-research' },
].map(t => ({ ...t, count: WRITING.filter(n => n.category === t.id).length }));

const SKILL_TABS = SKILL_SETS.map(s => ({
  id: s.slug, label: s.category, path: s.slug, count: s.skills.length,
}));

const CONTACT_TABS = [
  { id: 'direct-contact', label: 'Direct Contact', path: 'direct-contact' },
  { id: 'professional-profiles', label: 'Professional Profiles', path: 'professional-profiles' },
];

const SECTION_TABS = {
  about: { base: 'portfolio.dev/about', defaultTab: 'background', label: 'About sections', tabs: ABOUT_TABS },
  projects: { base: 'portfolio.dev/projects', defaultTab: PROJECT_TABS[0].id, label: 'Project categories', tabs: PROJECT_TABS },
  writing: { base: 'portfolio.dev/publications', defaultTab: PUBLICATION_TABS[0].id, label: 'Publication categories', tabs: PUBLICATION_TABS },
  skills: { base: 'portfolio.dev/skills', defaultTab: SKILL_TABS[0].id, label: 'Skill categories', tabs: SKILL_TABS },
  contact: { base: 'portfolio.dev/contact', defaultTab: CONTACT_TABS[0].id, label: 'Contact sections', tabs: CONTACT_TABS },
};

const addressFor = route => {
  if (route.section === 'home') return 'portfolio.dev/';
  const def = SECTION_TABS[route.section];
  const tab = def.tabs.find(t => t.id === route.tab) || def.tabs[0];
  return `${def.base}/${tab.path}`;
};

// ─── Browser workspace shell ──────────────────────────────────────────────────
const FolderTabs = ({ label, section, tabs, activeId, onChange }) => {
  const refs = useRef([]);

  const onKeyDown = (e, i) => {
    let next = null;
    if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next === null) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className="folder-tabs" role="tablist" aria-label={label}>
      {tabs.map((t, i) => {
        const active = t.id === activeId;
        return (
          <button
            key={t.id}
            ref={el => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${section}-${t.id}`}
            aria-selected={active}
            aria-controls={active ? `panel-${section}-${t.id}` : undefined}
            tabIndex={active ? 0 : -1}
            className={`folder-tab${active ? ' is-active' : ''}`}
            onClick={() => onChange(t.id)}
            onKeyDown={e => onKeyDown(e, i)}
          >
            <span className="folder-tab-label">{t.label}</span>
            {typeof t.count === 'number' && <span className="folder-tab-count">{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
};

const BrowserWindow = ({
  path, canBack, canForward, onBack, onForward, onReload, onShare,
  onClose, onMinimize, onMaximize, onReopen, onNavigate,
  currentSection, minimized, closed, maximized, shareFeedback, tabs, children
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = event => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    const onKeyDown = event => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const selectSection = id => {
    onNavigate(id);
    setMenuOpen(false);
    setSidebarOpen(false);
  };

  if (closed) {
    return (
      <section className="bw-closed" aria-label="Portfolio window closed">
        <div className="bw-closed-card">
          <span className="bw-closed-icon"><Monitor size={19} /></span>
          <p className="bw-closed-title">Window closed</p>
          <p className="bw-closed-copy">Your portfolio is still here when you need it.</p>
          <button type="button" className="bw-restore-btn" onClick={onReopen}>Reopen portfolio</button>
        </div>
      </section>
    );
  }

  return (
    <div className={`bw${maximized ? ' is-maximized' : ''}`}>
      <div className="bw-bar">
        <div className="bw-controls">
          <div className="bw-dots" role="group" aria-label="Window controls">
            <button type="button" className="bw-dot bw-dot-close" onClick={onClose} aria-label="Close portfolio window" title="Close" />
            <button type="button" className="bw-dot bw-dot-min" onClick={onMinimize} aria-label="Minimize portfolio window" title="Minimize" />
            <button type="button" className="bw-dot bw-dot-max" onClick={onMaximize} aria-label={maximized ? 'Restore window size' : 'Maximize portfolio window'} aria-pressed={maximized} title={maximized ? 'Restore' : 'Maximize'} />
          </div>
          <div className="bw-chrome-actions">
            <button type="button" className={`bw-toolbtn${sidebarOpen ? ' is-active' : ''}`} onClick={() => setSidebarOpen(open => !open)} aria-label={sidebarOpen ? 'Hide navigation sidebar' : 'Show navigation sidebar'} aria-expanded={sidebarOpen} aria-controls="bw-sidebar" title="Toggle sidebar">
              <PanelLeft size={16} />
            </button>
            <div className="bw-menu-anchor" ref={menuRef}>
              <button type="button" className={`bw-toolbtn${menuOpen ? ' is-active' : ''}`} onClick={() => setMenuOpen(open => !open)} aria-label="Open section menu" aria-haspopup="menu" aria-expanded={menuOpen} aria-controls="bw-section-menu" title="Browse sections">
                <ChevronDown size={15} />
              </button>
              {menuOpen && (
                <div className="bw-menu" id="bw-section-menu" role="menu" aria-label="Portfolio sections">
                  <p className="bw-menu-label">Go to section</p>
                  {NAV_ITEMS.map((item,index) => (
                    <button key={item.id} type="button" role="menuitem" className={`bw-menu-item${currentSection===item.id?' is-current':''}`} onClick={() => selectSection(item.id)}>
                      <span className="bw-menu-index">{String(index).padStart(2,'0')}</span>
                      <span>{item.label}</span>
                      {currentSection===item.id && <Check size={13} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="bw-nav" role="group" aria-label="Page history">
            <button type="button" className="bw-navbtn" onClick={onBack} disabled={!canBack} aria-label="Back" title="Back"><ChevronLeft size={17} /></button>
            <button type="button" className="bw-navbtn" onClick={onForward} disabled={!canForward} aria-label="Forward" title="Forward"><ChevronRight size={17} /></button>
          </div>
        </div>

        <div className="bw-address" aria-live="polite" aria-label="Current website address" title={path}>
          <Lock size={11} aria-hidden="true" />
          <span className="bw-address-text">{path}</span>
          <button type="button" className="bw-reload" onClick={onReload} aria-label="Reload current page" title="Reload"><RotateCw size={14} /></button>
        </div>

        <div className="bw-bar-end">
          <button type="button" className={`bw-share-btn${shareFeedback?' has-feedback':''}`} onClick={onShare} aria-label={shareFeedback||'Share this page'} title={shareFeedback||'Share'}>
            {shareFeedback ? <Check size={16} /> : <Share2 size={16} />}
            <span className="bw-share-feedback">{shareFeedback}</span>
          </button>
        </div>
      </div>

      {minimized ? (
        <div className="bw-minimized" role="status">
          <span>Portfolio window minimized</span>
          <button type="button" className="bw-restore-btn" onClick={onReopen}>Restore window</button>
        </div>
      ) : (
        <div className="bw-body">
          {sidebarOpen && (
            <aside className="bw-sidebar" id="bw-sidebar" aria-label="Portfolio navigation">
              <p className="bw-sidebar-label">Favourites</p>
              <nav className="bw-sidebar-nav">
                {NAV_ITEMS.map((item,index) => (
                  <button key={item.id} type="button" className={`bw-sidebar-link${currentSection===item.id?' is-current':''}`} onClick={() => selectSection(item.id)} aria-current={currentSection===item.id?'page':undefined}>
                    <span className="bw-menu-index">{String(index).padStart(2,'0')}</span>{item.label}
                  </button>
                ))}
              </nav>
            </aside>
          )}
          <div className="bw-main">
            {tabs && <div className="bw-tabs-row">{tabs}</div>}
            <div className="bw-viewport">{children}</div>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Publication Modal ────────────────────────────────────────────────────────
const PubModal = ({ note, onClose }) => {
  const closeRef = useRef(null);

  useEffect(() => {
    const app = document.querySelector('.app');
    const prevOverflow = app ? app.style.overflowY : '';
    if (app) app.style.overflowY = 'hidden';
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      if (app) app.style.overflowY = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pub-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close publication details">
          <X size={17} />
        </button>

        <p className="modal-meta">{note.date} · {note.authors ? 'Conference Paper' : 'Publication'}</p>
        <h2 className="modal-title" id="pub-modal-title">{note.title}</h2>

        {note.equation && (
          <div className="modal-equation">
            <code>{note.equation}</code>
          </div>
        )}

        <p className="modal-text">{note.excerpt}</p>

        {note.authors && (
          <div className="modal-section">
            <span className="modal-section-title">Co-authors</span>
            <p className="modal-authors">{note.authors}</p>
            <p className="modal-publication">{note.publication}</p>
            {note.publicationSummary && <p className="modal-summary">{note.publicationSummary}</p>}
            <div className="modal-links">
              {note.url && (
                <a href={note.url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="modal-link">
                  ResearchGate <ExternalLink size={12} />
                </a>
              )}
              {note.doiUrl && (
                <a href={note.doiUrl} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} className="modal-link">
                  DOI <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        )}

        {note.proof && (
          <div className="modal-section">
            <span className="modal-section-title">Proof Summary</span>
            <p className="modal-text" style={{ marginBottom: 0 }}>{note.proof}</p>
          </div>
        )}

        {note.keyResult && (
          <div className="modal-result">
            <span className="modal-section-title">Key Result</span>
            <p>{note.keyResult}</p>
          </div>
        )}
      </div>
    </div>
  );
};

const PublicationRow = ({ note, onOpen }) => {
  const onKeyDown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(note);
    }
  };
  return (
    <article
      className="pub-entry"
      role="button"
      tabIndex={0}
      aria-label={`Read ${note.title}`}
      onClick={() => onOpen(note)}
      onKeyDown={onKeyDown}
    >
      <div className="pub-meta">
        <span className="pub-date">{note.date}</span>
        <span className="pub-kind">{note.authors ? 'Conference paper' : 'Proof note'}</span>
      </div>
      <div className="pub-body">
        <h3 className="pub-title">{note.title}</h3>
        <p className="pub-excerpt">{note.excerpt}</p>
        {note.equation && (
          <div className="pub-equation">
            <code>{note.equation}</code>
          </div>
        )}
      </div>
      <span className="pub-go" aria-hidden="true"><ArrowUpRight size={16} /></span>
    </article>
  );
};

// ─── About panels ─────────────────────────────────────────────────────────────
const AboutEducation = () => (
  <div className="tab-panel edu-panel" role="tabpanel" id="panel-about-education" aria-labelledby="tab-about-education" tabIndex={0}>
    <div className="edu-hero">
      <p className="micro-label">Degree</p>
      <h3 className="edu-degree">B.Eng. Electrical &amp; Electronic Engineering</h3>
      <p className="edu-school">Obafemi Awolowo University (OAU), Ile-Ife, Nigeria</p>
      <p className="edu-level">4th Year Undergraduate</p>
    </div>
    <dl className="edu-facts">
      <div className="edu-fact">
        <dt>Institution</dt>
        <dd>Obafemi Awolowo University</dd>
      </div>
      <div className="edu-fact">
        <dt>Location</dt>
        <dd>Ile-Ife, Osun State, Nigeria</dd>
      </div>
      <div className="edu-fact">
        <dt>Programme</dt>
        <dd>B.Eng. Electrical &amp; Electronic Engineering</dd>
      </div>
      <div className="edu-fact">
        <dt>Level</dt>
        <dd>4th Year Undergraduate</dd>
      </div>
    </dl>
    <div className="edu-focus">
      <p className="micro-label">Academic focus</p>
      <p className="edu-focus-text">Applied mathematics, artificial intelligence, computer vision, signal processing, and intelligent embedded systems.</p>
    </div>
  </div>
);

const INTEREST_GROUPS = [
  {
    label: 'Intelligence & Vision',
    items: [
      { name: 'Computer Vision', note: 'First-principles image processing and template matching in mycv.' },
      { name: 'Deep Learning', note: 'Neural-network toolkit and shape CNN within mycv.' },
      { name: 'Machine Learning', note: 'Adaptive learner modelling in Nodule.' },
    ],
  },
  {
    label: 'Signals & Embedded Systems',
    items: [
      { name: 'Signal Processing', note: 'Spectral audio fingerprinting and Short-Time Fourier analysis.' },
      { name: 'Intelligent Embedded Systems', note: 'ESP32-CAM Smart Doorbell Pro and connected hardware.' },
    ],
  },
  {
    label: 'Mathematical Foundations',
    items: [
      { name: 'Mathematical Modelling', note: 'Proof notes on integral identities, the Dirichlet eta function, and the Cayley-Hamilton theorem.' },
      { name: 'Algorithm Design', note: 'Deriving algorithms, then testing them from theory to implementation.' },
    ],
  },
];

const AboutInterests = () => (
  <div className="tab-panel" role="tabpanel" id="panel-about-research-interests" aria-labelledby="tab-about-research-interests" tabIndex={0}>
    <div className="interest-groups">
      {INTEREST_GROUPS.map((group, gi) => {
        const offset = INTEREST_GROUPS.slice(0, gi).reduce((sum, g) => sum + g.items.length, 0);
        return (
          <div className="interest-group" key={group.label}>
            <p className="interest-group-label">{group.label}</p>
            <ul className="interest-list">
              {group.items.map((item, ii) => (
                <li className="interest-item" key={item.name}>
                  <span className="interest-num">{String(offset + ii + 1).padStart(2, '0')}</span>
                  <span className="interest-body">
                    <span className="interest-name">{item.name}</span>
                    <span className="interest-note">{item.note}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  </div>
);

// ─── Projects page ────────────────────────────────────────────────────────────
const ProjectsPage = ({ activeTab, focusSlug, onFocusConsumed }) => {
  const [openIds, setOpenIds] = useState(() => new Set(focusSlug ? [focusSlug] : []));
  const groupIndex = Math.max(0, PROJECT_GROUPS.findIndex(g => g.id === activeTab));
  const group = PROJECT_GROUPS[groupIndex];

  const toggle = slug => {
    setOpenIds(prev => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug); else next.add(slug);
      return next;
    });
  };

  useEffect(() => {
    if (!focusSlug) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(`project-${focusSlug}`);
      if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      onFocusConsumed();
    }, 420);
    return () => clearTimeout(timer);
  }, [focusSlug, onFocusConsumed]);

  if (!group) return null;

  return (
    <div
      key={group.id}
      className="folder-panel tab-panel"
      role="tabpanel"
      id={`panel-projects-${group.id}`}
      aria-labelledby={`tab-projects-${group.id}`}
      tabIndex={0}
    >
      <div className="folder-head">
        <div className="folder-head-main">
          <p className="micro-label">Projects · Engineering &amp; Research Archive</p>
          <h2 className="folder-heading">{group.title}</h2>
          <p className="folder-caption">{group.caption}</p>
        </div>
        <span className="folder-count">{String(groupIndex + 1).padStart(2, '0')} / {String(PROJECT_GROUPS.length).padStart(2, '0')}</span>
      </div>
      {group.projects.map((p, pi) => {
        const open = openIds.has(p.slug);
        return (
          <article
            key={p.slug}
            id={`project-${p.slug}`}
            className={`project-entry${open ? ' is-open' : ''}${focusSlug === p.slug ? ' is-focus' : ''}`}
          >
            <div className="project-head">
              <button
                type="button"
                className="project-toggle"
                aria-expanded={open}
                aria-controls={`detail-${p.slug}`}
                onClick={() => toggle(p.slug)}
              >
                <span className="project-num">{String(pi + 1).padStart(2, '0')}</span>
                <span className="project-title-wrap">
                  <span className="project-kind">{p.kind}</span>
                  <span className="project-title">{p.title}</span>
                </span>
              </button>
              <div className="project-actions">
                {p.link ? (
                  <a
                    className="project-link"
                    href={p.link}
                    target="_blank"
                    rel="noreferrer"
                    onClick={e => e.stopPropagation()}
                  >
                    <Github size={13} /> GitHub <ArrowUpRight size={12} />
                  </a>
                ) : (
                  <span className="project-link soon"><Github size={13} /> Soon</span>
                )}
                <button
                  type="button"
                  className="project-chevron"
                  aria-label={open ? `Hide methodology for ${p.title}` : `Show methodology for ${p.title}`}
                  aria-expanded={open}
                  aria-controls={`detail-${p.slug}`}
                  onClick={() => toggle(p.slug)}
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="project-lower">
              <p className="project-desc">{p.description}</p>
              <div className="tech-row">
                {p.tech.map(t => <TechTag key={t} label={t} />)}
              </div>
              <div
                id={`detail-${p.slug}`}
                className={`project-detail${open ? ' open' : ''}`}
                aria-hidden={!open}
              >
                <div className="project-detail-clip">
                  <div className="project-detail-inner">
                    <span className="detail-label">Methodology &amp; Insight</span>
                    <ul className="method-list">
                      {p.methodology.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = ({ setActive, scrollToTop }) => (
  <footer className="site-footer">
    <div className="footer-inner">
      <div>
        <div className="footer-brand"><BrandName /></div>
        <p className="footer-meta">OAU Ile-Ife · Nigeria</p>
        <nav className="footer-nav" aria-label="Footer">
          {NAV_ITEMS.filter(n => n.id !== 'home').map(n => (
            <button key={n.id} type="button" className="footer-link" onClick={() => setActive(n.id)}>
              {n.label}
            </button>
          ))}
        </nav>
      </div>
      <button type="button" className="back-top" onClick={scrollToTop}>
        <ChevronUp size={13} /> Back to top
      </button>
    </div>
  </footer>
);

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [nav, setNav] = useState({ entries: [{ section: 'home', tab: null }], index: 0 });
  const [selNote, setSelNote] = useState(null);
  const [imgError, setImgError] = useState(false);
  const [focusProject, setFocusProject] = useState(null);
  const [windowClosed, setWindowClosed] = useState(false);
  const [windowMinimized, setWindowMinimized] = useState(false);
  const [windowMaximized, setWindowMaximized] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const [shareFeedback, setShareFeedback] = useState('');

  const route = nav.entries[nav.index];
  const section = route.section;
  const tab = route.tab;
  const canBack = nav.index > 0;
  const canForward = nav.index < nav.entries.length - 1;

  const navigate = useCallback((sectionId, tabId = null) => {
    if (!sectionId) return;
    setNav(prev => {
      const cur = prev.entries[prev.index];
      const def = SECTION_TABS[sectionId];
      const next = {
        section: sectionId,
        tab: sectionId === 'home' ? null : (tabId || (def ? def.defaultTab : null)),
      };
      if (cur.section === next.section && cur.tab === next.tab) return prev;
      const entries = [...prev.entries.slice(0, prev.index + 1), next];
      return { entries, index: entries.length - 1 };
    });
  }, []);

  const goBack = useCallback(() => {
    setNav(prev => (prev.index > 0 ? { ...prev, index: prev.index - 1 } : prev));
  }, []);

  const goForward = useCallback(() => {
    setNav(prev => (prev.index < prev.entries.length - 1 ? { ...prev, index: prev.index + 1 } : prev));
  }, []);

  const reloadCurrentView = useCallback(() => setRefreshTick(value => value + 1), []);

  const shareCurrentPage = useCallback(async () => {
    const url = window.location.href;
    const data = { title: document.title, text: 'Abodunrin Charles portfolio', url };
    const showFeedback = label => {
      setShareFeedback(label);
      window.setTimeout(() => setShareFeedback(''), 1800);
    };
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share(data);
        showFeedback('Shared');
      } else if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        showFeedback('Link copied');
      } else {
        window.prompt('Copy this link', url);
      }
    } catch (error) {
      if (error?.name === 'AbortError') return;
      try {
        await navigator.clipboard.writeText(url);
        showFeedback('Link copied');
      } catch {
        window.prompt('Copy this link', url);
      }
    }
  }, []);

  const [themeMode, setThemeMode] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio-theme');
      return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  const canvasRef = useRef(null);
  const rootRef = useRef(null);

  const resolvedTheme = themeMode === 'system' ? (systemDark ? 'dark' : 'light') : themeMode;
  useSignalCanvas(canvasRef, resolvedTheme);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = e => setSystemDark(e.matches);
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.colorScheme = resolvedTheme;
    document.documentElement.style.background = resolvedTheme === 'light' ? '#f5f5f7' : '#08080a';
    try { localStorage.setItem('portfolio-theme', themeMode); } catch { /* storage unavailable */ }
  }, [resolvedTheme, themeMode]);

  const scrollToTop = useCallback(() => {
    if (rootRef.current) rootRef.current.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    try { window.scrollTo(0, 0); } catch { /* noop */ }
  }, []);

  const routeKey = `${section}/${tab ?? ''}`;
  useEffect(() => { scrollToTop(); }, [routeKey, scrollToTop]);

  const closeNote = useCallback(() => setSelNote(null), []);
  const clearFocus = useCallback(() => setFocusProject(null), []);
  const openProject = useCallback(slug => {
    const group = PROJECT_GROUPS.find(g => g.projects.some(p => p.slug === slug));
    setFocusProject(slug);
    navigate('projects', group ? group.id : null);
  }, [navigate]);

  const render = () => {
    switch (section) {

      // ── HOME ──────────────────────────────────────────────────────────────
      case 'home': return (
        <div className="hero">
          <div className="hero-glow" aria-hidden="true" />
          <span className="section-watermark hero-watermark" aria-hidden="true">00</span>
          <div className="hero-inner">
            <div className="hero-content">
              <div className="hero-pill">
                <span className="pulse-dot" aria-hidden="true" />
                Open to Research &amp; Engineering Roles
              </div>

              <div className="hero-identity">
                <button
                  type="button"
                  className="hero-avatar"
                  onClick={() => navigate('about')}
                  aria-label="View About page"
                  title="About Charles"
                >
                  {IMG_SRC && !imgError ? (
                    <img src={IMG_SRC} alt="Charles Abodunrin" onError={() => setImgError(true)} />
                  ) : (
                    <span className="hero-avatar-fallback">CTA</span>
                  )}
                </button>
                <div>
                  <p className="hero-name">Charles Toluwanimi Abodunrin</p>
                  <p className="hero-role">Electrical &amp; Electronic Engineering · OAU</p>
                </div>
              </div>

              <h1 className="hero-title">
                <span>AI &amp; Computer Vision.</span>
                <span>Embedded Systems.</span>
                <em>First principles.</em>
              </h1>

              <p className="hero-desc">
                I work where applied mathematics meets artificial intelligence, computer vision,
                and embedded systems, building intelligent systems from the theory up, and
                carrying them through to working software and hardware.
              </p>

              <div className="hero-actions">
                <button type="button" className="btn btn-primary" onClick={() => navigate('projects')}>
                  View Projects <ArrowUpRight size={15} />
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => navigate('writing')}>
                  Read Publications
                </button>
                <button type="button" className="btn btn-text" onClick={() => navigate('about')}>
                  About me <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className="hero-stats" aria-label="At a glance">
              {[
                { num: '6', label: 'Engineering\nProjects' },
                { num: '4', label: 'Papers &\nProof Notes' },
                { num: 'B.Eng', label: 'Electrical &\nElectronics' },
              ].map(s => (
                <div className="stat" key={s.num}>
                  <div className="stat-num">{s.num}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

      // ── ABOUT ─────────────────────────────────────────────────────────────
      case 'about': return (
        <div className="panel">
          <SectionHeader title="About" subtitle="Personal & Academic Profile" index="01" />
          {tab === 'background' && (
            <div className="tab-panel" role="tabpanel" id="panel-about-background" aria-labelledby="tab-about-background" tabIndex={0}>
              <div className="about-grid">
              <aside className="profile-card" aria-label="Profile">
                <div className="portrait-ring">
                  {IMG_SRC && !imgError ? (
                    <img src={IMG_SRC} alt="Charles Abodunrin" onError={() => setImgError(true)} />
                  ) : (
                    <div className="portrait-fallback">
                      <span>CTA</span>
                      <span>Charles Abodunrin</span>
                    </div>
                  )}
                </div>
                <div className="profile-meta">
                  <div className="profile-block">
                    <p className="micro-label">Education</p>
                    <p className="profile-title">B.Eng. Electrical &amp; Electronic Engineering</p>
                    <p className="profile-sub">Obafemi Awolowo University (OAU), Ile-Ife</p>
                    <p className="profile-tag">4th Year Undergraduate</p>
                  </div>
                  <div className="profile-block">
                    <p className="micro-label">Core Interests</p>
                    <p className="profile-interests">Computer Vision, Signal Processing, Deep Learning, Machine Learning, Intelligent Embedded Systems, Mathematical Modelling, Algorithm Design.</p>
                  </div>
                </div>
              </aside>

              <div className="bio">
                <p>I&apos;m <strong>Charles</strong>, a 4th year Electrical and Electronic Engineering student at <strong>Obafemi Awolowo University, Nigeria</strong>. I&apos;m an engineer, mathematical enthusiast, and researcher interested in the intersection of applied mathematics, artificial intelligence, computer vision, and embedded systems. My work focuses on understanding how intelligent systems are designed, how their underlying algorithms work, and how they can be translated into efficient, practical applications.</p>
                <p>My interests span computer vision, signal processing, deep learning, machine learning, intelligent embedded systems, mathematical modelling, and algorithm design. I&apos;m particularly drawn to problems that require moving between theoretical reasoning and computational implementation: deriving the mathematics behind an approach, designing an algorithm, evaluating its behaviour, and understanding the engineering constraints that determine whether it works outside a controlled environment.</p>
                <p>I enjoy building systems from first principles rather than treating existing tools as black boxes. This approach informs projects such as <strong><a className="inline-link" href="https://github.com/dr3alCAT/mycv2" target="_blank" rel="noreferrer">mycv</a></strong>, a mathematics-first computer vision library developed with NumPy, accompanied by work on the mathematical foundations of its algorithms. I&apos;ve also explored intelligent embedded applications through an <strong><a className="inline-link" href="https://github.com/dr3alCAT/-ESP32-CAM-Smart-Doorbell-Pro" target="_blank" rel="noreferrer">ESP32-CAM Smart Doorbell</a></strong>, integrating computer vision, face recognition, microcontroller programming, and connected systems.</p>
                <p>Alongside my engineering work, I&apos;m developing <strong><button type="button" className="inline-link inline-link-btn" onClick={() => openProject('nodule')}>Nodule</button></strong>, an adaptive learning platform built around Aacha, an evolving model of a learner&apos;s knowledge and understanding. The project brings together artificial intelligence, knowledge representation, learning science, and software engineering to explore how technology can make learning more adaptive and interconnected.</p>
                <p>My research interests also extend to autonomous systems and their application in physical infrastructure. I&apos;ve co-authored work on <strong><button type="button" className="inline-link inline-link-btn" onClick={() => setSelNote(WRITING[3])} aria-label="Read the conference paper">State-Adaptive Autonomous Drone Systems for Energy Infrastructure Inspection</button></strong>, reflecting my interest in the application of intelligent control and autonomous technologies to real-world engineering problems.</p>
                <p>Beyond individual projects, I enjoy investigating mathematical problems, studying algorithms, exploring research questions, and building tools that deepen my understanding of how things work. I&apos;m particularly interested in opportunities that bring together rigorous mathematical thinking, experimental research, and hands-on engineering.</p>
                <p className="bio-closing">Ultimately, I want to contribute to the development of intelligent engineering systems that are not only theoretically sound but also computationally efficient, reliable, and useful in the real world.</p>
              </div>
              </div>
            </div>
          )}
          {tab === 'education' && <AboutEducation />}
          {tab === 'research-interests' && <AboutInterests />}
        </div>
      );

      // ── PROJECTS ──────────────────────────────────────────────────────────
      case 'projects': return (
        <ProjectsPage activeTab={tab} focusSlug={focusProject} onFocusConsumed={clearFocus} />
      );

      // ── PUBLICATIONS ──────────────────────────────────────────────────────
      case 'writing': {
        const notes = WRITING.filter(n => n.category === tab);
        return (
          <div className="panel">
            <SectionHeader title="Publications & Notes" subtitle="Research & Writings Archive" index="03" />
            <div
              key={tab}
              className="tab-panel"
              role="tabpanel"
              id={`panel-writing-${tab}`}
              aria-labelledby={`tab-writing-${tab}`}
              tabIndex={0}
            >
              <div className="pub-list">
                {notes.map((n, i) => <PublicationRow key={i} note={n} onOpen={setSelNote} />)}
              </div>
            </div>
          </div>
        );
      }

      // ── SKILLS ────────────────────────────────────────────────────────────
      case 'skills': {
        const set = SKILL_SETS.find(s => s.slug === tab) || SKILL_SETS[0];
        return (
          <div className="panel">
            <SectionHeader title="Competencies" subtitle="Theory & Tools" index="04" />
            <div
              key={set.slug}
              className="tab-panel skill-panel"
              role="tabpanel"
              id={`panel-skills-${set.slug}`}
              aria-labelledby={`tab-skills-${set.slug}`}
              tabIndex={0}
            >
              <div className="skill-panel-head">
                <p className="micro-label">{set.category}: tools &amp; methods</p>
                <span className="skill-count">{set.skills.length} technologies</span>
              </div>
              <div className="skill-grid">
                {set.skills.map(skill => <SkillTile key={skill} name={skill} category={set.category} />)}
              </div>
            </div>
          </div>
        );
      }

      // ── CONTACT ───────────────────────────────────────────────────────────
      case 'contact': return (
        <div className="panel">
          <SectionHeader title="Contact" subtitle="Connect Workspace" index="05" />
          <div className="contact-head">
            <h3 className="contact-heading">Let&apos;s build something rigorous.</h3>
            <p className="contact-desc">
              Open to academic research collaborations and engineering roles requiring rigorous mathematical and analytical depth.
            </p>
          </div>
          <div
            key={tab}
            className="tab-panel"
            role="tabpanel"
            id={`panel-contact-${tab}`}
            aria-labelledby={`tab-contact-${tab}`}
            tabIndex={0}
          >
            {tab === 'professional-profiles' ? (
              <div className="contact-profiles">
                {[
                  { href: 'https://github.com/charrlie1', label: 'GitHub', handle: 'github.com/charrlie1', slug: 'github' },
                  { href: 'https://ng.linkedin.com/in/charles-abodunrin-1003262a5', label: 'LinkedIn', handle: 'linkedin.com/in/charles-abodunrin', slug: 'linkedin' },
                  { href: 'https://www.researchgate.net/profile/Charles-Abodunrin', label: 'ResearchGate', handle: 'researchgate.net/profile/Charles-Abodunrin', slug: 'researchgate' },
                ].map(({ href, label, handle, slug }) => (
                  <a key={label} className="profile-link" href={href} target="_blank" rel="noreferrer">
                    <span className="profile-icon-chip" aria-hidden="true">
                      <img src={`/tech/${slug}.svg`} alt="" loading="lazy" />
                    </span>
                    <span className="profile-link-text">
                      <span className="profile-link-label">{label}</span>
                      <span className="profile-link-handle">{handle}</span>
                    </span>
                    <ExternalLink size={13} className="profile-arrow" aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : (
              <div className="contact-tiles">
                <div className="contact-tile">
                  <p className="micro-label">Email</p>
                  <a className="contact-email" href="mailto:charlesabodunrin@student.oauife.edu.ng">
                    <Mail size={15} aria-hidden="true" />
                    charlesabodunrin@student.oauife.edu.ng
                  </a>
                </div>
                <div className="contact-tile">
                  <p className="micro-label">Location</p>
                  <p className="contact-location">
                    <MapPin size={15} aria-hidden="true" />
                    Ile-Ife, Osun State, Nigeria
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      );

      default: return null;
    }
  };

  const sectionTabs = SECTION_TABS[section];
  const tabsNode = sectionTabs ? (
    <FolderTabs
      label={sectionTabs.label}
      section={section}
      tabs={sectionTabs.tabs}
      activeId={tab}
      onChange={id => navigate(section, id)}
    />
  ) : null;

  return (
    <div ref={rootRef} className={`app${windowMaximized ? ' is-window-maximized' : ''}`} data-theme={resolvedTheme}>
      <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />
      <Nav
        active={section}
        setActive={navigate}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        resolvedTheme={resolvedTheme}
      />
      <main id="main" className={windowMaximized ? 'is-window-maximized' : undefined}>
        <div className="workspace">
          <BrowserWindow
            path={addressFor(route)}
            canBack={canBack}
            canForward={canForward}
            onBack={goBack}
            onForward={goForward}
            onReload={reloadCurrentView}
            onShare={shareCurrentPage}
            onClose={() => { setWindowClosed(true); setWindowMaximized(false); setWindowMinimized(false); }}
            onMinimize={() => setWindowMinimized(true)}
            onMaximize={() => setWindowMaximized(value => !value)}
            onReopen={() => { setWindowClosed(false); setWindowMinimized(false); }}
            onNavigate={navigate}
            currentSection={section}
            minimized={windowMinimized}
            closed={windowClosed}
            maximized={windowMaximized}
            shareFeedback={shareFeedback}
            tabs={tabsNode}
          >
            <div className="page" key={`${section}-${tab||'default'}-${refreshTick}`}>{render()}</div>
          </BrowserWindow>
        </div>
      </main>
      {section !== 'home' && <Footer setActive={navigate} scrollToTop={scrollToTop} />}
      {selNote && <PubModal note={selNote} onClose={closeNote} />}
      <AiChat />
    </div>
  );
}
