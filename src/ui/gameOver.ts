import { MAX_MULTIPLIER } from '../sim/combo';

/** Best scores by map id. (`zarch.best.v1` held one score for every map and any rules; it is no longer read.) */
const BEST_KEY = 'zarch.best.v2';

function loadAll(): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Best score on `mapId` in this browser; 0 when storage is empty or unavailable. */
export function loadBest(mapId: string): number {
  const best = loadAll()[mapId];
  return typeof best === 'number' && Number.isFinite(best) && best > 0 ? best : 0;
}

/** Records `score` if it beats the stored best on `mapId`; returns whether it did. */
export function recordScore(mapId: string, score: number): boolean {
  if (score <= loadBest(mapId)) return false;
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify({ ...loadAll(), [mapId]: score }));
  } catch {
    // Storage unavailable: the best score just won't persist.
  }
  return true;
}

/** Why a game or race can't set a record: a debug aid, rules changed in the settings, or Demo mode. */
export type Unranked = 'debug' | 'rules' | 'demo';

/** What the end screens say about it. */
export const UNRANKED_NOTE: Readonly<Record<Unranked, string>> = {
  debug: 'Not recorded: debug aids were used',
  rules: 'Not recorded: played with changed rules',
  demo: 'Not recorded: flown by the computer',
};

export interface GameOverStats {
  /** What ended the game: the virus took over, the villages fell, or the last craft was lost. */
  reason: 'virus' | 'buildings' | 'lives';
  score: number;
  wave: number;
  infected: number;
  /** The longest kill chain of the game. */
  bestChain: number;
  mapId: string;
  /** Set when the game can't count for the best score. */
  unranked: Unranked | null;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** The end screen, shown when the virus takes over, the villages fall or the last life is lost. */
export class GameOverScreen {
  private readonly stats = el('div', 'gameover-stats');
  private readonly best = el('p', 'gameover-best');
  private readonly reason = el('p', 'gameover-reason');

  constructor(
    private readonly root: HTMLElement,
    handlers: { onPlayAgain: () => void; onTitle: () => void },
  ) {
    const panel = el('div', 'panel gameover');
    const again = el('button', 'fly', 'PLAY AGAIN ▸');
    again.addEventListener('click', handlers.onPlayAgain);
    const title = el('button', 'reset', 'Title screen');
    title.addEventListener('click', handlers.onTitle);
    const buttons = el('div', 'gameover-buttons');
    buttons.append(again, title);
    panel.append(el('h1', undefined, 'GAME OVER'), this.reason, this.stats, this.best, buttons);
    root.append(panel);
    this.hide();
  }

  show({ reason, score, wave, infected, bestChain, mapId, unranked }: GameOverStats, newBest: boolean): void {
    this.reason.textContent =
      reason === 'virus' ? 'The virus has taken over the land.'
      : reason === 'buildings' ? 'The virus has taken every village.'
      : 'Your last craft has been destroyed.';
    this.stats.replaceChildren(
      ...[
        ['SCORE', String(score)],
        ['WAVE', String(wave)],
        ['INFECTED', `${(infected * 100).toFixed(0)}%`],
        ['BEST CHAIN', bestChain >= 2 ? `×${Math.min(bestChain, MAX_MULTIPLIER)} (${bestChain} kills)` : '—'],
      ].map(([label, value]) => {
        const row = el('div', 'gameover-row');
        row.append(el('span', 'hud-label', label), el('span', 'gameover-value', value));
        return row;
      }),
    );
    this.best.textContent = newBest ? 'NEW BEST SCORE!' : unranked ? UNRANKED_NOTE[unranked] : `Best on this map: ${loadBest(mapId)}`;
    this.best.classList.toggle('new', newBest);
    this.root.classList.remove('hidden');
  }

  hide(): void {
    this.root.classList.add('hidden');
  }
}
