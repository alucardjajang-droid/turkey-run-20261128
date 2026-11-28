// Keyboard + mouse input. The game polls this; clicks are queued so a
// single press is never eaten by the frame loop.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set(); // keys pressed since last poll
    this.clicks = []; // {x, y} in canvas coordinates
    this.mouse = { x: 0, y: 0 };
    this.canvas = canvas;

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.key.toLowerCase());
      this.keys.add(e.key.toLowerCase());
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => { this.keys.clear(); });

    const toCanvas = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (canvas.width / r.width),
        y: (e.clientY - r.top) * (canvas.height / r.height),
      };
    };
    canvas.addEventListener('pointerdown', (e) => {
      const p = toCanvas(e);
      this.clicks.push(p);
      this.mouse = p;
    });
    canvas.addEventListener('pointermove', (e) => { this.mouse = toCanvas(e); });
  }

  down(...names) { return names.some((n) => this.keys.has(n)); }
  wasPressed(...names) { return names.some((n) => this.pressed.has(n)); }
  // Drain the pressed set after the frame has read it.
  endFrame() { this.pressed.clear(); }
  takeClicks() { const c = this.clicks; this.clicks = []; return c; }

  // Convenience: jump is Space / ArrowUp / W, duck is ArrowDown / S.
  get jumpHeld() { return this.down(' ', 'arrowup', 'w'); }
  get jumpPressed() { return this.wasPressed(' ', 'arrowup', 'w'); }
  get duckHeld() { return this.down('arrowdown', 's'); }
}
