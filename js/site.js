// Shared page effects: the red dithered fog behind every page, CRT scanlines,
// and dithering for any <img data-dither="#hex,...">. Needs fx.js first.
(function () {
  var fog = document.createElement('canvas');
  fog.id = 'fog';
  fog.setAttribute('aria-hidden', 'true');
  var scan = document.createElement('div');
  scan.className = 'scan';
  scan.setAttribute('aria-hidden', 'true');
  document.body.prepend(fog, scan);
  if (!window.FX) return;
  FX.shader(fog, FX.DITHER_FOG, 0.2, { uA: [0.043, 0.02, 0.027], uB: [0.14, 0.03, 0.035], uC: [0.3, 0.06, 0.05] });
  FX.ditherAll();
})();
