/* Escena 3D: cielo, Tierra, superficie lunar y módulo de aterrizaje.
   state.d   0 → 1  descenso ligado al scroll
   state.in  0 → 1  avance de cámara de la escotilla                     */
import * as THREE from '../vendor/three.min.js';

let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/* ---------- ruido y relieve ---------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
};
const LX = 5.5, LZ = -34; /* posición del módulo */
const craters = [];
for (let i = 0; i < 150 && craters.length < 95; i++) {
  const r = 1.2 + Math.pow(rnd(), 3) * 17, x = (rnd() - .5) * 230, z = 14 - rnd() * 210;
  if (Math.hypot(x - LX, z - LZ) < r * 1.7 + 6) continue;
  craters.push([x, z, r]);
}
const height = (x, z) => {
  let h = (vnoise(x * .018, z * .018) - .5) * 5 + (vnoise(x * .07 + 9, z * .07) - .5) * 1.3 + (vnoise(x * .3, z * .3 + 5) - .5) * .28;
  for (const [cx, cz, r] of craters) {
    const q = Math.hypot(x - cx, z - cz) / r;
    if (q > 1.8) continue;
    h += q < 1 ? r * .2 * (q * q * q * 1.35 - 1) + r * .07 * smooth(.7, 1, q) : r * .14 * Math.pow(1 - (q - 1) / .8, 2.4);
  }
  const flat = smooth(16, 5, Math.hypot(x - LX, z - LZ));
  h = mix(h, .2, flat);
  return h - (x * x + Math.min(0, z) ** 2) / 2600; /* curvatura lunar */
};

function terrain(n) {
  const L = 190, pos = new Float32Array((n + 1) ** 2 * 3), uv = new Float32Array((n + 1) ** 2 * 2), idx = [];
  const w = u => Math.sign(u) * Math.pow(Math.abs(u), 1.8) * L;
  let k = 0, m = 0;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = w(i / n * 2 - 1), z = -8 + w(j / n * 2 - 1);
    pos[k++] = x; pos[k++] = height(x, z); pos[k++] = z;
    uv[m++] = x / 26; uv[m++] = z / 26;
    if (i < n && j < n) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function regolith(size) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), im = x.createImageData(size, size), d = im.data;
  for (let i = 0; i < size * size; i++) {
    const v = 118 + rnd() * 26; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  for (let i = 0; i < 120; i++) {
    const r = size * (.003 + Math.pow(rnd(), 4) * .06), px = rnd() * size, py = rnd() * size;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      const X = px + ox, Y = py + oy;
      if (X < -r * 2 || Y < -r * 2 || X > size + r * 2 || Y > size + r * 2) continue;
      const g = x.createRadialGradient(X, Y, 0, X, Y, r * 1.5);
      g.addColorStop(0, 'rgba(20,20,20,.75)'); g.addColorStop(.52, 'rgba(70,70,70,.6)');
      g.addColorStop(.68, 'rgba(235,235,235,.6)'); g.addColorStop(1, 'rgba(130,130,130,0)');
      x.fillStyle = g; x.beginPath(); x.arc(X, Y, r * 1.5, 0, 7); x.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

/* ---------- estrellas ---------- */
function stars(n, near, far, size) {
  const p = [], s = [], c = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, y = -.12 + rnd() * 1.1, r = near + rnd() * (far - near), q = Math.sqrt(Math.max(0, 1 - Math.min(1, y) ** 2));
    p.push(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r);
    s.push(size * (.45 + Math.pow(rnd(), 5) * 1.9), rnd() * 6.28);
    const w = rnd(); c.push(...(w < .2 ? [.78, .87, 1] : w > .92 ? [1, .92, .83] : [1, 1, 1]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('s', new THREE.Float32BufferAttribute(s, 2));
  g.setAttribute('c', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { t: { value: 0 }, f: { value: 1 }, px: { value: 1 } },
    vertexShader: `attribute vec2 s;attribute vec3 c;uniform float t,px;varying vec4 v;
      void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.,s.x*px);
      v=vec4(c,(.62+.38*sin(t*(.5+fract(s.y)*1.4)+s.y))*min(1.,.35+s.x*.42));}`,
    fragmentShader: `uniform float f;varying vec4 v;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v.rgb,v.a*f*smoothstep(.5,.12,d));}`,
  });
  return new THREE.Points(g, m);
}

/* ---------- Tierra ---------- */
function earth() {
  const m = new THREE.ShaderMaterial({
    transparent: true, uniforms: { t: { value: 0 }, f: { value: 1 }, sun: { value: new THREE.Vector3(-.78, .42, .46).normalize() } },
    vertexShader: `varying vec3 n,p;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float t,f;uniform vec3 sun;varying vec3 n,p;
      float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
      float N(vec3 q){vec3 i=floor(q),u=fract(q);u=u*u*(3.-2.*u);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),u.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),u.x),u.y),
        mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),u.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),u.x),u.y),u.z);}
      float F(vec3 q){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*N(q);q=q*2.07+3.1;a*=.5;}return s;}
      void main(){vec3 q=normalize(p);float land=smoothstep(.5,.56,F(q*2.1+4.));
        vec3 c=mix(vec3(.02,.09,.22),mix(vec3(.13,.17,.09),vec3(.33,.26,.17),F(q*5.)),land);
        c=mix(c,vec3(.85,.9,.95),smoothstep(.78,.9,abs(q.y)));
        vec3 w=q*vec3(2.6,5.2,2.6)+vec3(t*.012,0,0);float cl=smoothstep(.47,.74,F(w+F(w*1.4)*1.3));
        c=mix(c,vec3(.93,.96,1.),cl*.9);
        float l=dot(n,sun),day=smoothstep(-.08,.5,l);
        float rim=pow(1.-max(0.,n.z),3.);
        c=c*day*1.5+vec3(.2,.45,.95)*rim*smoothstep(-.15,.6,l)*.8;
        gl_FragColor=vec4(pow(c,vec3(.4545)),f);}`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m);
}

/* ---------- módulo lunar ---------- */
function lander(bump) {
  const g = new THREE.Group();
  const M = (color, rough = .7, metal = .15) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, flatShading: true });
  const foil = M(0x9c8558, .42, .35), grey = M(0xb9bec6, .55, .2), dark = M(0x23272e, .6, .3), white = M(0xe2e6ea, .6, .05);
  foil.bumpMap = bump; foil.bumpScale = 5;
  const add = (geo, mat, x = 0, y = 0, z = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const rod = (a, b, r, mat) => {
    const d = new THREE.Vector3().subVectors(b, a), m = add(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
    m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), o = Math.PI / 8;
  /* etapa de descenso */
  add(new THREE.CylinderGeometry(2.15, 2.15, 1.45, 8), foil, 0, 2.35, 0, o);
  add(new THREE.CylinderGeometry(2.2, 2.2, .1, 8), dark, 0, 3.12, 0, o);
  add(new THREE.CylinderGeometry(2.2, 2.2, .1, 8), dark, 0, 1.6, 0, o);
  add(new THREE.CylinderGeometry(.35, .85, 1, 20, 1, true), dark, 0, 1.1, 0).material.side = THREE.DoubleSide;
  /* patas */
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), s = Math.sin(a), P = (r, y, t = 0) => V(c * r - s * t, y, s * r + c * t);
    rod(P(2.15, 2.95), P(3.75, .22), .1, grey);
    rod(P(1.95, 1.7, .75), P(3.2, 1.12), .055, grey);
    rod(P(1.95, 1.7, -.75), P(3.2, 1.12), .055, grey);
    const f = P(3.8, .12); add(new THREE.CylinderGeometry(.5, .42, .14, 20), grey, f.x, f.y, f.z);
  }
  /* escalerilla */
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(.55, .045, .05), white, 0, 1.2 + i * .33, 2.25 - i * .03);
  for (const x of [-.29, .29]) rod(V(x, .95, 2.28), V(x, 3.05, 2.08), .03, white);
  /* etapa de ascenso */
  add(new THREE.CylinderGeometry(1.2, 1.45, 1.75, 8), white, 0, 4.1, 0, o);
  add(new THREE.BoxGeometry(1.7, 1.35, .9), grey, 0, 4, 1.05);
  add(new THREE.BoxGeometry(.8, 1.15, 1.7), grey, 1.35, 3.95, -.1);
  add(new THREE.BoxGeometry(.8, 1.15, 1.7), foil, -1.35, 3.95, -.1);
  add(new THREE.BoxGeometry(.62, .7, .06), dark, 0, 3.72, 1.52);
  for (const x of [-.56, .56]) { const w = add(new THREE.BoxGeometry(.4, .34, .06), dark, x, 4.38, 1.51); w.rotation.z = x > 0 ? .3 : -.3; }
  add(new THREE.CylinderGeometry(.48, .55, .4, 20), dark, 0, 5.15, 0);
  add(new THREE.TorusGeometry(.48, .05, 8, 24), grey, 0, 5.35, 0).rotation.x = Math.PI / 2;
  for (const [x, z] of [[1.45, 1.2], [-1.45, 1.2], [1.45, -1.2], [-1.45, -1.2]]) {
    add(new THREE.BoxGeometry(.2, .2, .2), grey, x, 4.55, z);
    for (const r of [[.2, 0], [0, .2]]) add(new THREE.ConeGeometry(.09, .2, 10), dark, x + Math.sign(x) * r[0], 4.55 + r[1], z);
  }
  rod(V(.9, 4.9, -.5), V(1.5, 5.75, -.6), .035, grey);
  const dish = add(new THREE.SphereGeometry(.45, 20, 8, 0, Math.PI * 2, 0, .95), white, 1.55, 5.7, -.55); dish.material.side = THREE.DoubleSide; dish.rotation.set(1.9, 0, -.5);
  rod(V(-.8, 4.9, -.4), V(-.95, 6.3, -.5), .02, grey);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0x8fb4ff }));
  lamp.position.set(-.95, 6.32, -.5); g.add(lamp); g.lamp = lamp;
  return g;
}

/* ---------- montaje ---------- */
export function createScene(canvas, state) {
  const small = Math.min(innerWidth, innerHeight) < 600;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !state.force });
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 2);
  gl.setPixelRatio(dpr);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  gl.setClearColor(0x04060b);

  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 900);
  const bump = regolith(small ? 512 : 1024);
  const soil = new THREE.MeshStandardMaterial({ color: 0xa3a6ab, roughness: 1, bumpMap: bump, bumpScale: 7 });
  const ground = new THREE.Mesh(terrain(small ? 190 : 280), soil); ground.receiveShadow = ground.castShadow = true;
  const far = stars(small ? 1100 : 2200, 420, 600, 1.9), near = stars(small ? 130 : 260, 60, 150, 1.15);
  const E = earth(), lm = lander(bump);
  lm.position.set(LX, height(LX, LZ), LZ); lm.rotation.y = -.42;
  const sun = new THREE.DirectionalLight(0xfff6ea, 4.6);
  sun.position.set(-70, 19, -46); sun.target.position.set(0, 0, -30); sun.castShadow = true;
  const S = sun.shadow; S.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); S.bias = -.0012; S.normalBias = .12;
  Object.assign(S.camera, { left: -60, right: 60, top: 42, bottom: -42, near: 1, far: 190 });
  const amb = new THREE.HemisphereLight(0x9db8e6, 0x20242b, .22);
  sc.add(ground, far, near, E, lm, sun, sun.target, amb);

  let W = 0, H = 0, wide = true;
  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w === W && h === H) return;
    W = w; H = h; wide = W / H > 1;
    gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    far.material.uniforms.px.value = near.material.uniforms.px.value = gl.getPixelRatio();
  };
  let d = 0, mx = 0, my = 0, last = 0, slow = 0, frames = 0;
  const a = new THREE.Vector3(), dir = new THREE.Vector3();

  const render = (ms) => {
    const t = ms / 1000, dt = Math.min(.05, t - last || .016); last = t;
    d += (state.d - d) * (state.still ? 1 : 1 - Math.exp(-dt * 9));
    mx += (state.mx - mx) * .05; my += (state.my - my) * .05;
    const k = smooth(0, 1, d), R = state.route === 'coheteria';
    /* descenso: la cámara baja, avanza y la mirada cae al suelo */
    if (R) { a.set(-13 + 3 * k, mix(3.4, 2, k), mix(-14, -20, k)); }
    else { a.set(mix(0, 1.5, k), mix(6.2, 2.3, k * k), mix(18, -6, k)); }
    a.z += (1 - state.in) * 7; a.x += mx * .9; a.y += -my * .5;
    cam.position.copy(a);
    const pitch = R ? mix(.15, -.1, k) : mix(wide ? .19 : .235, -.52, Math.pow(k, 1.35)), yaw = R ? .52 : 0;
    dir.set(Math.sin(yaw + mx * .03) * Math.cos(pitch), Math.sin(pitch - my * .015), -Math.cos(yaw + mx * .03) * Math.cos(pitch));
    cam.lookAt(a.add(dir));

    const fade = 1 - smooth(.1, .62, d);
    far.material.uniforms.f.value = near.material.uniforms.f.value = fade;
    far.material.uniforms.t.value = near.material.uniforms.t.value = E.material.uniforms.t.value = t;
    far.rotation.y = t * .0016;
    if (R) E.position.set(270, 118, -300); else E.position.set(wide ? 38 : 62, wide ? 176 : 214, -400);
    E.scale.setScalar(wide ? 17 : 15); E.rotation.y = t * .01 + 2.2; E.material.uniforms.f.value = fade;
    /* la superficie se aclara conforme nos acercamos */
    const lit = smooth(.3, 1, d) * (R ? .25 : 1);
    amb.intensity = mix(.22, 3.6, lit); sun.intensity = mix(4.6, 7, lit); gl.toneMappingExposure = mix(1, 1.7, lit);
    amb.color.setRGB(mix(.62, 1, lit), mix(.72, 1, lit), mix(.9, 1, lit));
    amb.groundColor.setRGB(mix(.12, .9, lit), mix(.14, .92, lit), mix(.17, .95, lit));
    lm.lamp.visible = state.still || t % 2.4 < .22;
    gl.render(sc, cam);
    /* si el equipo no llega, baja la resolución una vez */
    if (dt > .03) slow++;
    if (++frames === 90) { if (slow > 45 && dpr > 1) { dpr = 1; gl.setPixelRatio(1); W = 0; resize(); } frames = slow = 0; }
  };
  resize(); gl.shadowMap.needsUpdate = true; render(0);
  return { render, resize };
}
