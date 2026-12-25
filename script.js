const envelope = document.getElementById('envelope');
const scene = document.getElementById('scene');
const card = document.getElementById('card');
const intro = document.getElementById('intro');
const footerNote = document.getElementById('footerNote');
const sparkles = document.querySelector('.sparkles');
const hint = document.getElementById('hint');
let opened = false;

function openEnvelope() {
  if (opened) return;
  opened = true;

  // 1) Open the flap
  scene.classList.add('open');
  startSnow();
  hint.style.opacity = '0';

  // 2) Slide the card up out of the envelope (after flap begins opening)
  setTimeout(() => {
    scene.classList.add('card-out');
  }, 700);

  // 3) Fade the envelope and intro away
  setTimeout(() => {
    scene.classList.add('revealed');
    intro.classList.add('gone');
    footerNote.classList.add('gone');
    if (sparkles) sparkles.classList.add('gone');
  }, 2100);

  // 4) Move the card into the page and glide it to the center
  setTimeout(() => {
    const from = card.getBoundingClientRect();
    document.getElementById('page').appendChild(card);
    card.classList.add('final');
    card.setAttribute('aria-hidden', 'false');
    scene.hidden = intro.hidden = footerNote.hidden = true;

    const to = card.getBoundingClientRect();
    card.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` },
        { transform: 'none' }
      ],
      { duration: 900, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, 3000);
}

envelope.addEventListener('click', openEnvelope);
envelope.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openEnvelope();
  }
});

// Snow: starts when the envelope opens and piles up at the bottom
function startSnow() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const SIZE = 4;          // width of one pile column
  const MAX_PILE = 90;     // tallest the snow can get, in px
  let w, h, pile = [];
  const flakes = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const cols = Math.ceil(w / SIZE);
    pile = Array.from({ length: cols }, (_, i) => pile[i] || 0);
  }
  resize();
  window.addEventListener('resize', resize);

  const newFlake = () => ({
    x: Math.random() * w,
    y: -10,
    r: Math.random() < 0.8 ? 4 : 6,
    speed: 50 + Math.random() * 70,   // px per second
    phase: Math.random() * 6.28
  });

  let last = performance.now();
  let due = 0;
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    due += dt * w / 25;               // more flakes on wider screens
    while (due >= 1) { flakes.push(newFlake()); due--; }

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.y += f.speed * dt;
      f.x = (f.x + Math.sin(now / 700 + f.phase) * 20 * dt + w) % w;
      const col = Math.floor(f.x / SIZE);
      if (f.y + f.r >= h - pile[col]) {
        // land: raise this column and its neighbours so the pile stays smooth
        for (let n = -3; n <= 3; n++) {
          const c = col + n;
          if (c >= 0 && c < pile.length) pile[c] = Math.min(MAX_PILE, pile[c] + (4 - Math.abs(n)) * 0.35);
        }
        flakes.splice(i, 1);
      } else {
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.r, f.r);
      }
    }
    pile.forEach((p, i) => ctx.fillRect(i * SIZE, h - Math.round(p / SIZE) * SIZE, SIZE, Math.round(p / SIZE) * SIZE));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
