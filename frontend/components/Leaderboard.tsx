'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

type PlayerResult = {
  rank: number;
  pseudo: string;
  score: number;
  elapsed_seconds: number;
  completed_at: string;
};

type LeaderboardResponse = {
  count: number;
  leaderboard: PlayerResult[];
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

export default function Leaderboard() {
  const [players, setPlayers] = useState<PlayerResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api<LeaderboardResponse>('/leaderboard/')
      .then((data) => {
        setPlayers(data.leaderboard || []);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : 'Impossible de charger le classement.'
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="app-shell leaderboard-shell">
      <header className="topbar">
        <Link className="brand" href="/cyber-rescue">
          <span className="brand-mark">CR</span>
          <span className="brand-name">
            CYBER<span>RESCUE</span>
          </span>
        </Link>

        <div className="topbar-meta">
          <span className="live-dot" />
          AMAN TECHNOLOGIES
          <span className="meta-divider">/</span>
          CYBER ESCAPE CHALLENGE
        </div>
		<a className="leaderboard-link" href="/leaderboard">
  TOP 10 ↗
</a>
        <span className="classification">LEADERBOARD</span>
      </header>

      <section className="leaderboard-heading">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          PERFORMANCE CENTER
          <span className="eyebrow-code">/ RANKING 001</span>
        </div>

        <h1>
          HALL OF
          <br />
          <span>OPERATORS</span>
        </h1>

        <p>
          Classement des meilleurs opérateurs ayant réussi
          l'ensemble des missions de l'Operation Dark Trace.
        </p>
      </section>

      <section className="leaderboard-panel">
        <div className="leaderboard-panel-header">
          <div>
            <small>GLOBAL RANKING</small>
            <h2>TOP 10 OPERATORS</h2>
          </div>

          <span className="ranking-count">
            {loading ? '...' : `${players.length} / 10`}
          </span>
        </div>

        {loading && (
          <div className="leaderboard-message">
            Chargement du classement...
          </div>
        )}

        {error && (
          <div className="leaderboard-message leaderboard-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && players.length === 0 && (
          <div className="leaderboard-message">
            <strong>AUCUN RÉSULTAT DISPONIBLE</strong>
            <p>
              Aucun opérateur n'a encore terminé les cinq missions.
              Soyez le premier à apparaître dans le classement.
            </p>
          </div>
        )}

        {!loading && !error && players.length > 0 && (
          <div className="ranking-table-wrapper">
            <table className="ranking-table">
              <thead>
                <tr>
                  <th>RANG</th>
                  <th>OPÉRATEUR</th>
                  <th>SCORE</th>
                  <th>TEMPS</th>
                </tr>
              </thead>

              <tbody>
                {players.map((player) => (
                  <tr
                    key={player.pseudo}
                    className={player.rank <= 3 ? 'top-player' : ''}
                  >
                    <td>
                      <span className={`rank-number rank-${player.rank}`}>
                        {String(player.rank).padStart(2, '0')}
                      </span>
                    </td>

                    <td>
                      <strong className="player-pseudo">
                        {player.pseudo}
                      </strong>
                    </td>

                    <td>
                      <strong className="player-score">
                        {player.score.toLocaleString('fr-FR')}
                      </strong>
                      <span className="score-unit">PTS</span>
                    </td>

                    <td>
                      <span className="player-time">
                        {formatTime(player.elapsed_seconds)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="leaderboard-panel-footer">
          <span>SCORING SYSTEM / 1000 POINTS MAX</span>
          <span>BEST RESULT PER OPERATOR</span>
        </div>
      </section>

      <div className="leaderboard-actions">
        <Link className="button-primary leaderboard-button" href="/cyber-rescue">
          <span>RETOURNER À LA MISSION</span>
          <span className="button-arrow">→</span>
        </Link>
      </div>

      <footer className="app-footer">
        <span>CYBER RESCUE <b>V2.1</b></span>
        <span>SIMULATION PÉDAGOGIQUE · DONNÉES FICTIVES</span>
        <span>AMAN TECHNOLOGIES</span>
      </footer>
    </main>
  );
}
