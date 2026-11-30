// Retro effects for newcomergames.com: the dithered fog shader and image dithering.
window.FX = (function () {
  var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hex(c) {
    c = c.replace('#', '');
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
  }

  // Ordered-dither an <img> into a canvas using a small palette, drawn at
  // 1/px resolution and scaled back up with crisp pixels.
  function ditherImage(img, palette, px, spread, gain) {
    gain = gain || 1;
    px = px || 3; spread = spread == null ? 48 : spread;
    var pal = palette.map(hex);
    var w = Math.max(1, Math.round(img.naturalWidth / px)), h = Math.max(1, Math.round(img.naturalHeight / px));
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h), a = d.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4, n = (BAYER4[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * spread;
      var r = a[i] * gain + n, gg = a[i + 1] * gain + n, b = a[i + 2] * gain + n, best = 0, bd = 1e9;
      for (var k = 0; k < pal.length; k++) {
        var dr = r - pal[k][0], dg = gg - pal[k][1], db = b - pal[k][2];
        var dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (dd < bd) { bd = dd; best = k; }
      }
      a[i] = pal[best][0]; a[i + 1] = pal[best][1]; a[i + 2] = pal[best][2]; a[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    c.style.imageRendering = 'pixelated';
    c.style.width = '100%'; c.style.height = '100%'; c.style.objectFit = 'cover'; c.style.display = 'block';
    return c;
  }

  // Replace every <img data-dither="#hex,#hex,..."> with a dithered canvas.
  function ditherAll() {
    document.querySelectorAll('img[data-dither]').forEach(function (img) {
      function go() {
        var cv = ditherImage(img, img.getAttribute('data-dither').split(','), +img.getAttribute('data-px') || 3, null, +img.getAttribute('data-gain') || 1);
        cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', img.alt);
        cv.className = img.className;
        img.replaceWith(cv);
      }
      var safe = window.safeSrc ? window.safeSrc(img.getAttribute('src')) : img.src;
      if (safe !== img.getAttribute('src')) { img.addEventListener('load', go, { once: true }); img.src = safe; return; }
      if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go);
    });
  }

  // A tileable Bayer dither ramp as a data URL: fades color a -> b over `steps` bands.
  function ditherRamp(a, b, height, px) {
    px = px || 3; var A = hex(a), B = hex(b);
    var h = Math.round(height / px), w = 4;
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'), d = g.createImageData(w, h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var t = y / (h - 1), on = t * 16 > BAYER4[(y % 4) * 4 + x];
      var col = on ? B : A, i = (y * w + x) * 4;
      d.data[i] = col[0]; d.data[i + 1] = col[1]; d.data[i + 2] = col[2]; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    var big = document.createElement('canvas'); big.width = w * px; big.height = h * px;
    var bg = big.getContext('2d'); bg.imageSmoothingEnabled = false; bg.drawImage(c, 0, 0, w * px, h * px);
    return big.toDataURL();
  }

  // Full-screen WebGL background drawn at low resolution. `frag` gets uRes, uTime.
  function shader(canvas, frag, scale, uniforms) {
    var gl = canvas.getContext('webgl');
    if (!gl) return;
    scale = scale || 0.25;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform vec2 uRes;uniform float uTime;' + frag));
    gl.linkProgram(p); gl.useProgram(p);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(p, 'uRes'), uTime = gl.getUniformLocation(p, 'uTime');
    Object.keys(uniforms || {}).forEach(function (k) { gl.uniform3fv(gl.getUniformLocation(p, k), uniforms[k]); });
    canvas.style.imageRendering = 'pixelated';
    function size() { canvas.width = Math.ceil(innerWidth * scale); canvas.height = Math.ceil(innerHeight * scale); gl.viewport(0, 0, canvas.width, canvas.height); }
    size(); addEventListener('resize', size);
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now();
    function frame(now) {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // The game's swirling felt background (from Diglot's Hand swirl.ts).
  var SWIRL = 'uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;void main(){' +
    'vec2 uv=(gl_FragCoord.xy-0.5*uRes)/min(uRes.x,uRes.y);float r=length(uv);' +
    'float ang=atan(uv.y,uv.x)+uTime*0.06-r*2.4;vec2 q=vec2(cos(ang),sin(ang))*r*5.0;' +
    'for(int i=0;i<5;i++){q+=0.55*vec2(sin(q.y*0.9+uTime*0.31),cos(q.x*0.85-uTime*0.27));}' +
    'float v=0.5+0.5*sin(q.x+q.y);float w=0.5+0.5*sin(length(q)*0.8-uTime*0.35);' +
    'vec3 col=mix(uA,uB,smoothstep(0.15,0.85,v));col=mix(col,uC,smoothstep(0.6,0.98,w)*0.65);' +
    'col*=1.0-0.2*smoothstep(0.35,1.1,r);col=pow(col,vec3(0.78))*1.22;gl_FragColor=vec4(col,1.0);}';

  // Slow fog quantised with a 4x4 Bayer matrix into 3 colors.
  var DITHER_FOG = 'uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;' +
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}' +
    'float bayer(vec2 p){int x=int(mod(p.x,4.)),y=int(mod(p.y,4.));int i=y*4+x;float b=0.;' +
    'if(i==0)b=0.;if(i==1)b=8.;if(i==2)b=2.;if(i==3)b=10.;if(i==4)b=12.;if(i==5)b=4.;if(i==6)b=14.;if(i==7)b=6.;' +
    'if(i==8)b=3.;if(i==9)b=11.;if(i==10)b=1.;if(i==11)b=9.;if(i==12)b=15.;if(i==13)b=7.;if(i==14)b=13.;if(i==15)b=5.;return b/16.;}' +
    'void main(){vec2 uv=gl_FragCoord.xy/uRes.y;float t=uTime*0.05;' +
    'float n=noise(uv*3.+vec2(t,t*.6))*.6+noise(uv*7.-vec2(t*1.3,0.))*.3+noise(uv*15.)*.1;' +
    'n=n*(0.35+0.85*(1.-gl_FragCoord.y/uRes.y));' +
    'float v=n*2.+bayer(gl_FragCoord.xy)-.5;vec3 c=v<.8?uA:(v<1.6?uB:uC);gl_FragColor=vec4(c,1.);}';

  return { ditherImage: ditherImage, ditherAll: ditherAll, ditherRamp: ditherRamp, shader: shader, SWIRL: SWIRL, DITHER_FOG: DITHER_FOG };
})();
