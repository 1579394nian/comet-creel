// Keyboard + mouse state for the one game loop.

export class Input {
  constructor(canvas, view) {
    this.view = view;
    this.keys = new Set();
    this.actions = [];
    this.clicks = [];
    this.mouse = { x: view.w * 0.65, y: view.h * 0.4, down: false, pressed: false, released: false };

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (!e.repeat) this.actions.push(k === ' ' ? 'space' : k);
      this.keys.add(k === ' ' ? 'space' : k);
    });
    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k === ' ' ? 'space' : k);
    });
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (view.w / r.width),
        y: (e.clientY - r.top) * (view.h / r.height),
      };
    };
    canvas.addEventListener('mousemove', (e) => { Object.assign(this.mouse, pos(e)); });
    canvas.addEventListener('mousedown', (e) => {
      Object.assign(this.mouse, pos(e));
      this.mouse.down = true; this.mouse.pressed = true;
      this.clicks.push({ ...pos(e) });
    });
    window.addEventListener('mouseup', () => {
      if (this.mouse.down) this.mouse.released = true;
      this.mouse.down = false;
    });
  }

  held(...names) { return names.some((n) => this.keys.has(n)); }
  takeActions() { const a = this.actions; this.actions = []; return a; }
  takeClicks() { const c = this.clicks; this.clicks = []; return c; }
  endFrame() { this.mouse.pressed = false; this.mouse.released = false; }
}
