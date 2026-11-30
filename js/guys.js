// Little axe guys that wander along "floors" (any element with [data-floor]).
// Sprites: 32x32 cells. Click a guy to hit him.
(function () {
  var BASE = (document.currentScript && document.currentScript.src.replace(/js\/guys\.js.*$/, '')) || '/';
  var DIR = BASE + 'images/sprites/';
  var SHEETS = {
    idle:   { src: 'sheet-e-192x32.png',  w: 192, h: 32,  frames: 6,  rows: false, fps: 8 },
    walk:   { src: 'sheet-c-512x128.png', w: 512, h: 128, frames: 16, rows: true,  fps: 16 },
    attack: { src: 'sheet-d-128x128.png', w: 128, h: 128, frames: 4,  rows: true,  fps: 10 },
    hurt:   { src: 'sheet-b-128x128.png', w: 128, h: 128, frames: 4,  rows: true,  fps: 12 },
    death:  { src: 'sheet-a-384x32.png',  w: 384, h: 32,  frames: 12, rows: false, fps: 12 }
  };
  var FEET = 20; // pixel row of the feet inside a 32px cell

  function Guy(floor, scale) {
    this.floor = floor;
    this.s = scale;
    this.el = document.createElement('div');
    this.el.className = 'guy';
    var st = this.el.style;
    st.position = 'absolute';
    st.width = st.height = 32 * scale + 'px';
    st.top = -FEET * scale + 'px';
    st.imageRendering = 'pixelated';
    st.cursor = 'pointer';
    st.zIndex = 5;
    st.pointerEvents = 'auto';
    floor.appendChild(this.el);
    this.x = Math.random() * Math.max(1, floor.clientWidth - 32 * scale);
    this.dir = Math.random() < 0.5 ? 1 : -1;
    this.speed = (18 + Math.random() * 16) * scale / 3;
    this.set('idle');
    var self = this;
    this.el.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); self.hit(); });
  }

  Guy.prototype.set = function (state) {
    this.state = state;
    this.t = 0;
    this.timer = state === 'idle' ? 1 + Math.random() * 2.5 : state === 'walk' ? 1.5 + Math.random() * 4 : 0;
    var sh = SHEETS[state];
    this.el.style.backgroundImage = 'url(' + DIR + sh.src + ')';
    this.el.style.backgroundSize = sh.w * this.s + 'px ' + sh.h * this.s + 'px';
  };

  Guy.prototype.hit = function () {
    if (this.state === 'death') return;
    this.hp = (this.hp || 2) - 1;
    this.set(this.hp <= 0 ? 'death' : 'hurt');
  };

  Guy.prototype.update = function (dt) {
    var sh = SHEETS[this.state];
    this.t += dt;
    var f = Math.floor(this.t * sh.fps);
    var once = this.state === 'attack' || this.state === 'hurt' || this.state === 'death';
    if (once && f >= sh.frames) {
      if (this.state === 'death') {
        if (this.t > sh.frames / sh.fps + 2.5) { this.hp = 2; this.x = Math.random() * (this.floor.clientWidth - 32 * this.s); this.set('idle'); }
        f = sh.frames - 1;
      } else { this.set('idle'); f = 0; }
    }
    f = f % sh.frames;

    var max = Math.max(0, this.floor.clientWidth - 32 * this.s);
    if (this.state === 'walk') {
      this.x += this.dir * this.speed * dt;
      if (this.x < 0) { this.x = 0; this.dir = 1; }
      if (this.x > max) { this.x = max; this.dir = -1; }
    }
    this.x = Math.min(Math.max(this.x, 0), max);
    if (this.timer) {
      this.timer -= dt;
      if (this.timer <= 0) {
        if (this.state === 'idle') {
          var r = Math.random();
          if (r < 0.2) this.set('attack');
          else { if (Math.random() < 0.4) this.dir *= -1; this.set('walk'); }
        } else this.set('idle');
      }
    }

    // Rows: 0 = facing right, 1 = facing left. Single-row sheets get mirrored.
    var row = sh.rows ? (this.dir > 0 ? 0 : 1) : 0;
    var flip = !sh.rows && this.dir < 0 ? -1 : 1;
    var c = 32 * this.s;
    this.el.style.backgroundPosition = (-f * c) + 'px ' + (-row * c) + 'px';
    this.el.style.transform = 'translateX(' + Math.round(this.x) + 'px) scaleX(' + flip + ')';
  };

  var guys = [];
  function mount() {
    document.querySelectorAll('[data-floor]').forEach(function (floor) {
      if (getComputedStyle(floor).position === 'static') floor.style.position = 'relative';
      var n = +floor.getAttribute('data-floor') || 1;
      var scale = +floor.getAttribute('data-scale') || 3;
      for (var i = 0; i < n; i++) guys.push(new Guy(floor, scale));
    });
    var last = performance.now();
    function tick(now) {
      var dt = Math.min(0.1, (now - last) / 1000); last = now;
      for (var i = 0; i < guys.length; i++) guys[i].update(dt);
      requestAnimationFrame(tick);
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(tick);
    else guys.forEach(function (g) { g.update(0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
