// Tutorial pages: scripted games on a mini board built from the real board markup + CSS.
import { caption, chips, el, keycap, steps } from './tutorial.js';
import { t } from './i18n.js';

const ROWS = 6;
const COLS = 7;

function miniBoard(stage, bw = 215) {
  const wrap = el('div', 'board-wrap', stage);
  wrap.style.setProperty('--bw', `${bw}px`);
  const preview = el('div', 'preview', wrap, '<i class="disc"></i>');
  const board = el('div', 'board', wrap);
  board.style.borderRadius = '10px';
  const discs = el('div', 'discs', board);
  el('div', 'frame', board);
  const slots = Array.from({ length: ROWS * COLS }, () => el('div', 'slot', discs));
  let shown = [];
  return {
    // moves: list of columns, colours alternate red/yellow (or [col, colour] pairs)
    set(moves, { win = null, hover = null, turn = 'red' } = {}) {
      const grid = Array(ROWS * COLS).fill(null);
      const h = Array(COLS).fill(0);
      let last = -1;
      moves.forEach((m, k) => {
        const [c, colour] = Array.isArray(m) ? m : [m, k % 2 ? 'yellow' : 'red'];
        const r = ROWS - 1 - h[c]++;
        last = r * COLS + c;
        grid[last] = colour;
      });
      grid.forEach((colour, i) => {
        if (colour !== shown[i]) {
          slots[i].textContent = '';
          if (colour) {
            const d = el('i', `disc ${colour}`, slots[i]);
            if (i === last) {
              const r = Math.floor(i / COLS);
              d.classList.add('fall');
              d.style.setProperty('--from', `${(r + 1) * -122}%`);
              d.style.setProperty('--t', `${(0.12 + 0.18 * Math.sqrt(r + 1)).toFixed(2)}s`);
            }
          }
        }
        const d = slots[i].firstChild;
        if (d) {
          d.classList.toggle('last', i === last && !win);
          d.classList.toggle('win', !!win?.some(([r, c]) => r * COLS + c === i));
        }
      });
      shown = grid;
      board.classList.toggle('over', !!win);
      preview.classList.toggle('show', hover != null);
      preview.firstChild.className = `disc ${turn}`;
      if (hover != null) preview.style.setProperty('--col', hover);
    },
  };
}

// Each move: hover over the column, then drop.
function playMoves(stage, moves, win, end) {
  const b = miniBoard(stage);
  const cap = caption(stage);
  const d = [0.8];
  moves.forEach(() => d.push(0.45, 0.45));
  d.push(2.4);
  return steps(d, k => {
    const n = Math.floor(k / 2); // discs dropped
    const hovering = k % 2 === 1 && n < moves.length;
    const turn = n % 2 ? 'yellow' : 'red';
    b.set(moves.slice(0, n), { hover: hovering ? moves[n] : null, turn, win: k === d.length - 1 ? win : null });
    cap.set(k === d.length - 1 ? end : n < moves.length ? t('{name} to move', { name: turn === 'red' ? t('Red') : t('Yellow') }) : '');
  });
}

export const pages = [
  {
    title: t('Drop a disc'),
    text: t('Players take turns dropping a disc into one of the seven columns. It falls to the <b>lowest free space</b>. Line up <b>four in a row</b> to win.'),
    scene: stage => playMoves(stage, [3, 3, 2, 6, 4, 5, 1], [[5, 1], [5, 2], [5, 3], [5, 4]], t('Red wins!')),
  },
  {
    title: t('Any direction'),
    text: t('Four in a row counts <b>across, down or diagonally</b>. Watch for diagonals – they\'re the easiest to miss. If the board fills up first, it\'s a <b>draw</b>.'),
    scene: stage => playMoves(stage, [0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3], [[5, 0], [4, 1], [3, 2], [2, 3]], t('Diagonal – Red wins!')),
  },
  {
    title: t('Ways to play'),
    text: t('Play the <b>computer</b> on three levels, pass one device between <b>two players</b>, or play a friend <b>online</b>: create a room and share its 4-letter code or invite link, or use quick match.'),
    scene(stage) {
      stage.style.flexDirection = 'column';
      const c = chips(stage, [`🖥 ${t('vs Computer')}`, `👥 ${t('Same device')}`, `🌐 ${t('Online · room {code}', { code: 'K7QF' })}`]);
      const lv = chips(stage, [t('Easy'), t('Normal'), t('Hard')]);
      return steps([1.4, 0.7, 0.7, 1.4, 1.8], k => {
        c.set(k < 3 ? 0 : k === 3 ? 1 : 2);
        lv.set(k < 3 ? k : -1);
        lv.el.style.visibility = k < 3 ? '' : 'hidden';
      });
    },
  },
  {
    title: t('Keyboard'),
    text: t('<kbd>←</kbd> <kbd>→</kbd> pick a column, <kbd>Enter</kbd> or <kbd>↓</kbd> drops. Or press <kbd>1</kbd>–<kbd>7</kbd> to drop straight into a column. <kbd>?</kbd> opens this guide.'),
    scene(stage) {
      const b = miniBoard(stage);
      const key = keycap(stage);
      const script = [
        ['', [], 3], ['→', [], 4], ['→', [], 5], ['Enter', [5], null],
        ['', [5, 4], null], ['2', [5, 4, 1], null], ['', [5, 4, 1], null],
      ];
      return steps([0.8, 0.6, 0.6, 0.9, 0.9, 0.9, 1.4], k => {
        const [label, moves, hover] = script[k];
        b.set(moves, { hover, turn: 'red' });
        key.press(label);
      });
    },
  },
];
