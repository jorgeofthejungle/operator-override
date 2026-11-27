import React, { useEffect, useState } from 'react';
import ResonanceCanvas from './components/ResonanceCanvas';
import { HEALING_FREQUENCIES, overrideEngine } from './audio/overrideEngine';

const LOOPS = [
  {
    id: 'hesitation',
    code: '01 · HESITATION',
    title: 'Waiting until I feel ready.',
    oldLoop: 'Mistaking endless preparation for safety while the moment passes.',
    newLine: 'Move first. Clarity shows up after the first real step.',
    defaultFreq: '396',
  },
  {
    id: 'noise',
    code: '02 · NOISE',
    title: 'Reacting to everything except what matters.',
    oldLoop: 'Letting urgency and other people’s timelines hijack your attention.',
    newLine: 'Drop the static. Pick one move and ignore the rest for sixty minutes.',
    defaultFreq: '432',
  },
  {
    id: 'contraction',
    code: '03 · CONTRACTION',
    title: 'Playing safe to protect what I already built.',
    oldLoop: 'Shrinking your next decision to fit an old ceiling.',
    newLine: 'Stop defending yesterday’s level. Operate from the room you are walking into.',
    defaultFreq: '528',
  },
  {
    id: 'disconnect',
    code: '04 · DISCONNECT',
    title: 'Forcing outcomes instead of moving in sync.',
    oldLoop: 'Pushing harder through resistance while ignoring the signal right in front of you.',
    newLine: 'Drop the force. Match your attention to the people and work that actually move.',
    defaultFreq: '639',
  },
];

const TOTAL_SECONDS = 60;

function getBreathInfo(elapsed) {
  const cyclePos = elapsed % 12;
  if (cyclePos < 4) return { phase: 'INHALE', label: 'INHALE · 4S' };
  if (cyclePos < 6) return { phase: 'HOLD', label: 'HOLD · 2S' };
  return { phase: 'EXHALE', label: 'EXHALE · 6S' };
}

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function SparkIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.5L14.4 9.6L21.5 12L14.4 14.4L12 21.5L9.6 14.4L2.5 12L9.6 9.6L12 2.5Z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12L15 14" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PatternIcon({ id }) {
  if (id === 'hesitation') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5C9.8 8.2 9.8 12.2 12 15.5C14.2 12.2 14.2 8.2 12 5Z" />
        <path d="M12 15.5C8.2 14.8 5.5 12.2 5 9C7.8 9.2 10.2 11 12 15.5Z" />
        <path d="M12 15.5C15.8 14.8 18.5 12.2 19 9C16.2 9.2 13.8 11 12 15.5Z" />
        <path d="M7 18.5H17" />
      </svg>
    );
  }
  if (id === 'noise') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.2 2.5L5.5 13H11.5L10.3 21.5L18.5 10.8H12.4L13.2 2.5Z" />
      </svg>
    );
  }
  if (id === 'contraction') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.5L18.5 6.2V11.8C18.5 15.8 15.7 19.2 12 20.5C8.3 19.2 5.5 15.8 5.5 11.8V6.2L12 3.5Z" />
        <path d="M9.3 12L11.2 13.9L15 10.1" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 14L14 10" />
      <path d="M7.5 11.5L5.8 13.2C4.4 14.6 4.4 16.8 5.8 18.2C7.2 19.6 9.4 19.6 10.8 18.2L12.5 16.5" />
      <path d="M11.5 7.5L13.2 5.8C14.6 4.4 16.8 4.4 18.2 5.8C19.6 7.2 19.6 9.4 18.2 10.8L16.5 12.5" />
    </svg>
  );
}

function FreqIcon({ id }) {
  if (id === '396') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 12H6.5L9 6L12.5 18L15.5 10L17.5 12H21" />
      </svg>
    );
  }
  if (id === '432') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 18L9.5 8L14 14.5L16.8 11L21 18H3Z" />
      </svg>
    );
  }
  if (id === '528') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 3.5V6M12 18V20.5M3.5 12H6M18 12H20.5M6 6L7.8 7.8M16.2 16.2L18 18M18 6L16.2 7.8M7.8 16.2L6 18" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 8C9.5 8 11 10 12 12C13 14 14.5 16 17 16C18.7 16 20 14.7 20 13C20 11.3 18.7 10 17 10C14.5 10 13 12 12 14C11 16 9.5 16 7 16C5.3 16 4 14.7 4 13C4 11.3 5.3 10 7 10" />
    </svg>
  );
}

function GoldOrbitalArt({ running }) {
  return (
    <div className={`hero-art ${running ? 'is-live' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 460 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="ambientGlow" cx="62%" cy="42%" r="52%">
            <stop offset="0%" stopColor="#E4BA6C" stopOpacity="0.34" />
            <stop offset="55%" stopColor="#9B7235" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#09080B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ringRibbon" x1="150" y1="220" x2="350" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2A2014" />
            <stop offset="30%" stopColor="#7C5C2E" />
            <stop offset="58%" stopColor="#F5DBA3" />
            <stop offset="78%" stopColor="#B48540" />
            <stop offset="100%" stopColor="#231B11" />
          </linearGradient>
          <linearGradient id="innerRibbon" x1="190" y1="60" x2="360" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F3D699" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#6E5128" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#1A140D" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="thinOrbit" x1="60" y1="210" x2="410" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C5954A" stopOpacity="0.06" />
            <stop offset="50%" stopColor="#F1D08D" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#C5954A" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        <rect width="460" height="280" fill="url(#ambientGlow)" />

        <ellipse
          cx="235"
          cy="148"
          rx="182"
          ry="52"
          transform="rotate(-24 235 148)"
          stroke="url(#thinOrbit)"
          strokeWidth="1.2"
        />
        <ellipse
          cx="248"
          cy="155"
          rx="154"
          ry="40"
          transform="rotate(-14 248 155)"
          stroke="url(#thinOrbit)"
          strokeWidth="0.9"
          opacity="0.65"
        />

        <path
          d="M174 176C146 135 170 72 232 45C294 18 358 34 374 79C390 124 352 186 289 212C242 231 196 208 174 176Z"
          stroke="url(#ringRibbon)"
          strokeWidth="26"
          strokeLinecap="round"
        />
        <path
          d="M188 164C167 132 185 83 235 61C284 39 336 53 349 88C362 123 331 171 281 192"
          stroke="url(#innerRibbon)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export default function App() {
  const [activeId, setActiveId] = useState('hesitation');
  const [freqId, setFreqId] = useState('396');
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [intensity, setIntensity] = useState(72);

  const activeLoop = LOOPS.find((l) => l.id === activeId) || LOOPS[0];
  const activeFreq =
    HEALING_FREQUENCIES.find((f) => f.id === freqId) || HEALING_FREQUENCIES[0];
  const elapsed = TOTAL_SECONDS - secondsLeft;
  const breath = getBreathInfo(elapsed);
  const progressPct = Math.round((elapsed / TOTAL_SECONDS) * 100);

  useEffect(() => {
    if (!running) return undefined;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          overrideEngine.stop();
          setRunning(false);
          setCompleted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running) {
      overrideEngine.updateProfile(freqId, intensity);
    }
  }, [freqId, intensity, running]);

  useEffect(() => {
    return () => overrideEngine.stop();
  }, []);

  const handleToggle = () => {
    if (running) {
      overrideEngine.stop();
      setRunning(false);
      return;
    }

    if (completed || secondsLeft === 0) {
      setSecondsLeft(TOTAL_SECONDS);
      setCompleted(false);
    }

    overrideEngine.start(freqId, intensity);
    setRunning(true);
  };

  const handleSelectLoop = (item) => {
    setActiveId(item.id);
    setFreqId(item.defaultFreq);
    if (completed) {
      setCompleted(false);
      setSecondsLeft(TOTAL_SECONDS);
    }
  };

  const statusText = running ? breath.label : completed ? 'COMPLETE' : 'READY';

  return (
    <div className="page-shell">
      <div className="grain" aria-hidden="true" />
      <div className="ambient-backdrop" aria-hidden="true" />

      <div className="frame">
        <GoldOrbitalArt running={running} />

        <header className="top-bar">
          <div className="brand-lockup">
            <span className="brand-spark">
              <SparkIcon size={18} />
            </span>
            <span className="eyebrow">OPERATOR OVERRIDE · 60S RESET</span>
          </div>

          <div className={`clock-pill ${running ? 'is-live' : ''}`}>
            <ClockIcon />
            <span>{formatClock(secondsLeft)}</span>
          </div>
        </header>

        <section className="hero-block">
          <h1 className="hero-title">
            Name the loop.
            <span className="hero-gold">Run the override.</span>
          </h1>
          <p className="hero-sub">
            Define the override pattern and let the system do the rest.
          </p>
        </section>

        <main className="panel-grid" aria-label="Operator Override Panel">
          <div className="left-col">
            <div className="loop-list">
              <div className="meta-label section-kicker">01 · SELECT PATTERN</div>
              {LOOPS.map((item) => {
                const selected = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`loop-card ${selected ? 'is-selected' : ''}`}
                    aria-pressed={selected}
                    onClick={() => handleSelectLoop(item)}
                  >
                    <span className="loop-icon-badge">
                      <PatternIcon id={item.id} />
                    </span>
                    <span className="loop-text">
                      <span className="loop-code">{item.code}</span>
                      <span className="loop-title">{item.title}</span>
                    </span>
                    <span className={`loop-radio ${selected ? 'is-checked' : ''}`} aria-hidden="true">
                      {selected && (
                        <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3.5 8.5L6.5 11.5L12.5 5" />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <footer className="foot-pill">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 18H15M10 21H14M12 3C8.7 3 6 5.7 6 9C6 11.2 7.2 13.1 9 14.1V15.5C9 16 9.4 16.5 10 16.5H14C14.6 16.5 15 16 15 15.5V14.1C16.8 13.1 18 11.2 18 9C18 5.7 15.3 3 12 3Z" />
              </svg>
              <span>Interactive concept by Joshua Burgos</span>
            </footer>
          </div>

          <section className="readout-card" aria-label="Active Override Readout">
            <div className="readout-head">
              <span className="active-tag">
                <span className={`glow-dot ${running ? 'is-gold' : ''}`} />
                ACTIVE OVERRIDE
              </span>
              <span className={`status-pill ${running ? 'is-running' : 'is-ready'}`}>
                <span className="status-dot" />
                {statusText}
              </span>
            </div>

            <div className="copy-pair">
              <div className="copy-row">
                <div className="row-label">
                  <ClockIcon />
                  <span className="meta-label">OLD LOOP</span>
                </div>
                <p className="old-copy">{activeLoop.oldLoop}</p>
              </div>

              <div className="copy-row">
                <div className="row-label">
                  <span className="mini-spark">
                    <SparkIcon size={13} />
                  </span>
                  <span className="meta-label gold-label">NEW OPERATING LINE</span>
                </div>
                <p className="new-copy">{activeLoop.newLine}</p>
              </div>
            </div>

            <div className="freq-block">
              <div className="freq-head">
                <div className="row-label">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="mini-spark" aria-hidden="true">
                    <path d="M12 20.5L10.6 19.2C5.6 14.7 2.5 11.9 2.5 8.4C2.5 5.6 4.7 3.5 7.5 3.5C9.1 3.5 10.6 4.2 11.6 5.4L12 5.9L12.4 5.4C13.4 4.2 14.9 3.5 16.5 3.5C19.3 3.5 21.5 5.6 21.5 8.4C21.5 11.9 18.4 14.7 13.4 19.2L12 20.5Z" />
                  </svg>
                  <span className="meta-label">HEALING FREQUENCY</span>
                </div>
                <span className="freq-note">{activeFreq.note}</span>
              </div>

              <div className="freq-row" role="group" aria-label="Healing frequency selector">
                {HEALING_FREQUENCIES.map((freq) => {
                  const selected = freq.id === freqId;
                  return (
                    <button
                      key={freq.id}
                      type="button"
                      className={`freq-pill ${selected ? 'is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => setFreqId(freq.id)}
                    >
                      <span className="freq-icon">
                        <FreqIcon id={freq.id} />
                      </span>
                      <span className="freq-meta">
                        <strong>{freq.label}</strong>
                        <span>{freq.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="wave-section">
              <ResonanceCanvas
                overrideActive={running}
                intensity={intensity}
                breathPhase={running ? breath.phase : 'HOLD'}
              />
              <div className="progress-track" aria-label="60-second override progress">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="controls-row">
              <button
                type="button"
                className={`btn-primary ${running ? 'is-live' : ''}`}
                onClick={handleToggle}
              >
                <span className="btn-icon" aria-hidden="true">
                  {running ? (
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
                      <rect x="1.5" y="1.5" width="9" height="9" rx="1.5" />
                    </svg>
                  ) : (
                    <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M2.5 1.5L10.5 6L2.5 10.5V1.5Z" />
                    </svg>
                  )}
                </span>
                <span>
                  {running ? 'STOP OVERRIDE' : completed ? 'RUN AGAIN' : 'START 60s OVERRIDE'}
                </span>
              </button>

              <div className="volume-box">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="vol-icon" aria-hidden="true">
                  <path d="M11 5L6 9H3V15H6L11 19V5Z" />
                  <path d="M15.5 8.5C16.8 9.6 17.5 10.8 17.5 12C17.5 13.2 16.8 14.4 15.5 15.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                </svg>

                <label className="depth-control">
                  <span className="meta-label">
                    VOLUME · {activeFreq.label} {activeFreq.name}
                  </span>
                  <input
                    type="range"
                    min="15"
                    max="100"
                    value={intensity}
                    style={{ '--fill': `${((intensity - 15) / 85) * 100}%` }}
                    onChange={(e) => setIntensity(Number(e.target.value))}
                  />
                </label>

                <span className="vol-pct">{intensity}%</span>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
