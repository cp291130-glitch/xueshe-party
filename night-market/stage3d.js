/* 夜市鬧場王：大螢幕 3D 舞台（原創角色與場景，需要 three.js r149）
   用法：const v = createStage(canvas)；v.go('場景', 參數)；v.crowd([{id,n,t}]) */
window.createStage = canvas => {
  const T = THREE, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if ('legacyMode' in T.ColorManagement) T.ColorManagement.legacyMode = false; else T.ColorManagement.enabled = true;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.25;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 120);
  S.fog = new T.Fog('#5a1f5e', 22, 60);
  let pr = Math.min(devicePixelRatio || 1, 1.5), W = 0, H = 0;

  /* ---- 工具 ---- */
  const mats = {}, M = (c, o) => mats[c + JSON.stringify(o || '')] ??= new T.MeshStandardMaterial({ color: c, roughness: .55, ...o });
  const glow = (c, i = 1.4) => M(c, { emissive: c, emissiveIntensity: i });
  const mesh = (g, m, x = 0, y = 0, z = 0, p, sh = 1) => { const o = new T.Mesh(g, typeof m == 'string' ? M(m) : m); o.position.set(x, y, z); if (sh) { o.castShadow = true; o.receiveShadow = true } p?.add(o); return o };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d), sph = (r, a = 28, b = 20) => new T.SphereGeometry(r, a, b), cyl = (a, b, h, n = 28, open) => new T.CylinderGeometry(a, b, h, n, 1, !!open);
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p?.add(g); return g };
  const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k, INK = '#2b0f2e';
  const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t };

  /* ---- 天空、燈光、地面 ---- */
  S.background = tex(16, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#2a1046'); l.addColorStop(.55, '#6d2566'); l.addColorStop(1, '#ff7a5a'); g.fillStyle = l; g.fillRect(0, 0, w, h) });
  S.add(new T.HemisphereLight('#ffd9c4', '#6a2a6a', .75));
  const sun = new T.DirectionalLight('#fff0d6', 1.5); sun.position.set(-7, 13, 10); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 12, bottom: -8, far: 40 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .03; S.add(sun);
  const warm = new T.PointLight('#ffb35c', 1.1, 26); warm.position.set(0, 6, -3); S.add(warm);
  const red = new T.PointLight('#ff2a2a', 0, 30); red.position.set(0, 5, 6); S.add(red);
  const ground = mesh(new T.CircleGeometry(60, 48), new T.MeshStandardMaterial({ roughness: .9, map: (() => { const t = tex(256, 256, (g, w) => { g.fillStyle = '#c9505a'; g.fillRect(0, 0, w, w); g.fillStyle = '#bb4555'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = '#a63a50'; g.lineWidth = 5; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128) }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(34, 34); return t })() }), 0, 0, 0, S);
  ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
  /* 圓形舞台與跑馬燈 */
  mesh(cyl(4.3, 4.6, .4, 56), '#fff1df', 0, .2, 0, S); mesh(cyl(4.05, 4.05, .04, 56), '#ff7d5c', 0, .42, 0, S); mesh(cyl(2.9, 2.9, .05, 56), '#ff9470', 0, .43, 0, S);
  const bulbs = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; bulbs.push(mesh(sph(.09, 10, 8), new T.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffc04a' }), Math.cos(a) * 4.5, .26, Math.sin(a) * 4.5, S, 0)) }

  /* ---- 食物與道具 ---- */
  const food = {
    tofu() { const g = grp(); const b = mesh(box(1.3, .95, 1.3), '#d98a35', 0, 0, 0, g); mesh(box(1.34, .16, 1.34), '#f4be66', 0, .45, 0, g); for (const [x, z, r] of [[-.25, .1, .5], [.25, -.2, .5], [.1, .4, .5]]) { const s = mesh(box(.5, .03, .07), '#a35a18', x, .54, z, g, 0); s.rotation.y = r } b.castShadow = true; return g },
    tea() { const g = grp(); mesh(cyl(.56, .42, 1.35), M('#e6b88c', { roughness: .25 }), 0, 0, 0, g); mesh(cyl(.6, .6, .1), '#fff7ee', 0, .72, 0, g); const s = mesh(cyl(.07, .07, 1.2, 12), '#ff5f4a', .16, 1.15, 0, g); s.rotation.z = -.16; for (let i = 0; i < 22; i++) { const a = i * 2.4, y = -.55 + (i % 4) * .13, r = .43 + (y + .67) * .1; mesh(sph(.095, 10, 8), INK, Math.cos(a) * r, y, Math.sin(a) * r, g, 0) } mesh(cyl(.525, .475, .42, 28, 1), M('#ff5f4a', { side: T.DoubleSide }), 0, .18, 0, g); return g },
    ball() { const g = grp(); const b = mesh(sph(.72), M('#c98472', { roughness: .35 }), 0, 0, 0, g); b.scale.y = .93; return g },
    corn() { const g = grp(); const c = mesh(sph(.48), '#e0a21e', 0, .12, 0, g); c.scale.y = 1.95; const k = new T.InstancedMesh(sph(.105, 8, 6), M('#ffd24d'), 154), m = new T.Matrix4(); let n = 0; for (let r = 0; r < 11; r++) { const y = -.62 + r * .145, w = .48 * Math.sqrt(Math.max(.05, 1 - (y / .94) ** 2)); for (let i = 0; i < 14; i++) { const a = (i + r % 2 * .5) / 14 * Math.PI * 2; m.makeTranslation(Math.cos(a) * w, y + .12, Math.sin(a) * w); k.setMatrixAt(n++, m) } } g.add(k); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4, l = mesh(sph(.42, 14, 10), '#3fa35c', Math.cos(a) * .36, -.55, Math.sin(a) * .36, g); l.scale.set(.75, 1.6, .28); l.rotation.set(0, -a + Math.PI / 2, 0); l.rotateX(.3) } return g },
    saus() { const g = grp(); const b = mesh(new T.CapsuleGeometry(.36, 1.15, 8, 22), M('#d8432f', { roughness: .3 }), 0, .25, 0, g); mesh(cyl(.06, .06, 1.1, 10), '#e0bd86', 0, -.95, 0, g); for (let i = 0; i < 4; i++) { const s = mesh(new T.TorusGeometry(.35, .035, 6, 24), '#8c1f24', 0, -.2 + i * .3, 0, g, 0); s.rotation.set(Math.PI / 2, .35, 0) } return g },
    cake() { const g = grp(); mesh(cyl(.86, .82, .46, 36), '#c9782e', 0, 0, 0, g); mesh(new T.TorusGeometry(.72, .16, 12, 36), '#f0b259', 0, .2, 0, g).rotation.x = Math.PI / 2; mesh(cyl(.6, .6, .06, 32), '#a85f22', 0, .24, 0, g); for (let i = 0; i < 3; i++) { const l = mesh(sph(.1, 10, 8), '#6b2418', (i - 1) * .26, .29, .05, g, 0); l.scale.y = .6 } return g },
    clock() { const g = grp(); mesh(cyl(.9, .9, .32, 40), INK, 0, 0, 0, g).rotation.x = Math.PI / 2; mesh(cyl(.75, .75, .34, 40), '#fff7ee', 0, 0, .01, g).rotation.x = Math.PI / 2; mesh(cyl(.13, .13, .3, 16), '#ffc93f', 0, 1.02, 0, g); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(box(.06, .14, .03), INK, Math.sin(a) * .62, Math.cos(a) * .62, .19, g, 0).rotation.z = -a } const h = grp(g, 0, 0, .21); mesh(box(.08, .56, .04), '#ff5f4a', 0, .25, 0, h); mesh(sph(.09, 12, 8), '#ff5f4a', 0, 0, 0, h); g.userData.hand = h; return g },
    cam() { const g = grp(); mesh(box(1.75, 1.1, .6), INK, 0, 0, 0, g); mesh(box(.65, .28, .5), INK, 0, .66, 0, g); mesh(cyl(.44, .48, .5, 32), '#bfa3f7', 0, 0, .4, g).rotation.x = Math.PI / 2; mesh(sph(.32, 24, 16), M('#3c2288', { roughness: .1 }), 0, 0, .56, g).scale.z = .45; mesh(sph(.1, 12, 8), glow('#e8f05c'), .62, .36, .31, g, 0); return g },
    chive() { const g = grp(); for (let i = 0; i < 3; i++) { const l = mesh(sph(.34, 12, 8), '#3fa35c', (i - 1) * .3, i == 1 ? .25 : 0, 0, g); l.scale.set(.8, 1, .22) } mesh(cyl(.05, .05, .7, 8), '#2f8f4e', 0, -.4, 0, g); return g }
  };

  /* ---- 角色 ---- */
  const face = (g, y, z, s = 1) => { const f = grp(g, 0, y, z); f.scale.setScalar(s); const eye = x => { const e = grp(f, x, 0, 0); mesh(sph(.13, 16, 12), M(INK, { roughness: .2 }), 0, 0, 0, e, 0).scale.z = .6; mesh(sph(.042, 8, 6), glow('#ffffff', .8), .035, .05, .07, e, 0); return e }; const L = eye(-.32), Rr = eye(.32); const smile = mesh(new T.CircleGeometry(.2, 20, Math.PI, Math.PI), M(INK, { side: T.DoubleSide }), 0, -.16, .05, f, 0), sad = mesh(new T.TorusGeometry(.16, .04, 8, 18, Math.PI), INK, 0, -.42, .04, f, 0); sad.visible = false; return { L, R: Rr, smile, sad } };
  const limbs = (g, c, r, y, foot) => { const a = [-1, 1].map(s => { const p = grp(g, s * r, y, 0); mesh(new T.CapsuleGeometry(.1, .5, 4, 10), c, s * .22, -.22, .05, p).rotation.z = s * .7; mesh(sph(.16, 14, 10), '#fff7ee', s * .43, -.42, .08, p); return p }); [-1, 1].forEach(s => { const f = mesh(sph(.24, 16, 12), foot, s * .4, .13, .12, g); f.scale.set(1, .62, 1.4) }); return a };
  const pomG = new T.LatheGeometry([[0, 0], [.55, .04], [.98, .32], [1.08, .75], [.92, 1.25], [.6, 1.72], [.3, 2.02], [0, 2.12]].map(p => new T.Vector2(...p)).reduce((o, p, i, a) => { if (!i) return new T.SplineCurve(a).getPoints(28).map(v => new T.Vector2(Math.max(0, v.x), v.y)); return o }, null), 40);
  const actor = t => {
    const g = grp(S), b = grp(g, 0, .12, 0); let f;
    if (t == 0) { mesh(pomG, '#dbe64a', 0, 0, 0, b); mesh(cyl(.05, .07, .35, 10), '#2f7a42', 0, 2.2, 0, b); const l = mesh(sph(.4, 18, 12), '#2f8f4e', .36, 2.36, 0, b); l.scale.set(1.15, .22, .6); l.rotation.z = .35; f = face(b, 1.0, 1.1) }
    else { const m = mesh(sph(1.06, 36, 26), '#b79bf2', 0, 1, 0, b); m.scale.set(1.04, .95, 1); const h = mesh(new T.TorusGeometry(.93, .12, 12, 40), '#ff5f4a', 0, 1.5, 0, b); h.rotation.x = Math.PI / 2; mesh(sph(.15, 14, 10), '#ff5f4a', .2, 1.5, -1, b); f = face(b, 1.12, 1.0) }
    const arms = limbs(b, t ? '#9b7be0' : '#c9d63a', 1, 1, t ? '#6a48b8' : '#8fa024'); g.userData = { b, f, arms, t, mood: 'idle', ph: rnd(0, 6), jump: 0 }; return g
  };
  const uncle = (() => { const g = grp(S), b = grp(g, 0, .1, 0);[-.28, .28].forEach(x => { mesh(cyl(.09, .09, .6, 10), INK, x, .32, 0, b); mesh(sph(.2, 14, 10), '#ff5f4a', x, .06, .1, b).scale.set(1, .55, 1.5) });
    const vest = tex(128, 128, (c, w) => { c.fillStyle = '#1f8a8a'; c.fillRect(0, 0, w, w); c.strokeStyle = '#8fe0d2'; c.lineWidth = 7; for (let i = 16; i < 128; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.moveTo(0, i); c.lineTo(128, i); c.stroke() } });
    mesh(new T.CapsuleGeometry(.52, .5, 8, 26), new T.MeshStandardMaterial({ map: vest, roughness: .8 }), 0, 1.15, 0, b); const h = grp(b, 0, 2.25, 0);
    const pts = [[.36, -.6], [.42, -.2], [.62, .35], [.95, .85], [1, .9], [.88, .86], [.5, .3]].map(p => new T.Vector2(...p)); const horn = mesh(new T.LatheGeometry(pts, 40), M('#ffc93f', { side: T.DoubleSide, roughness: .4 }), 0, 0, 0, h); horn.rotation.z = -Math.PI / 2 + .25; mesh(cyl(.4, .4, .3, 26), INK, -.68, -.17, 0, h).rotation.z = -Math.PI / 2 + .25; mesh(sph(.24, 16, 12), glow('#ff5f4a', .5), .42, .1, 0, h);
    [-.14, .24].forEach(x => { mesh(sph(.085, 12, 10), INK, x, .2, .5 + x * .28, h, 0) }); const mo = [-1, 1].map(s => { const m = mesh(new T.CapsuleGeometry(.065, .2, 4, 8), INK, .05 + s * .13, -.06, .53 + s * .04, h, 0); m.rotation.z = Math.PI / 2 + s * .3; return m });
    const arms = [-1, 1].map(s => { const p = grp(b, s * .5, 1.5, 0); mesh(new T.CapsuleGeometry(.09, .55, 4, 10), '#1f8a8a', s * .24, -.24, .05, p).rotation.z = s * .7; mesh(sph(.15, 12, 10), '#fff7ee', s * .47, -.46, .08, p); return p }); g.userData = { b, h, arms, mo }; return g })();
  const boss = (() => { const g = grp(S), b = grp(g); mesh(new T.CapsuleGeometry(.85, .9, 8, 28), '#fff7ee', 0, 1.1, 0, b); mesh(box(1.15, 1.3, .2), '#2f8f4e', 0, 1.05, .78, b); mesh(sph(.78, 32, 24), '#f2b48a', 0, 2.75, 0, b); const hair = mesh(new T.SphereGeometry(.83, 32, 20, 0, Math.PI * 2, 0, 1.75), '#3a2030', 0, 2.8, -.07, b); hair.rotation.x = -.62; const band = mesh(new T.TorusGeometry(.79, .1, 10, 36), '#e8f05c', 0, 3.02, 0, b); band.rotation.x = Math.PI / 2 - .08; [-.27, .27].forEach(x => { mesh(sph(.1, 12, 10), INK, x, 2.76, .73, b, 0); const e = mesh(box(.32, .08, .08), INK, x, 2.93, .76, b, 0); e.rotation.z = x > 0 ? .4 : -.4 }); mesh(new T.TorusGeometry(.17, .045, 8, 16, Math.PI), INK, 0, 2.38, .72, b, 0); [-1, 1].forEach(s => { mesh(new T.CapsuleGeometry(.2, .7, 6, 12), '#fff7ee', s * 1, 1.35, .2, b).rotation.z = s * .5; mesh(sph(.21, 14, 10), '#f2b48a', s * 1.25, .9, .3, b) }); g.userData = { b }; return g })();
  const A = [actor(0), actor(1)];

  /* ---- 街景：攤位、燈籠、遠方樓房 ---- */
  const stall = (x, z, ry, c, k) => { const g = grp(S, x, 0, z); g.rotation.y = ry; mesh(box(3.4, 1.05, 1.3), c, 0, .55, 0, g); mesh(box(3.6, .12, 1.5), '#fff1df', 0, 1.12, 0, g); mesh(box(3.3, 2.1, .1), '#6b2350', 0, 2.1, -.7, g);[-1.6, 1.6].forEach(p => mesh(cyl(.06, .06, 2.6, 8), INK, p, 2.1, .55, g)); for (let i = 0; i < 6; i++) { const a = mesh(box(.6, .07, 1.7), i % 2 ? '#fff7ee' : c, -1.5 + i * .6, 3.35, .25, g); a.rotation.x = .32; mesh(cyl(.3, .3, .07, 16, 0), i % 2 ? '#fff7ee' : c, -1.5 + i * .6, 3.08, 1.06, g).rotation.x = Math.PI / 2 }[-1, 0, 1].forEach((i, j) => { const f = food[k[j]](); f.scale.setScalar(.42); f.position.set(i * 1.05, 1.55, .1); g.add(f) }); mesh(box(2.4, .1, .1), glow('#ffd58a', 1.1), 0, 2.95, .1, g, 0) };
  stall(-8.2, -3.2, .75, '#1f8a8a', ['tea', 'tea', 'corn']); stall(8.2, -3.2, -.75, '#ffb02e', ['corn', 'saus', 'tofu']); stall(-4.6, -7.4, .3, '#e2442f', ['saus', 'ball', 'cake']); stall(4.6, -7.4, -.3, '#8560d6', ['cake', 'tofu', 'tea']); stall(0, -8.8, 0, '#2f8f4e', ['ball', 'cake', 'saus']);
  for (let i = 0; i < 24; i++) { const h = rnd(5, 13), a = -Math.PI + (i + .5) / 24 * Math.PI, r = rnd(24, 32), g = grp(S, Math.cos(a) * r, 0, Math.sin(a) * r * .8); g.lookAt(0, 0, 0); mesh(box(4.4, h, 3), '#712a63', 0, h / 2, 0, g, 0); for (let y = 1.6; y < h - 1; y += 1.5) for (let x = -1.3; x < 1.6; x += 1.3) if (Math.random() < .55) mesh(box(.5, .7, .05), glow('#ffc06a', .9), x, y, 1.53, g, 0) }
  const lanterns = []; for (const [z, y, n] of [[-4.6, 6.2, 9], [-1, 7.3, 7], [-9.5, 6.6, 11]]) { const w = 12, sag = x => y - (1 - (x / w) ** 2) * .9, pts = []; for (let i = 0; i <= 24; i++) { const x = -w + i / 24 * w * 2; pts.push(new T.Vector3(x, sag(x), z)) } S.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: INK }))); for (let i = 0; i < n; i++) { const x = -w + (i + .5) / n * w * 2, g = grp(S, x, sag(x), z), c = i % 2 ? '#ffb84a' : '#ff4a3a'; mesh(sph(.42, 20, 14), glow(c, .85), 0, -.55, 0, g, 0).scale.y = .86; mesh(cyl(.18, .18, .09, 14), INK, 0, -.17, 0, g, 0); mesh(cyl(.18, .18, .09, 14), INK, 0, -.93, 0, g, 0); mesh(cyl(.02, .05, .3, 6), '#ffd24d', 0, -1.1, 0, g, 0); lanterns.push(g) } }

  /* ---- 場景道具 ---- */
  const KEYS = ['tofu', 'clock', 'tea', 'ball', 'corn', 'boss', 'cam', 'cake'];
  const prop = grp(S), hero = {}; KEYS.forEach(k => { if (k != 'boss') { const g = food[k](); prop.add(g); hero[k] = g; g.visible = false } });
  const ring = grp(S, 0, 0, 0); KEYS.forEach((k, i) => { const a = i / 8 * Math.PI * 2, h = grp(ring, Math.sin(a) * 3.5, .45, Math.cos(a) * 3.5); mesh(cyl(.72, .8, .3, 28), '#fff7ee', 0, .15, 0, h); const f = k == 'boss' ? (() => { const g = grp(); const c = boss.userData.b.clone(); c.scale.setScalar(.5); c.position.y = -.75; g.add(c); return g })() : food[k](); f.scale.setScalar(k == 'boss' ? 1 : .72); f.position.y = 1.1; h.add(f); h.userData.f = f });
  const wok = grp(S, 0, .45, 0); mesh(cyl(.9, 1.1, .7, 30), '#4a2036', 0, .3, 0, wok); { const p = [[0, .62], [.8, .7], [1.5, 1.05], [1.95, 1.5], [2.02, 1.5], [1.6, .95], [.8, .58], [0, .5]].map(v => new T.Vector2(...v)); mesh(new T.LatheGeometry(p, 44), M('#39363f', { metalness: .6, roughness: .35, side: T.DoubleSide }), 0, 0, 0, wok); mesh(cyl(1.62, 1.62, .04, 40), M('#e79a2b', { roughness: .15 }), 0, 1.17, 0, wok) }
  const wokTofu = []; for (let i = 0; i < 5; i++) { const f = food.tofu(); f.scale.setScalar(.48); const a = i / 5 * 6.28; f.userData = { x: Math.cos(a) * .85, z: Math.sin(a) * .85, i }; wok.add(f); wokTofu.push(f) }
  const flames = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, f = mesh(new T.ConeGeometry(.24, .9, 10), glow(i % 2 ? '#ff7a1f' : '#ffd23f', 1.6), Math.cos(a) * 1.25, .5, Math.sin(a) * 1.25, wok, 0); flames.push(f) }
  const tower = [0, 1].map(t => { const g = grp(S, t ? 2.1 : -2.1, .44, 0); const cup = mesh(cyl(1.05, .85, 1, 34, 0), M(t ? '#bfa3f7' : '#e8f05c', { roughness: .25 }), 0, .5, 0, g); const top = mesh(cyl(1.12, 1.12, .12, 34), '#fff7ee', 0, 1, 0, g); g.userData = { cup, top, v: .05, cur: .05 }; return g });
  const pot = grp(S, 0, .45, .4); mesh(new T.LatheGeometry([[0, 0], [2.7, .05], [3.1, .5], [3.15, 1.15], [3.3, 1.2], [3.3, 1.3], [2.98, 1.28], [2.95, .5], [0, .25]].map(v => new T.Vector2(...v)), 50), M('#e9e2ee', { metalness: .5, roughness: .3, side: T.DoubleSide }), 0, 0, 0, pot); mesh(cyl(2.98, 2.98, .04, 44), M('#f0c684', { roughness: .2 }), 0, .92, 0, pot);
  const row = grp(S, 0, 2.6, 0), falling = []; let fallGeo = { ball: food.ball(), chive: food.chive() };
  const bun = food.cake(); bun.scale.setScalar(.62); S.add(bun);
  const podium = grp(S, 0, .44, 0); const pods = [0, 1].map(t => mesh(cyl(1.3, 1.4, 1, 34), t ? '#bfa3f7' : '#e8f05c', t ? 1.9 : -1.9, .5, 0, podium));
  /* 彩帶粒子 */
  const N = 260, conf = new T.InstancedMesh(new T.PlaneGeometry(.13, .22), new T.MeshBasicMaterial({ side: T.DoubleSide }), N), cp = [], dm = new T.Object3D(); conf.frustumCulled = false; for (let i = 0; i < N; i++) { cp.push({ y: -9, v: new T.Vector3(), x: 0, z: 0, r: 0 }); conf.setColorAt(i, new T.Color('#fff')) } S.add(conf); let ci = 0;
  const burst = (x, y, z, n, cols, f = 6) => { for (let i = 0; i < n; i++) { const p = cp[ci]; p.x = x; p.y = y; p.z = z; p.r = rnd(0, 6); p.v.set(rnd(-f, f), rnd(f * .5, f * 1.7), rnd(-f, f) * .7); conf.setColorAt(ci, new T.Color(cols[i % cols.length])); ci = (ci + 1) % N } conf.instanceColor.needsUpdate = true };
  const CO = [['#e8f05c', '#fff7ee', '#2f8f4e'], ['#bfa3f7', '#fff7ee', '#8560d6'], ['#e8f05c', '#bfa3f7', '#fff7ee']];

  /* ---- 觀眾席：每位玩家一個小分身 ---- */
  const minis = new Map(), mg = { p: new T.LatheGeometry(new T.SplineCurve([[0, 0], [.5, .05], [.62, .45], [.42, .95], [0, 1.25]].map(p => new T.Vector2(...p))).getPoints(12).map(v => new T.Vector2(Math.max(0, v.x), v.y)), 18), t: sph(.6, 18, 12), e: sph(.075, 8, 6), l: sph(.2, 10, 6) };
  const label = n => { const t = tex(512, 112, (g, w, h) => { g.font = '900 60px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; const b = Math.min(w - 8, g.measureText(n).width + 56); g.fillStyle = '#fff7ee'; g.beginPath(); g.roundRect ? g.roundRect((w - b) / 2, 8, b, 94, 40) : g.rect((w - b) / 2, 8, b, 94); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, w / 2, 58, w - 50) }); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(2.1, .46, 1); return s };
  const seat = (t, i) => { const r = Math.floor(i / 5), c = i % 5; return new T.Vector3((t ? 1 : -1) * (5.5 + c * 1.12 + (r % 2) * .5), r * .42, 2.3 - r * 1.35 - c * .28) };
  function crowd(list) { const seen = new Set(), cnt = [0, 0]; for (const p of list) { seen.add(p.id); let m = minis.get(p.id); const sig = p.n + p.t; if (m && m.userData.sig != sig) { drop(m); minis.delete(p.id); m = null } if (!m) { m = grp(S); const b = grp(m); if (p.t) { const o = mesh(mg.t, '#b79bf2', 0, .58, 0, b); o.scale.y = .92; mesh(cyl(.5, .57, .14, 18), '#ff5f4a', 0, .92, 0, b) } else { mesh(mg.p, '#dbe64a', 0, 0, 0, b); const l = mesh(mg.l, '#2f8f4e', .14, 1.3, 0, b); l.scale.set(1.2, .35, .7) } [-.17, .17].forEach(x => mesh(mg.e, INK, x, .6, .56, b, 0)); const s = label(p.n); s.position.y = 1.85; m.add(s); m.userData = { b, s, sig, t: p.t, ph: rnd(0, 6), in: 0 }; minis.set(p.id, m) } const at = seat(p.t, cnt[p.t]++); m.userData.at = at } for (const [id, m] of minis) if (!seen.has(id)) { drop(m); minis.delete(id) } }
  const drop = m => { m.userData.s.material.map.dispose(); m.userData.s.material.dispose(); S.remove(m) };

  /* ---- 導演：場景切換 ---- */
  let mode = '', o = {}, t0 = 0, tm = 0; const pos = new T.Vector3(0, 5, 17), look = new T.Vector3(0, 2, 0), P = new T.Vector3(0, 5, 17), L = new T.Vector3(0, 2, 0);
  const shot = (x, y, z, a, b, c) => { P.set(x, y, z); L.set(a, b, c) };
  const put = (a, x, y, z, mood, s = 1) => { a.visible = true; a.userData.to = [x, y, z, s]; a.userData.mood = mood };
  function go(m, p = {}) {
    const same = m == mode; mode = m; o = p; if (!same) t0 = tm;
    A.forEach(a => a.visible = false); uncle.visible = boss.visible = wok.visible = pot.visible = ring.visible = row.visible = bun.visible = podium.visible = false; tower.forEach(t => t.visible = false); for (const k in hero) hero[k].visible = false; red.intensity = 0;
    if (m != 'count') { falling.forEach(f => S.remove(f)); falling.length = 0 }
    const F = (x, z, mood = 'idle') => { put(A[0], -x, .44, z, mood); put(A[1], x, .44, z, mood) };
    if (m == 'lobby') { shot(0, 4.2, 15.5, 0, 3, 0); F(1.8, .4, 'happy') }
    if (m == 'host') { shot(0, 3.1, 9.2, 0, 1.75, 0); uncle.visible = true; uncle.position.set(0, .44, .6); uncle.scale.setScalar(1.12); F(3, -1, 'idle') }
    if (m == 'team') { const t = p.t; shot((t ? 1 : -1) * 3.6, 3.2, 11.5, (t ? 1 : -1) * 3.2, 1.5, 0); put(A[t], (t ? 1 : -1) * .9, .44, 1, 'win', 1.15) }
    if (m == 'wheel') { shot(0, 4.6, 10.8, 0, 1.55, 0); ring.visible = true; if (!same) { ring.rotation.y = 0; ring.userData.to = 0 } }
    if (m == 'item') { shot(0, 3.2, 10.6, 0, .6, 0); uncle.visible = true; uncle.position.set(-2.4, .44, .8); uncle.scale.setScalar(.95); if (KEYS[p.k] == 'boss') { boss.visible = true; boss.position.set(1.4, .44, 0); boss.scale.setScalar(.95); boss.userData.r = 0 } else show(KEYS[p.k], 1.5, 2.35, .3, 1.3) }
    if (m == 'count3') { shot(0, 2.6, 8.6, 0, 1.4, 0); F(2.2, 0, 'ready') }
    if (m == 'tofu') { shot(0, 4.3, 8.6, 0, 1.55, 0); wok.visible = true; if (p.hot) burst(0, 2.5, 0, 50, ['#ffd23f', '#ff7a1f', '#fff7ee'], 5) }
    if (m == 'hold') { shot(0, 3, 9.4, 0, 1.6, 0); show('clock', 0, 2.5, 0, 1.45); F(3, .2, 'think') }
    if (m == 'shake') { shot(0, 4.2, 14, 0, 2.1, 0); tower.forEach((t, i) => { t.visible = true; if (!same) t.userData.v = t.userData.cur = .05; put(A[i], i ? 2.1 : -2.1, 1.6, 0, 'shake', .8) }) }
    if (m == 'count') { shot(0, 4.3, 11.2, 0, 3.1, 0); pot.visible = true }
    if (m == 'row') { shot(0, 3.4, 10.2, 0, 1.9, 0); row.visible = true; row.clear(); p.sq.forEach((k, i) => { const f = food[k](); f.scale.setScalar(.72); f.position.x = (i - (p.sq.length - 1) / 2) * 1.62; row.add(f) }) }
    if (m == 'cook') { shot(0, 3.2, 9.6, 0, 1.6, 0); wok.visible = true; F(3.1, .8, 'shake') }
    if (m == 'boss') { shot(0, 3.3, 8.8, 0, 1.75, 0); boss.visible = true; boss.position.set(0, .44, 0); boss.scale.setScalar(1.1); boss.userData.r = p.f ? 0 : Math.PI; if (p.f) red.intensity = 3 }
    if (m == 'pose') { shot(0, 3.2, 10, 0, 1.7, 0); show('cam', 0, 4, -1, .9); F(1.7, .6, 'pose') }
    if (m == 'hot') { bun.visible = true; if (p.id != null) { bun.userData.id = p.id; bun.userData.f = bun.position.clone(); bun.userData.k = 0 } shot(0, 6, 15.5, 0, 1.4, .6) }
    if (m == 'boom') { shot(0, 5, 13.5, 0, 1.6, 0); red.intensity = 2.5; const b = bun.position; burst(b.x, b.y, b.z, 140, ['#ff7a1f', '#ffd23f', '#6b2418', '#eba74d'], 7) }
    if (m == 'suspense') { shot(0, 3.2, 11, 0, .3, 0); F(2, .3, 'think') }
    if (m == 'result') { const w = p.w; shot(0, 3.4, 11.6, 0, .1, 0); uncle.visible = true; uncle.position.set(0, .44, -1.6); uncle.scale.setScalar(.95); put(A[0], -2.2, .44, .8, w < 0 ? 'idle' : w == 0 ? 'win' : 'sad'); put(A[1], 2.2, .44, .8, w < 0 ? 'idle' : w == 1 ? 'win' : 'sad'); if (w >= 0) burst(w ? 2.2 : -2.2, 1.5, .8, 90, CO[w]) }
    if (m == 'final') { const w = p.w; shot(0, 4, 13.4, 0, .9, 0); podium.visible = true; pods.forEach((d, i) => { const h = w < 0 || w == i ? 1.9 : .7; d.scale.y = h; d.position.y = h / 2; put(A[i], i ? 1.9 : -1.9, .44 + h, 0, w < 0 || w == i ? 'win' : 'sad') }) }
  }
  function show(k, x, y, z, s) { const g = hero[k]; g.visible = true; g.position.set(x, y, z); g.userData.s = s; g.userData.y = y }
  function fall(k, sec) { const f = fallGeo[k].clone(); f.scale.setScalar(k == 'ball' ? .62 : .72); const u = { t: 0, sec, x: rnd(-2.5, 2.5), z: rnd(-.9, 1.4), r: rnd(-5, 5) }; f.userData.u = u; f.position.set(u.x, 9, u.z); S.add(f); falling.push(f) }

  /* ---- 每格更新 ---- */
  const animActor = (a, dt) => {
    if (!a.visible) { a.userData.was = 0; return } const u = a.userData, [x, y, z, s] = u.to, m = u.mood, k = tm * 1 + u.ph, sp = 1 - Math.exp(-dt * 7);
    if (!u.was) { a.position.set(x, y, z); a.scale.setScalar(s); u.was = 1 } a.position.x = lerp(a.position.x, x, sp); a.position.z = lerp(a.position.z, z, sp); a.position.y = lerp(a.position.y, y, sp); const j = m == 'win' ? Math.abs(Math.sin(k * 5.2)) : m == 'happy' ? Math.abs(Math.sin(k * 3)) * .22 : 0, q = m == 'win' ? 1 - .12 * Math.exp(-j * 7) : 1 + Math.sin(k * 3) * .018;
    u.b.position.y = .12 + j * .95; a.scale.setScalar(lerp(a.scale.x, s, sp)); u.b.scale.set(2 - q, q * (m == 'sad' ? .9 : 1), 2 - q); u.b.rotation.z = m == 'shake' ? Math.sin(k * 26) * .16 : m == 'pose' ? Math.sin(Math.floor(k * 1.4) * 2.3) * .3 : m == 'sad' ? Math.sin(k * 1.4) * .05 : Math.sin(k * 2.2) * .045; u.b.rotation.y = m == 'win' ? Math.sin(k * 2.6) * .45 : -a.position.x * .045; u.b.rotation.x = m == 'sad' ? .16 : 0;
    u.arms.forEach((r, i) => { const d = i ? 1 : -1; r.rotation.z = d * (m == 'win' ? 1.9 + Math.sin(k * 12) * .25 : m == 'pose' ? (Math.floor(k * 1.4) + i) % 2 * 2.2 : m == 'shake' ? .9 : m == 'sad' ? -.35 : m == 'think' ? (i ? 1.7 : 0) : .1 + Math.sin(k * 2.4) * .13) });
    u.f.smile.visible = m != 'sad'; u.f.sad.visible = m == 'sad'; const bl = (k % 3.7) < .12 ? .12 : 1; u.f.L.scale.y = u.f.R.scale.y = bl
  };
  const v3 = new T.Vector3(); let last = performance.now(), slow = 0, frames = 0, stop = 0;
  function size() { const w = innerWidth, h = innerHeight; if (w != W || h != H) { W = w; H = h; R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.25 ? 40 * Math.min(1.7, 1.25 / (w / h)) : 40; cam.updateProjectionMatrix() } }
  function frame(n) {
    if (stop) return; requestAnimationFrame(frame); if (document.hidden) { last = n; return } const raw = (n - last) / 1000, dt = Math.min(.05, raw); last = n; tm += dt; size();
    if (++frames > 40) { slow = slow * .96 + raw * .04; if (slow > .045 && frames % 60 == 0 && pr > .6) { pr = Math.max(.6, pr * .75); W = 0; if (pr < 1) R.shadowMap.autoUpdate = frames % 120 == 0 } }
    const sp = 1 - Math.exp(-dt * 3.4), sway = calm ? 0 : 1; pos.lerp(P, sp); look.lerp(L, sp); cam.position.copy(pos); cam.position.x += Math.sin(tm * .35) * .55 * sway; cam.position.y += Math.sin(tm * .27) * .16 * sway; cam.lookAt(look);
    A.forEach(a => animActor(a, dt));
    if (uncle.visible) { const u = uncle.userData, k = tm * 7; u.b.position.y = .1 + Math.abs(Math.sin(k / 2)) * .12; u.h.rotation.z = Math.sin(k) * .06; u.h.rotation.y = -.35 + Math.sin(tm * 1.7) * .25; u.arms[0].rotation.z = -.3 - Math.sin(k * .6) * .4; u.arms[1].rotation.z = 1.6 + Math.sin(k * .8) * .4; u.mo.forEach((m, i) => m.position.y = -.06 + Math.sin(k * 2.2) * .02) }
    if (boss.visible) { const b = boss.userData; b.b.rotation.y += (b.r - b.b.rotation.y) * (1 - Math.exp(-dt * 26)); b.b.position.y = b.r ? Math.abs(Math.sin(tm * 6)) * .06 : 0 }
    for (const k in hero) { const g = hero[k]; if (g.visible) { g.scale.setScalar(g.userData.s * (1 + Math.sin(tm * 3) * .02)); g.position.y = g.userData.y + Math.sin(tm * 2) * .1; g.rotation.y = k == 'clock' || k == 'cam' ? Math.sin(tm * 1.2) * .35 : tm * .9; if (k == 'clock') g.userData.hand.rotation.z = -Math.sin(tm * 2.7) * 1.5 - tm * 1.1; if (k == 'cake') g.rotation.x = .5 } }
    if (ring.visible) { ring.rotation.y += ((ring.userData.to || 0) - ring.rotation.y) * (1 - Math.exp(-dt * 14)); ring.children.forEach((h, i) => { h.rotation.y = -ring.rotation.y; const on = i == ring.userData.i; h.userData.f.rotation.y += dt * (on ? 2.4 : .5); const s = lerp(h.scale.x, on ? 1.4 : .85, 1 - Math.exp(-dt * 12)); h.scale.setScalar(s) }) }
    if (wok.visible) { const hot = o.hot || mode == 'cook'; wokTofu.forEach((f, i) => { const u = f.userData, k = o.hot ? Math.max(0, Math.sin(Math.min(Math.PI, Math.max(0, tm - (o.at ??= tm) - i * .05) * 2.6))) : 0; f.position.set(u.x, 1.3 + Math.sin(tm * 5 + i) * .05 + k * 2.1, u.z); f.rotation.set(k * 5, i + tm * .2, k * 3) }); flames.forEach((f, i) => { f.scale.set(1, (hot ? 1.7 : .7) * (.75 + Math.sin(tm * 17 + i * 2.1) * .28), 1) }) }
    tower.forEach((g, i) => { if (!g.visible) return; const u = g.userData; u.cur = lerp(u.cur, u.v, 1 - Math.exp(-dt * 6)); const h = .8 + u.cur * 4.4; u.cup.scale.y = h; u.cup.position.y = h / 2; u.top.position.y = h; g.rotation.z = Math.sin(tm * 30) * .02; A[i].userData.to[1] = .44 + h + .06 });
    for (let i = falling.length; i-- > 0;) { const f = falling[i], u = f.userData.u; u.t += raw / u.sec; f.position.y = 8.2 - 7.4 * u.t * u.t - .4 * u.t; f.rotation.z += u.r * dt; if (u.t >= 1) { S.remove(f); falling.splice(i, 1) } }
    if (row.visible) row.children.forEach((f, i) => { f.position.y = Math.sin(tm * 2.4 + i * .7) * .12; f.rotation.y = Math.sin(tm * 1.3 + i) * .5; f.rotation.x = .12 });
    if (bun.visible) { const u = bun.userData, m = minis.get(u.id); if (m) { u.k = Math.min(1, (u.k || 0) + dt * 3.4); const k = u.k; v3.copy(m.position); v3.y += 2.75; bun.position.lerpVectors(u.f || v3, v3, k); bun.position.y += Math.sin(k * Math.PI) * 2.6 } bun.rotation.y += dt * 6; bun.rotation.x = .5; bun.scale.setScalar(.75 + Math.sin(tm * 16) * .07) }
    for (const [id, m] of minis) { const u = m.userData; u.in = Math.min(1, u.in + dt * 1.6); const hot = mode == 'hot' && bun.userData.id == id, cheer = (mode == 'result' || mode == 'final') && o.w == u.t || mode == 'team' && o.t == u.t, k = tm + u.ph; m.position.lerp(u.at, u.in < .1 ? 1 : 1 - Math.exp(-dt * 6)); u.b.position.y = (1 - u.in) ** 2 * 6 + Math.abs(Math.sin(k * (cheer || hot ? 8 : 2.4))) * (cheer ? .7 : hot ? .5 : .07); u.b.rotation.z = Math.sin(k * (hot ? 24 : 2)) * (hot ? .18 : .06); u.b.rotation.y = u.t ? -.45 : .45; u.s.position.y = 1.75 + u.b.position.y; const z = hot ? 1.5 : 1; m.scale.setScalar(lerp(m.scale.x, z, 1 - Math.exp(-dt * 9))) }
    lanterns.forEach((g, i) => g.rotation.z = Math.sin(tm * 1.3 + i) * .07 * sway); bulbs.forEach((b, i) => b.material.emissiveIntensity = (i + Math.floor(tm * 5)) % 3 ? .35 : 2);
    if (mode == 'final' && o.w != null && !calm && Math.random() < dt * 2.2) burst(rnd(-6, 6), rnd(4, 6.5), rnd(-4, 0), 26, CO[o.w < 0 ? 2 : o.w], 4);
    for (let i = 0; i < N; i++) { const p = cp[i]; if (p.y > -5) { p.v.y -= 9 * dt; p.v.multiplyScalar(1 - dt * 1.3); p.x += p.v.x * dt; p.y += p.v.y * dt; p.z += p.v.z * dt; p.r += dt * 7; if (p.y < .05) p.y = -9 } dm.position.set(p.x, p.y, p.z); dm.rotation.set(p.r, p.r * 1.3, 0); dm.updateMatrix(); conf.setMatrixAt(i, dm.matrix) } conf.instanceMatrix.needsUpdate = true;
    R.render(S, cam)
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop = 1; api.lost?.() });
  const api = { go, crowd, fall, spin(i) { const u = ring.userData; u.n = (u.n ?? -1) + 1; if (i == 0 && ring.rotation.y == 0) u.n = 0; u.i = i; u.to = -u.n * Math.PI / 4 }, spin0() { ring.userData.n = -1; ring.rotation.y = 0 }, race(t, v) { tower[t].userData.v = Math.max(0, Math.min(1, v)) }, stop() { stop = 1; R.dispose() }, info: () => ({ fps: 1 / (slow || 1), pr, mode, calls: R.info.render.calls, tris: R.info.render.triangles }) };
  go('lobby'); requestAnimationFrame(frame); return api
};
