'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

type Mission = {
  id: string;
  order: number;
  title: string;
  category: string;
  description: string;
  evidence_label: string;
  evidence: string;
  question: string;
  placeholder: string;
  points: number;
};

type GameState = {
  started: boolean;
  score?: number;
  completed?: number[];
  finished?: boolean;
  elapsed_seconds?: number;
};

const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export default function CyberEscape() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [started, setStarted] = useState(false);
  const [pseudo, setPseudo] = useState('');
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [answer, setAnswer] = useState('');
  const [hint, setHint] = useState('');
  const [hintUsed, setHintUsed] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);

  const active = missions[current];
  const progress = missions.length ? Math.min(((current + 1) / missions.length) * 100, 100) : 0;

  async function loadMissions() {
    setMissions(await api<Mission[]>('/missions/'));
  }

  
async function startGame() {
  const normalizedPseudo = pseudo.trim();

  if (!/^[A-Za-z0-9_-]{3,20}$/.test(normalizedPseudo)) {
    setFeedback(
      'Le pseudo doit contenir entre 3 et 20 caractères : lettres, chiffres, tirets ou underscores.'
    );
    return;
  }

  setBusy(true);
  setFeedback('');

  try {
    await api('/game/start/', {
      method: 'POST',
      body: JSON.stringify({ pseudo: normalizedPseudo }),
    });

    await loadMissions();

    setStarted(true);
    setCurrent(0);
    setScore(0);
    setElapsed(0);
    setFinished(false);
    setAnswer('');
    setHint('');
    setHintUsed(false);
    setHintsUsed(0);

  } catch (error) {
    setFeedback(
      error instanceof Error
        ? error.message
        : 'Impossible de démarrer la mission.'
    );
  } finally {
    setBusy(false);
  }
}


  type GameState = {
  started: boolean;
  score?: number;
  completed?: number[];
  finished?: boolean;
  elapsed_seconds?: number;
};
  
  useEffect(() => {
    if (!started || finished) return;
    const interval = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [started, finished]);

  async function submitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active || !answer.trim()) return;

    setBusy(true);
    setFeedback('');
    try {
      const result = await api<{ ok: boolean; message?: string; score: number; finished: boolean }>(
        '/game/answer/',
        { method: 'POST', body: JSON.stringify({ mission_id: active.id, answer }) },
      );
      if (!result.ok) {
        setFeedback(result.message || 'Réponse incorrecte. Analysez à nouveau les éléments.');
        return;
      }
      setScore(result.score);
      setAnswer('');
      setHint('');
      setHintUsed(false);
      if (result.finished) {
  setFinished(true);
  setFeedback('');
} else {
  setCurrent((value) => Math.min(value + 1, missions.length - 1));
  setFeedback('Bonne réponse. Mission validée.');
}
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Erreur lors de la validation.');
    } finally {
      setBusy(false);
    }
  }

  async function requestHint() {
    if (!active || hintUsed) return;
    setBusy(true);
    setFeedback('');
    try {
      const result = await api<{ hint: string }>('/game/hint/', {
        method: 'POST',
        body: JSON.stringify({ mission_id: active.id }),
      });
      setHint(result.hint);
setHintUsed(true);
setHintsUsed((value) => value + 1);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Impossible de récupérer cet indice.');
    } finally {
      setBusy(false);
    }
  }

  if (!started) {
    return (
      <main className="app-shell landing-shell">
        <header className="topbar">
          <a className="brand" href="/cyber-rescue" aria-label="Cyber Rescue accueil">
            <span className="brand-mark">CR</span>
            <span className="brand-name">CYBER<span>RESCUE</span></span>
          </a>
          <div className="topbar-meta"><span className="live-dot" /> AMAN TECHNOLOGIES <span className="meta-divider">/</span> CYBER ESCAPE CHALLENGE</div>
          <a className="leaderboard-link" href="/leaderboard">
  TOP 10 ↗
</a>

          <span className="classification">TRAINING ENVIRONMENT</span>
        </header>

        <section className="hero-panel">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> INCIDENT RESPONSE CENTER <span className="eyebrow-code">IRC / 001</span></div>
            <h1>OPERATION<br /><span>DARK TRACE</span></h1>
            <p className="hero-lead">Une intrusion a été détectée dans l'infrastructure de Nouakchott Digital Services. Votre équipe doit analyser les preuves, identifier les anomalies et neutraliser l'incident.</p>
            
<div className="pseudo-field">
  <label htmlFor="player-pseudo">
    IDENTIFIANT OPÉRATEUR
  </label>

  <input
    id="player-pseudo"
    type="text"
    value={pseudo}
    onChange={(event) => setPseudo(event.target.value)}
    placeholder="Exemple : CyberPro"
    minLength={3}
    maxLength={20}
    autoComplete="nickname"
    disabled={busy}
  />

  <small>
    3 à 20 caractères · Lettres, chiffres, _ et -
  </small>
</div>

            <div className="hero-actions">
              <button className="button-primary" onClick={startGame} disabled={busy}>
                <span>{busy ? 'INITIALISATION EN COURS…' : 'INITIALISER LA MISSION'}</span><span className="button-arrow">→</span>
              </button>
              <span className="action-note">ACCÈS SIMULATION <b>● AUTORISÉ</b></span>
            </div>
            {feedback && <p className="feedback feedback-error" role="alert">{feedback}</p>}
          </div>

          <aside className="hero-console" aria-label="Résumé de la simulation">
            <div className="console-heading"><span>MISSION BRIEF</span><span className="console-id">REF. DT-2026</span></div>
            <div className="console-status"><span className="status-icon">!</span><div><small>THREAT LEVEL</small><strong>ELEVATED</strong></div><span className="status-pulse" /></div>
            <div className="brief-grid">
              <div><small>MISSIONS</small><strong>05</strong><span>Investigation stages</span></div>
              <div><small>DOMAINS</small><strong>05</strong><span>Security disciplines</span></div>
              <div><small>MAX SCORE</small><strong>1,000</strong><span>Available points</span></div>
            </div>
            <div className="console-footer"><span>SCENARIO</span><b>FICTIONAL / EDUCATIONAL</b></div>
          </aside>
        </section>

        <section className="capability-strip" aria-label="Domaines couverts">
          <span>INVESTIGATION MODULES</span><b>01 <i>CRYPTOGRAPHY</i></b><b>02 <i>NETWORK SECURITY</i></b><b>03 <i>DIGITAL FORENSICS</i></b><b>04 <i>WEB SECURITY</i></b><b>05 <i>REVERSE ENGINEERING</i></b>
        </section>
        <footer className="app-footer"><span>CYBER RESCUE <b>V2.1</b></span><span>SIMULATION PÉDAGOGIQUE · DONNÉES FICTIVES</span><span>AMAN TECHNOLOGIES</span></footer>
      </main>
    );
  }

  if (finished) {
    return (
      <main className="app-shell completion-shell">
        <header className="topbar">
          <a className="brand" href="/cyber-rescue"><span className="brand-mark">CR</span><span className="brand-name">CYBER<span>RESCUE</span></span></a>
          <div className="topbar-meta"><span className="live-dot" /> INCIDENT RESPONSE CENTER</div>
          <span className="classification">AFTER ACTION REPORT</span>
        </header>
        <section className="completion-card">
          <div className="completion-seal">✓</div>
          <div className="eyebrow"><span className="eyebrow-line" /> INCIDENT CONTAINED <span className="eyebrow-code">STATUS / CLOSED</span></div>
          <h1>MISSION<br /><span>ACCOMPLIE</span></h1>
          <p className="hero-lead">L'objectif de la mission a été atteint. L'incident simulé est contenu et les cinq étapes d'investigation sont terminées.</p>
<div className="final-report">
  <div>
    <small>FINAL SCORE</small>
    <strong>{score}<span> / 1000</span></strong>
  </div>

  <div>
    <small>ELAPSED TIME</small>
    <strong>{formatTime(elapsed)}</strong>
  </div>

  <div>
    <small>MISSIONS</small>
    <strong>{missions.length} / {missions.length}</strong>
  </div>

  <div>
    <small>HINTS USED</small>
    <strong>{hintsUsed}</strong>
  </div>
</div>
<section className="report-timeline">
  <div className="report-section-heading">
    <div>
      <small>AFTER ACTION ANALYSIS</small>
      <h3>Rapport d'investigation</h3>
    </div>

    <span className="report-complete">5/5 COMPLETED</span>
  </div>

  <div className="report-mission-list">
    {missions.map((mission) => (
      <div className="report-mission" key={mission.id}>
        <span className="report-check">✓</span>

        <div className="report-mission-info">
          <strong>{mission.title}</strong>
          <small>{mission.category}</small>
        </div>

        <span className="report-status">VALIDÉE</span>
      </div>
    ))}
  </div>
</section>
          <button className="button-primary" onClick={startGame} disabled={busy}><span>{busy ? 'INITIALISATION…' : 'DÉMARRER UNE NOUVELLE SESSION'}</span><span className="button-arrow">↻</span></button>
          {feedback && <p className="feedback feedback-error" role="alert">{feedback}</p>}
          <p className="report-footnote">AFTER ACTION REPORT · CYBER RESCUE TRAINING SYSTEM</p>
        </section>
        <footer className="app-footer"><span>CYBER RESCUE <b>V2.1</b></span><span>SIMULATION PÉDAGOGIQUE · DONNÉES FICTIVES</span><span>AMAN TECHNOLOGIES</span></footer>
      </main>
    );
  }

  return (
    <main className="app-shell game-shell">
      <header className="topbar">
        <a className="brand" href="/cyber-rescue"><span className="brand-mark">CR</span><span className="brand-name">CYBER<span>RESCUE</span></span></a>
        <div className="topbar-meta"><span className="live-dot" /> INCIDENT RESPONSE CENTER <span className="meta-divider">/</span> LIVE EXERCISE</div>
        <a className="leaderboard-link" href="/leaderboard">
  TOP 10 ↗
</a>
        <span className="classification">TRAINING ENVIRONMENT</span>
      </header>

      <section className="command-header">
        <div><div className="eyebrow"><span className="eyebrow-line" /> OPERATIONS / ACTIVE INCIDENT</div><h2>Tableau de mission</h2><p>Suivi de l'investigation et réponse à l'incident en cours.</p></div>
        <div className="timer-card"><span className="timer-icon">◷</span><div><small>ELAPSED TIME</small><strong>{formatTime(elapsed)}</strong></div><span className="timer-live">LIVE</span></div>
      </section>

      <section className="metric-grid" aria-label="Statistiques de la partie">
        <article className="metric-card metric-progress"><div className="metric-label">PROGRESSION <span>{String(Math.min(current + 1, missions.length || 5)).padStart(2, '0')} — {String(missions.length || 5).padStart(2, '0')}</span></div><div className="metric-value">{Math.min(current + 1, missions.length || 5)} <small>/ {missions.length || 5}</small></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></article>
        <article className="metric-card"><div className="metric-label">SCORE ACTUEL <span>POINTS</span></div><div className="metric-value">{score}<small> / 1000</small></div><div className="metric-caption">Performance de l'équipe</div></article>
        <article className="metric-card"><div className="metric-label">INCIDENT STATUS <span className="status-tag">ACTIVE</span></div><div className="metric-status"><span className="live-dot" /> EN COURS</div><div className="metric-caption">Investigation en progression</div></article>
      </section>

      <section className="workspace">
        <aside className="mission-rail">
          <div className="rail-heading"><span>INVESTIGATION FLOW</span><span>{String(missions.length).padStart(2, '0')} MODULES</span></div>
          <div className="rail-list">
            {missions.map((mission, index) => {
              const isCurrent = index === current;
              const isComplete = index < current;
              return (
                <div key={mission.id} className={`rail-item ${isCurrent ? 'is-current' : ''} ${isComplete ? 'is-complete' : ''}`} aria-current={isCurrent ? 'step' : undefined}>
                  <span className="rail-number">{isComplete ? '✓' : String(index + 1).padStart(2, '0')}</span>
                  <span className="rail-text"><strong>{mission.title}</strong><small>{mission.category}</small></span>
                  <span className="rail-state">{isComplete ? 'DONE' : isCurrent ? 'ACTIVE' : 'LOCKED'}</span>
                </div>
              );
            })}
          </div>
          <div className="rail-note"><span className="rail-note-icon">i</span><p>Analysez chaque preuve avant de soumettre votre réponse. Un indice réduit le score de la mission.</p></div>
          <div className="rail-classification"><span>CLASSIFICATION</span><strong>INTERNAL / TRAINING</strong></div>
        </aside>

        {active && (
          <section className="mission-panel">
            <div className="mission-panel-top"><div className="eyebrow"><span className="eyebrow-line" /> MISSION {String(active.order).padStart(2, '0')} <span className="eyebrow-code">/ {active.category}</span></div><span className="points-chip">+{active.points} PTS</span></div>
            <h3>{active.title}</h3>
            <p className="mission-description">{active.description}</p>

            <div className="evidence-panel">
              <div className="evidence-heading"><span className="file-icon">▤</span><div><small>COLLECTED EVIDENCE</small><strong>{active.evidence_label}</strong></div><span className="evidence-status">ANALYSIS REQUIRED</span></div>
              <pre>{active.evidence}</pre>
            </div>

            <form onSubmit={submitAnswer} className="answer-form">
              <label htmlFor="mission-answer"><span className="input-step">01</span> {active.question}</label>
              <div className="answer-control"><input id="mission-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={active.placeholder} autoComplete="off" disabled={busy} /><button className="button-primary button-submit" type="submit" disabled={busy || !answer.trim()}><span>{busy ? 'VÉRIFICATION…' : 'VALIDER LA RÉPONSE'}</span><span className="button-arrow">→</span></button></div>
              <div className="form-hint">FORMAT ATTENDU : <b>RÉPONSE COURTE</b> <span>·</span> VALIDATION AUTOMATIQUE</div>
            </form>

            {hint && <div className="hint-panel"><span className="hint-symbol">!</span><div><small>ANALYST TIP / INDICE</small><p>{hint}</p></div></div>}
            <div className="mission-bottom"><button className="hint-button" type="button" onClick={requestHint} disabled={busy || hintUsed}><span>◇</span>{hintUsed ? 'INDICE UTILISÉ · −50 PTS' : 'DEMANDER UN INDICE · −50 PTS'}</button><span className="feedback" role="status" aria-live="polite">{feedback}</span></div>
          </section>
        )}
      </section>

      <footer className="app-footer"><span>CYBER RESCUE <b>V2.1</b></span><span>SIMULATION PÉDAGOGIQUE · DONNÉES FICTIVES</span><span>SECURE SESSION <b>●</b></span></footer>
    </main>
  );
}
