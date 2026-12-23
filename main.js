"use strict";

// ==================== CHỖ M CÓ THỂ CHỈNH ====================

const ROUTES = new Map([
  ["ớt", "https://ldd-12.github.io/hai-chiec-tat-part-noel-/"],
  ["khahsliinh", "https://ldd-12.github.io/cay-thong-noel-part-2026/"]
  // Muốn thêm mã: thêm dấu phẩy sau dòng trên rồi thêm ["ớt", "https://..."]
]);

const GIFTS = [
  { image: "1.gif", caption: "Merry Christmas! Hope you have a warm and cozy night.", color: 0xd52d50 },
  { image: "4.jpg", caption: "Wishing you a really sweet Christmas.", color: 0x168f88 },
  { image: "3.gif", caption: "Hopefully we can celebrate it together next time.", color: 0x844db4 },
  { image: "2.jpg", caption: "Stay cozy!", color: 0xe68a34 }
];

const FALL_SECONDS = 7.5;
const WALK_SECONDS = 16.5;
const TAKEOFF_SECONDS = 4.1;
const FLIGHT_SECONDS = 13.55;
const MULTITAP_MS = 760;

const $ = id => document.getElementById(id);
const lock = $("lock");
const photo = $("photo");
const mail = $("mail");
const hint = $("hint");

// ==================== BÀN PHÍM NOKIA ====================

const alphabet = [
  " ", "", "abcăâ", "defđê", "ghi",
  "jkl", "mnoôơ", "pqrs", "tuvư", "wxyz"
];

const vowelRows = [
  "aáàảãạ", "ăắằẳẵặ", "âấầẩẫậ", "eéèẻẽẹ", "êếềểễệ",
  "iíìỉĩị", "oóòỏõọ", "ôốồổỗộ", "ơớờởỡợ", "uúùủũụ",
  "ưứừửữự", "yýỳỷỹỵ"
];

let letters = true;
let code = "";
let pending = "";
let lastKey = -1;
let cycle = 0;
let keyTimer = 0;

const nativeInput = document.createElement("input");
nativeInput.type = "text";
nativeInput.lang = "vi";
nativeInput.autocomplete = "off";
nativeInput.autocapitalize = "none";
nativeInput.spellcheck = false;
nativeInput.placeholder = "Gõ mật mã…";
nativeInput.setAttribute("aria-label", "Mật mã");
nativeInput.hidden = true;
nativeInput.style.cssText = `
  width:100%; margin:8px 0; padding:11px; border-radius:12px;
  border:1px solid #dbc58e66; background:#ffffff10;
  color:#fff2d5; font:inherit; font-size:16px; text-align:center;
`;

const keyboardSwitch = document.createElement("button");
keyboardSwitch.type = "button";
keyboardSwitch.style.cssText = `
  display:block; margin:8px auto; padding:4px 9px; border:0;
  background:transparent; color:#e9d6b6; font:inherit;
  font-size:12px; text-decoration:underline;
`;

$("display").after(nativeInput);
$("mode").after(keyboardSwitch);

function renderCode() {
  const display = $("display");
  display.textContent = "•".repeat(code.length) + pending;
  display.scrollLeft = display.scrollWidth;
}

function commit() {
  clearTimeout(keyTimer);
  code += pending;
  pending = "";
  lastKey = -1;
  renderCode();
}

function waitForNextTap() {
  clearTimeout(keyTimer);
  keyTimer = setTimeout(commit, MULTITAP_MS);
}

function updateKeyboard() {
  const native = !nativeInput.hidden;
  $("display").hidden = native;
  $("keys").hidden = native;
  $("mode").hidden = native;
  $("mode").textContent = letters ? "ABC · Chuyển sang số" : "123 · Chuyển sang chữ";
  keyboardSwitch.textContent = native ? "Dùng bàn phím Nokia" : "Dùng bàn phím máy";

  if (native) {
    $("feedback").textContent = "Gõ mật mã rồi chọn Mở thư.";
  } else {
    $("feedback").textContent = letters
      ? "Bấm lặp để chọn chữ. Phím 1 đổi dấu, phím → chốt chữ."
      : "Mỗi lần bấm sẽ nhập một chữ số.";
  }
}

function changeTone() {
  const ch = pending || code.slice(-1);
  const row = ch && vowelRows.find(variants => variants.includes(ch));

  if (!row) {
    $("feedback").textContent = "Chọn một nguyên âm rồi bấm 1 để thêm dấu.";
    return;
  }

  if (!pending) code = code.slice(0, -1);
  pending = row[(row.indexOf(ch) + 1) % row.length];
  lastKey = -1;
  cycle = 0;
  renderCode();
  waitForNextTap();
}

function pressDigit(n) {
  updateKeyboard();

  if (!letters) {
    code += String(n);
    renderCode();
    return;
  }

  if (n === 1) {
    changeTone();
    return;
  }

  if (lastKey === n) {
    cycle = (cycle + 1) % alphabet[n].length;
  } else {
    commit();
    cycle = 0;
  }

  lastKey = n;
  pending = alphabet[n][cycle];
  renderCode();
  waitForNextTap();
}

function erase() {
  clearTimeout(keyTimer);
  if (pending) pending = "";
  else code = code.slice(0, -1);
  lastKey = -1;
  renderCode();
}

function submitCode() {
  commit();
  const typed = nativeInput.hidden ? code : nativeInput.value;
  const url = ROUTES.get(typed.trim().normalize("NFC").toLocaleLowerCase("vi"));

  if (url) {
    location.assign(url);
    return;
  }

  code = "";
  nativeInput.value = "";
  renderCode();
  $("feedback").textContent = "Hòm thư chưa mở. Hãy thử lại nhé.";
  if (!nativeInput.hidden) nativeInput.focus();
}

function openLock() {
  if (lock.open || photo.open) return;
  clearTimeout(keyTimer);
  code = "";
  pending = "";
  lastKey = -1;
  letters = true;
  nativeInput.value = "";
  nativeInput.hidden = true;
  renderCode();
  updateKeyboard();
  lock.showModal();
  $("enter").focus();
}

for (const key of [1,2,3,4,5,6,7,8,9,"commit",0,"delete"]) {
  const button = document.createElement("button");
  button.type = "button";

  if (typeof key === "number") {
    const number = document.createElement("b");
    const label = document.createElement("small");
    number.textContent = key;
    label.textContent = key === 1 ? "DẤU" : key === 0 ? "\u00a0" : alphabet[key].toUpperCase();
    button.append(number, label);
    button.onclick = () => pressDigit(key);
  } else {
    const remove = key === "delete";
    button.textContent = remove ? "⌫" : "→";
    button.setAttribute("aria-label", remove ? "Xóa ký tự" : "Chốt chữ");
    button.onclick = remove ? erase : commit;
  }

  $("keys").append(button);
}

mail.onclick = openLock;
$("enter").onclick = submitCode;
$("mode").onclick = () => {
  commit();
  letters = !letters;
  updateKeyboard();
};

keyboardSwitch.onclick = () => {
  if (nativeInput.hidden) {
    commit();
    nativeInput.value = code;
    nativeInput.hidden = false;
    updateKeyboard();
    nativeInput.focus();
  } else {
    code = nativeInput.value.normalize("NFC");
    nativeInput.hidden = true;
    renderCode();
    updateKeyboard();
  }
};

nativeInput.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault();
    submitCode();
  }
});

document.addEventListener("keydown", event => {
  if (!lock.open || !nativeInput.hidden || event.isComposing ||
      event.ctrlKey || event.metaKey || event.altKey) return;

  if (event.key === "Backspace") {
    event.preventDefault();
    erase();
  } else if (/^[a-z0-9]$/i.test(event.key)) {
    event.preventDefault();
    commit();
    code += event.key.toLowerCase();
    renderCode();
    $("enter").focus();
  }
});

for (const dialog of [lock, photo]) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}

function openPhoto(index) {
  if (photo.open || lock.open) return;
  const gift = GIFTS[index];
  const img = $("picture");

  $("caption").textContent = gift.caption;
  $("photoError").hidden = true;
  img.hidden = false;
  img.alt = "Ảnh trong món quà thứ " + (index + 1);
  img.onerror = () => {
    img.hidden = true;
    $("photoError").hidden = false;
    $("photoError").textContent = "Chưa tải được " + gift.image + ".";
  };
  img.src = "./" + gift.image;
  photo.showModal();
}

function fallback() {
  hint.textContent = "Chạm phong thư để mở hòm thư.";
  mail.hidden = false;
  mail.style.transform = "translate(calc(50vw - 27px), calc(50vh - 27px))";
}

if (window.THREE && window.THREE.OrbitControls) startVillage();
else fallback();

// ==================== NGÔI LÀNG 3D ====================

function startVillage() {
  const T = window.THREE;
  const world = $("world");
  const TAU = Math.PI * 2;
  const clamp = T.MathUtils.clamp;
  const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  } catch {
    fallback();
    return;
  }

  renderer.outputEncoding = T.sRGBEncoding;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  world.append(canvas);

  const scene = new T.Scene();
  scene.background = new T.Color(0x060d20);
  scene.fog = new T.FogExp2(0x101b34, .024);

  const camera = new T.PerspectiveCamera(39, 1, .1, 160);
  const orbit = new T.OrbitControls(camera, canvas);
  orbit.target.set(0, 2.55, 0);
  orbit.enablePan = false;
  orbit.enableDamping = true;
  orbit.dampingFactor = .075;
  orbit.minDistance = 8;
  orbit.maxDistance = 37;
  orbit.minPolarAngle = .44;
  orbit.maxPolarAngle = Math.PI * .487;
  orbit.rotateSpeed = .66;
  orbit.zoomSpeed = .82;

  function resize() {
    const w = world.clientWidth, h = world.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();
  camera.position.set(.85, 4.4, camera.aspect < .85 ? 27 : 18.3);
  orbit.update();
  window.addEventListener("resize", resize);

  scene.add(new T.HemisphereLight(0xd4e3ff, 0x8691ae, .84));

  const moon = new T.DirectionalLight(0xffefd9, 1.22);
  moon.position.set(-6, 11, 6);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024,1024);
  Object.assign(moon.shadow.camera, {
    left:-11, right:11, top:10, bottom:-10, near:.5, far:35
  });
  moon.shadow.camera.updateProjectionMatrix();
  moon.shadow.normalBias = .022;
  moon.shadow.bias = -.00035;
  scene.add(moon);

  const rim = new T.DirectionalLight(0xa4bcff, .78);
  rim.position.set(5,6,-6);
  scene.add(rim);

  const materials = new Map();
  const cube = new T.BoxGeometry(1,1,1);
  const sphere = new T.SphereGeometry(1,16,12);
  const cylinder = new T.CylinderGeometry(1,1,1,14);
  const cone = new T.ConeGeometry(1,1,24);
  const up = v(0,1,0);

  const SNOW = 0xf0f5ff, GOLD = 0xffcd67, RED = 0xbd203b;
  const WOOD = 0x754632, CREAM = 0xfff1d9;

  function mat(color, lit = false) {
    const key = color + "/" + lit;
    if (!materials.has(key)) {
      materials.set(key, lit
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshStandardMaterial({ color, roughness:.68 }));
    }
    return materials.get(key);
  }

  function group(parent, x=0, y=0, z=0) {
    const g = new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }

  function mesh(parent, geo, color, x,y,z, w,h,d, lit=false) {
    const m = new T.Mesh(geo, mat(color,lit));
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    m.castShadow = m.receiveShadow = !lit;
    parent.add(m);
    return m;
  }

  function box(p,c,x,y,z,w,h,d,lit=false) {
    return mesh(p,cube,c,x,y,z,w,h,d,lit);
  }

  function ball(p,c,x,y,z,w,h,d,lit=false) {
    return mesh(p,sphere,c,x,y,z,w,h,d,lit);
  }

  function rod(p,c,a,b,r) {
    const delta = v(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const m = mesh(p,cylinder,c,(a[0]+b[0])/2,(a[1]+b[1])/2,
      (a[2]+b[2])/2,r,delta.length(),r);
    m.quaternion.setFromUnitVectors(up,delta.normalize());
    return m;
  }

  const fixed = group(scene);
  box(fixed,0xdae4fa,0,-.38,0,170,.72,170).castShadow = false;

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = glowCanvas.height = 96;
  const ctx = glowCanvas.getContext("2d");
  const gradient = ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,"#ffffffff");
  gradient.addColorStop(.12,"#ffffffe8");
  gradient.addColorStop(.30,"#ffffff72");
  gradient.addColorStop(.60,"#ffffff15");
  gradient.addColorStop(1,"#ffffff00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0,0,96,96);
  const soft = new T.CanvasTexture(glowCanvas);
  const pulses = [];

  function glow(parent,color,x,y,z,size,strength=.85,phase=null) {
    const m = new T.SpriteMaterial({
      map:soft, color, transparent:true, depthWrite:false,
      opacity:strength, blending:T.AdditiveBlending
    });
    const sprite = new T.Sprite(m);
    sprite.position.set(x,y,z);
    sprite.scale.setScalar(size);
    parent.add(sprite);
    if (phase !== null) pulses.push({m,strength,phase});
    return sprite;
  }

  function pointLight(color,intensity,distance,x,y,z) {
    const light = new T.PointLight(color,intensity,distance,2);
    light.position.set(x,y,z);
    scene.add(light);
    return light;
  }

  const poolGeo = new T.PlaneGeometry(1,1);
  function lightPool(x,z,color,w,d,opacity) {
    const pool = new T.Mesh(poolGeo,new T.MeshBasicMaterial({
      map:soft, color, transparent:true, opacity, depthWrite:false,
      blending:T.AdditiveBlending
    }));
    pool.rotation.x = -Math.PI/2;
    pool.position.set(x,.012,z);
    pool.scale.set(w,d,1);
    scene.add(pool);
  }

  // ==================== CÂY THÔNG VÀ LED ====================

  const treeZ = -.52, treeScale = 1.26;
  const branchCache = new Map();
  const branchMat = new T.MeshStandardMaterial({
    vertexColors:true, roughness:.90, side:T.DoubleSide
  });

  function branchGeometry(layer, frosted) {
    const key = layer + "/" + frosted;
    if (branchCache.has(key)) return branchCache.get(key);

    const positions = [], colors = [], indices = [];
    const segments = 72, rings = 6;
    const dark = new T.Color(frosted ? 0xb9d1ef : 0x06432b);
    const bright = new T.Color(frosted ? 0xfffffb : 0x14854b);
    const shade = new T.Color();

    for (let j=0; j<=rings; j++) {
      for (let i=0; i<=segments; i++) {
        const a = i/segments*TAU;
        const tip = (.5+.5*Math.cos(a*(9+layer%3)+layer*.82))**1.55;
        const coverage = frosted ? .75+.14*tip+.035*Math.sin(3*a+layer) : 1;
        const u = Math.max(.004,j/rings*coverage);
        const r = u**.82*(1+(.14*tip+.025*Math.sin(5*a))*u*u);

        positions.push(r*Math.cos(a),1-u-.17*tip*u*u+(frosted?.063:0),r*Math.sin(a));
        shade.copy(dark).lerp(bright,.22+.57*tip+.15*(1-u));
        colors.push(shade.r,shade.g,shade.b);

        if (j<rings && i<segments) {
          const k = j*(segments+1)+i;
          indices.push(k,k+1,k+segments+1,k+1,k+segments+2,k+segments+1);
        }
      }
    }

    const geo = new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    branchCache.set(key,geo);
    return geo;
  }

  const mainTiers = [];
  const ornaments = [0xd82645,0xf6b631,0x267cd4,0x9644bc,0x16a06b];

  function pine(x,z,size,main=false) {
    const tree = group(fixed,x,0,z);
    tree.scale.setScalar(size);
    mesh(tree,cylinder,WOOD,0,.43,0,.18,.86,.18);
    const levels = main ? 7 : 4;
    const height = main ? 4.94 : 3.35;

    for (let i=0; i<levels; i++) {
      const f = i/(levels-1);
      const r = (main ? 1.84 : 1.16)*(1-.82*f);
      const h = (main ? 1.43 : 1.26)-.61*f;
      const base = .52+(height-.52-h)*f;
      const tier = group(tree,0,base,0);
      tier.rotation.y = i*.47;

      for (const frosted of [false,true]) {
        const part = new T.Mesh(branchGeometry(i,frosted),branchMat);
        part.scale.set(r,h,r);
        part.castShadow = main;
        part.receiveShadow = true;
        tier.add(part);
      }

      if (!main) continue;
      mainTiers.push({r,h,base});
      if (i===levels-1) continue;

      const count = Math.max(4,Math.round(r*7));
      for (let k=0; k<count; k++) {
        const a = k/count*TAU;
        const bx = 1.04*r*Math.cos(a), bz = 1.04*r*Math.sin(a);
        ball(tier,GOLD,bx,.02,bz,.029,.035,.029);
        ball(tier,ornaments[(i+k)%5],bx,-.07,bz,.091,.107,.091);
      }
    }
  }

  pine(0,treeZ,treeScale,true);
  for (let i=0; i<31; i++) {
    const a = i*TAU/31+.12*Math.sin(i*1.7), r = 13+(i%5)*1.15;
    const x = Math.cos(a)*r, z = Math.sin(a)*r;
    if (z>3 && Math.abs(x)<8.2) continue;
    pine(x,z,.43+(i%6)*.085);
  }

  for (const [x,z,s] of [
    [-7.3,-2.7,.79],[-5.6,-5.8,.92],[-3.6,-7.1,.69],
    [2.3,-7.8,.87],[6.9,-5.6,.83],[8.1,-2.2,.64]
  ]) pine(x,z,s);

  function ledPosition(u) {
    const y = .58+4.03*u, a = u*TAU*5.7+.35;
    let radius = .045;

    for (const tier of mainTiers) {
      const rel = (y-tier.base)/tier.h;
      if (rel < -.17 || rel > 1) continue;
      radius = Math.max(radius,tier.r*clamp(1-rel,0,1)**.82*1.12);
    }

    const r = (radius+.055)*treeScale;
    return v(Math.cos(a)*r,y*treeScale,treeZ+Math.sin(a)*r);
  }

  const wire = [];
  for (let i=0; i<=620; i++) wire.push(ledPosition(i/620));
  scene.add(new T.Line(new T.BufferGeometry().setFromPoints(wire),
    new T.LineBasicMaterial({color:0xcb9848})));

  const ledCount = 190;
  const ledPalette = [0xff183e,0x19fa79,0xb94dff,0xffc21e,0x268dff];
  const ledPos = [], ledRGB = [], ledPhase = [], ledOrder = [];
  const ledBulbs = new T.InstancedMesh(sphere,mat(0xffffff,true),ledCount);
  const transform = new T.Object3D();

  for (let i=0; i<ledCount; i++) {
    const u = i/(ledCount-1), p = ledPosition(u);
    const c = new T.Color(ledPalette[i%5]);
    ledPos.push(p.x,p.y,p.z);
    ledRGB.push(c.r,c.g,c.b);
    ledPhase.push((i%5)*1.27+Math.sin(i*1.91)*.42);
    ledOrder.push(u);
    transform.position.copy(p);
    transform.scale.set(.039,.048,.039);
    transform.updateMatrix();
    ledBulbs.setMatrixAt(i,transform.matrix);
    ledBulbs.setColorAt(i,c);
  }
  scene.add(ledBulbs);

  const ledGeo = new T.BufferGeometry();
  ledGeo.setAttribute("position",new T.Float32BufferAttribute(ledPos,3));
  ledGeo.setAttribute("color",new T.Float32BufferAttribute(ledRGB,3));
  ledGeo.setAttribute("aPhase",new T.Float32BufferAttribute(ledPhase,1));
  ledGeo.setAttribute("aOrder",new T.Float32BufferAttribute(ledOrder,1));

  const ledMat = new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending, vertexColors:true,
    uniforms:{ time:{value:0}, height:{value:canvas.height} },
    vertexShader:`
      uniform float time;
      uniform float height;
      attribute float aPhase;
      attribute float aOrder;
      varying vec3 tint;
      varying float power;
      void main() {
        float beat = smoothstep(.35,.94,.5+.5*sin(time*3.5+aPhase));
        float delta = abs(fract(aOrder-time*.16+.5)-.5);
        float chase = 1.0-smoothstep(0.0,.075,delta);
        power = clamp(.13+.68*beat+.68*chase,0.0,1.35);
        tint = color;
        vec4 mv = modelViewMatrix*vec4(position,1.0);
        gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((.21+.31*power)*height*projectionMatrix[1][1]
                             /max(.2,-2.0*mv.z),2.0,66.0);
      }
    `,
    fragmentShader:`
      varying vec3 tint;
      varying float power;
      void main() {
        float r=length(gl_PointCoord*2.0-1.0);
        if(r>=1.0) discard;
        float halo=exp(-3.8*r*r)*(1.0-smoothstep(.62,1.0,r));
        float core=1.0-smoothstep(0.0,.19,r);
        gl_FragColor=vec4(mix(tint,vec3(1.0,.98,.9),core*.83),
                          clamp((.79*halo+.55*core)*power,0.0,1.0));
      }
    `
  });
  scene.add(new T.Points(ledGeo,ledMat));

  pointLight(0xffb754,3.2,6.8,-1.35,1.65,treeZ+1.45);
  pointLight(0x52ebdc,2.5,5.8,1.65,1.42,treeZ+.45);
  lightPool(-1.35,treeZ+1.25,0xffbb63,3.1,2.4,.51);
  lightPool(1.55,treeZ+.65,0x62f5df,2.7,2,.40);

  function starShape(outer,inner) {
    const shape = new T.Shape();
    for (let i=0; i<10; i++) {
      const a = Math.PI/2+i*Math.PI/5, r = i%2 ? inner : outer;
      if (i===0) shape.moveTo(r*Math.cos(a),r*Math.sin(a));
      else shape.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    shape.closePath();
    return shape;
  }

  const starY = 4.94*treeScale+.29;
  const star = group(scene,0,starY,treeZ);
  star.add(new T.Mesh(new T.ExtrudeGeometry(starShape(.49,.216),{
    depth:.10,bevelEnabled:true,bevelSize:.026,bevelThickness:.026,bevelSegments:2
  }),mat(0xffc543,true)));

  for (const z of [-.034,.136]) {
    const core = new T.Mesh(new T.ShapeGeometry(starShape(.36,.156)),
      new T.MeshBasicMaterial({color:0xfff7cb,side:T.DoubleSide}));
    core.position.z = z;
    star.add(core);
  }

  const starHalo = glow(scene,0xffb642,0,starY,treeZ,3.15,.95);
  glow(scene,0xfff4be,0,starY,treeZ,1.16,1);
  glow(scene,0xffda80,0,starY,treeZ,1,.90,.9).scale.set(2.4,.105,1);
  glow(scene,0xffda80,0,starY,treeZ,1,.85,1).scale.set(.095,2.35,1);
  const sparks = [];
  for (let i=0; i<11; i++) sparks.push(glow(scene,0xffdf93,0,0,0,.08+i%3*.026,.95,i*.7));

  // ==================== NHÀ, ĐÈN ĐƯỜNG, HÒM THƯ ====================

  const houseX = 4.45, houseZ = -1.95, doorZ = houseZ+1.42;
  const house = group(fixed,houseX,0,houseZ);

  for (const s of [-1,1]) {
    box(house,0xe9a143,s*1.09,1.11,0,.97,2.22,2.52);
    for (let i=1; i<=6; i++) box(house,0xc98841,s*1.09,i*.29,1.27,.96,.024,.03);
  }
  box(house,0xe9a143,0,2.06,0,1.23,.32,2.52);
  box(house,0xffcb70,0,.91,-1.14,1.20,1.82,.045,true);

  const roofShape = new T.Shape();
  roofShape.moveTo(-1.78,0);
  roofShape.lineTo(0,1.23);
  roofShape.lineTo(1.78,0);
  roofShape.closePath();
  const gable = new T.Mesh(new T.ExtrudeGeometry(roofShape,{
    depth:2.83,bevelEnabled:false
  }),mat(0xcf8240));
  gable.position.set(0,2.19,-1.415);
  house.add(gable);

  for (const s of [-1,1]) {
    box(house,0xa63334,s*.91,2.80,0,2.29,.21,3.05).rotation.z = -s*.605;
    box(house,SNOW,s*.91,2.91,0,2.33,.15,3.10).rotation.z = -s*.605;
    box(house,WOOD,s*1.08,1.19,1.30,.63,.82,.09);
    box(house,0xffd16c,s*1.08,1.19,1.36,.51,.69,.045,true);
    box(house,WOOD,s*1.08,1.19,1.40,.043,.70,.037);
    box(house,WOOD,s*1.08,1.19,1.40,.52,.045,.037);
    glow(house,0xffb950,s*1.08,1.19,1.45,1.17,.9,s+2);

    for (let i=0; i<8; i++) {
      const u=(i+.5)/8, x=s*u*1.74, y=3.31-u*1.18;
      const c=[0xffd273,0xff7157,0xffeab1,0x72e7bd][i%4];
      ball(house,c,x,y,1.52,.044,.058,.044,true);
      glow(house,c,x,y,1.53,.32,.85,i*.53+s);
    }
  }
  box(house,0x8a4d40,.96,3.21,-.64,.40,.95,.40);
  box(house,SNOW,.96,3.70,-.64,.50,.12,.50);

  const hinge = group(scene,houseX-.615,0,doorZ);
  box(hinge,0xa33d38,.615,.94,0,1.23,1.88,.085);
  ball(hinge,GOLD,1.04,.87,.067,.045,.045,.045);
  const doorGlow = glow(scene,0xffb94d,houseX,.97,doorZ+.13,2.05,.18);
  pointLight(0xffad4e,3.5,8.5,houseX,1.47,doorZ+.58);
  lightPool(houseX,doorZ+.82,0xffbc55,3.3,2.3,.58);

  const lanterns = [];
  function lantern(x,z,height,phase) {
    const g=group(fixed,x,0,z), y=height+.17;
    mesh(g,cylinder,0x393c49,0,height/2,0,.058,height,.058);
    mesh(g,cylinder,0x3c404d,0,.10,0,.15,.20,.15);
    box(g,0xffce63,0,y,0,.22,.34,.22,true);

    for (const s of [-1,1]) {
      box(g,0xfffbe6,0,y,s*.112,.155,.28,.008,true);
      box(g,0xfffbe6,s*.112,y,0,.008,.28,.155,true);
      for (const d of [-1,1]) box(g,0x49434a,s*.11,y,d*.11,.023,.35,.023);
    }

    mesh(g,cone,0x473d42,0,y+.24,0,.23,.16,.23);
    glow(g,0xffe19b,0,y,0,.86,.98,phase);
    const outer = glow(g,0xffa72f,0,y,0,1.85,.8);
    const light = pointLight(0xffbf67,2.8,4.7,x,y-.04,z+.16);
    lightPool(x,z,0xffc068,2.5,2.05,.56);
    lanterns.push({outer,light,phase});
  }

  lantern(-4.9,.22,1.33,.2);
  lantern(3.24,.42,1.50,2.1);
  lantern(5.78,.25,1.32,4);

  function fence(x,z,count) {
    const g=group(fixed,x,0,z), width=(count-1)*.58;
    for (let i=0; i<count; i++) {
      box(g,WOOD,i*.58,.29,0,.09,.60,.10);
      ball(g,SNOW,i*.58,.60,0,.071,.045,.073);
    }
    for (const y of [.21,.43]) box(g,0x875a45,width/2,y,0,width,.065,.07);
  }
  fence(-7.2,-.56,7);
  fence(5.8,-.39,5);

  const mailX=3.18, mailZ=2.04;
  const mailbox=group(fixed,mailX,0,mailZ);
  box(mailbox,WOOD,0,.44,0,.16,.88,.18);
  box(mailbox,RED,0,1.04,0,.71,.49,.53);
  ball(mailbox,RED,0,1.25,0,.355,.20,.265);
  box(mailbox,CREAM,0,1.05,.274,.53,.24,.038);
  box(mailbox,0x663644,0,1.10,.30,.34,.041,.020);
  box(mailbox,GOLD,.39,1.30,0,.043,.37,.043);
  box(mailbox,RED,.49,1.46,0,.22,.13,.045);

  // ==================== QUÀ VÀ NGƯỜI TUYẾT ====================

  function present(parent,color,size,ribbon=GOLD) {
    const p=group(parent);
    p.scale.setScalar(size);
    box(p,color,0,.34,0,.76,.68,.68);
    box(p,color,0,.68,0,.81,.13,.73);
    box(p,ribbon,0,.375,0,.12,.755,.745);
    box(p,ribbon,0,.375,0,.815,.755,.095);
    for (const s of [-1,1]) {
      ball(p,ribbon,s*.13,.81,0,.16,.069,.071).rotation.z=s*.38;
    }
    return p;
  }

  const obstacles = [];
  const wraps = [0xe7324d,0x11969c,0x345dc8,0x973cac,0xef882b,0x278048];

  for (let i=0; i<20; i++) {
    const a=i*TAU/20+.09*Math.sin(i*2), r=1.58+i%3*.28, size=.45+i%4*.105;
    const x=Math.cos(a)*r, z=treeZ+Math.sin(a)*r*.85;
    const gift=present(fixed,wraps[i%6],size,[GOLD,0xffcbe4,0xa7f0ed][i%3]);
    gift.position.set(x,.012,z);
    gift.rotation.y=a*.72;
    obstacles.push({x,z,r:.57*size});
  }

  function hat(parent,x,y,z,color,size=1,luminous=false) {
    const g=group(parent,x,y,z);
    g.scale.setScalar(size);
    g.rotation.z=-.12;
    ball(g,color,0,.083,0,.188,.169,.173);
    mesh(g,cylinder,CREAM,0,.014,0,.195,.065,.182);
    ball(g,CREAM,.035,.254,-.015,.059,.058,.059,luminous);

    if (luminous) {
      glow(g,color,.035,.254,-.015,.61,.96,x+y+size);
      for (let j=0; j<5; j++) {
        const a=j/5*TAU;
        ball(g,j%2?color:GOLD,.194*Math.cos(a),.021,.183*Math.sin(a),
          .029,.032,.029,true);
      }
    }
  }

  function snowman(x,z,size,scarf) {
    const g=group(fixed,x,0,z);
    g.scale.setScalar(size);
    ball(g,SNOW,0,.30,0,.36,.32,.34);
    ball(g,SNOW,0,.71,0,.267,.259,.26);
    ball(g,0xfffaf0,0,1.06,0,.226,.217,.216);
    for (const s of [-1,1]) {
      ball(g,0x282731,s*.081,1.10,.193,.026,.030,.019);
      rod(g,WOOD,[s*.22,.72,0],[s*.49,.88,.01],.023);
      rod(g,WOOD,[s*.40,.83,.01],[s*.44,.98,.018],.015);
    }
    mesh(g,cone,0xf28c37,0,1.037,.246,.052,.17,.053).rotation.x=Math.PI/2;
    for (let i=0;i<3;i++) ball(g,0x33303b,0,.77-i*.14,.249,.027,.028,.020);
    mesh(g,cylinder,scarf,0,.889,0,.236,.080,.224);
    box(g,scarf,.125,.772,.189,.078,.23,.039).rotation.z=.14;
    hat(g,0,1.23,0,scarf,1.14,true);
    obstacles.push({x,z,r:.39*size});
  }

  for (const args of [
    [-3.70,.22,.95,0x14888f],[2.25,.30,.86,RED],[6.05,-1.04,.66,0x487bc8],
    [-5.78,.88,.80,0xd84369],[-6.32,-.95,.65,0x4f88d6],
    [5.80,1.45,.79,0x149c8b],[7,-.75,.70,0x9561c6]
  ]) snowman(...args);

  // Gộp những vật đứng yên để giảm số lượt vẽ.
  fixed.updateWorldMatrix(true,true);
  const batches=new Map();
  fixed.traverse(obj=>{
    if (!obj.isMesh) return;
    const key=[obj.geometry.uuid,obj.material.uuid,obj.castShadow,obj.receiveShadow].join("/");
    if (!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(obj);
  });

  for (const list of batches.values()) {
    if (list.length<2) continue;
    const first=list[0];
    const inst=new T.InstancedMesh(first.geometry,first.material,list.length);
    inst.castShadow=first.castShadow;
    inst.receiveShadow=first.receiveShadow;
    list.forEach((obj,i)=>{
      inst.setMatrixAt(i,obj.matrixWorld);
      obj.parent.remove(obj);
    });
    scene.add(inst);
  }

  // ==================== TUẦN LỘC VÀ XE NOEL ====================

  function deer(parent) {
    const p=group(parent), fur=0xa66b46, warm=0xbb8056, pale=0xe5c7a0, antler=0x9a704d;
    ball(p,fur,0,.79,-.026,.227,.273,.491).rotation.x=-.055;
    ball(p,fur,0,.80,-.31,.21,.254,.244);
    ball(p,warm,0,.87,.238,.205,.284,.222);
    ball(p,warm,0,1.06,.31,.148,.30,.147).rotation.x=.32;
    ball(p,pale,0,1.012,.408,.114,.202,.077).rotation.x=.29;
    const head=group(p,0,1.312,.428);
    ball(head,warm,0,0,0,.155,.169,.203);
    ball(head,pale,0,-.061,.160,.117,.088,.143);
    ball(head,0xc53b47,0,-.043,.280,.069,.052,.059);

    for (const s of [-1,1]) {
      ball(head,0x302731,s*.132,.025,.084,.027,.034,.026);
      ball(head,CREAM,s*.145,.035,.10,.009,.010,.008,true);
      const ear=group(head,s*.125,.076,-.047);
      ear.rotation.z=-s*.84;
      ball(ear,fur,0,.093,0,.065,.139,.049);
      ball(ear,0xd79d82,0,.103,.035,.039,.089,.018);
      const a=[s*.09,.132,-.06], b=[s*.17,.305,-.11], c=[s*.245,.445,-.147];
      rod(head,antler,a,b,.032);
      rod(head,antler,b,c,.026);
      rod(head,antler,c,[s*.305,.54,-.10],.017);
      rod(head,antler,b,[s*.255,.385,.014],.021);
      rod(head,antler,c,[s*.166,.54,-.11],.015);
    }

    ball(p,pale,0,.90,-.50,.064,.129,.085).rotation.x=-.60;
    const legs=[];
    for (const z of [-.285,.253]) for (const x of [-.133,.133]) {
      const joint=group(p,x,.686,z);
      const knee=z<0?.066:-.019, ankle=z<0?-.060:.008;
      ball(joint,fur,0,-.122,knee*.42,.069,.184,.083);
      rod(joint,warm,[0,-.19,knee],[0,-.404,ankle],.044);
      rod(joint,0x694833,[0,-.404,ankle],[0,-.615,ankle+.024],.031);
      ball(joint,0x42343c,0,-.636,ankle+.049,.049,.049,.075);
      legs.push(joint);
    }
    mesh(p,cylinder,RED,0,1.105,.331,.153,.055,.147).rotation.x=.31;
    ball(p,GOLD,0,1.059,.477,.044,.049,.040);
    return {p,legs};
  }

  const walker=deer(scene);
  const team=group(scene);
  const flyer=deer(team);
  flyer.p.position.z=.94;
  const sleigh=group(team,0,.19,-.68);

  box(sleigh,RED,0,.29,0,.80,.34,1.06);
  box(sleigh,RED,0,.55,-.51,.83,.56,.15);
  for (const s of [-1,1]) {
    box(sleigh,RED,s*.40,.45,0,.12,.36,1.12);
    rod(sleigh,GOLD,[s*.33,-.09,-.65],[s*.33,-.09,.65],.046);
    rod(sleigh,GOLD,[s*.33,-.09,.65],[s*.33,.08,.85],.046);
    for (const z of [-.32,.32]) rod(sleigh,GOLD,[s*.33,.13,z],[s*.33,-.09,z],.04);
    rod(team,0xe9c98a,[s*.32,.62,-.20],[s*.15,.91,1.15],.017);
  }
  ball(sleigh,RED,0,.76,0,.27,.33,.24);
  ball(sleigh,0xecb48e,0,1.10,.04,.21,.23,.20);
  ball(sleigh,CREAM,0,1.015,.18,.19,.19,.12);
  ball(sleigh,0xe3a783,0,1.12,.243,.064,.055,.060);
  mesh(sleigh,cone,RED,0,1.39,0,.25,.43,.24);
  ball(sleigh,CREAM,0,1.23,0,.247,.072,.238);
  ball(sleigh,CREAM,0,1.61,0,.064,.064,.064);
  team.visible=false;

  const path=points=>new T.CatmullRomCurve3(points,false,"centripetal");
  const walk=path([
    v(5.75,0,-4.12),v(4.10,0,-4.38),v(1.55,0,-4.10),
    v(-1.50,0,-3.55),v(-3.22,0,-2.15),v(-3.12,0,.40),
    v(-2.12,0,2.45),v(.10,0,3.18),v(2.12,0,2.63),
    v(3.93,0,2.44),v(houseX,0,1.24),v(houseX,0,.39),v(houseX,0,doorZ-.85)
  ]);
  const takeoff=path([
    v(houseX,.05,doorZ-.94),v(houseX,.07,doorZ+.84),v(4.19,.50,2.03),
    v(3.55,1.65,3.40),v(2.05,3.04,4.32),v(0,4.16,4.85)
  ]);
  const delivery=path([
    v(0,4.16,4.85),v(-3.35,4.63,3.65),v(-5.42,4.98,.34),
    v(-4.32,5.34,-3.05),v(-1.48,5.53,-4.72),v(1.53,5.36,-4.32),
    v(2.36,5.15,-2.51),v(1.35,5.02,-.22),v(-.95,4.90,1.98),
    v(-1.22,4.73,3.41),v(.10,4.65,4.55),v(2.15,4.65,4.55),
    v(4.20,4.65,4.55),v(6.25,4.65,4.55)
  ]);
  delivery.arcLengthDivisions=900;
  delivery.updateArcLengths();

  const tangent=v();
  function follow(obj,curve,u) {
    curve.getPointAt(u,obj.position);
    curve.getTangentAt(u,tangent);
    obj.rotation.set(-Math.asin(clamp(tangent.y,-1,1))*.70,
      Math.atan2(tangent.x,tangent.z),0,"YXZ");
  }

  const takeoffAt=WALK_SECONDS+1.55;
  const flyAt=takeoffAt+TAKEOFF_SECONDS;
  const speed=delivery.getLength()/FLIGHT_SECONDS;
  const releaseAt=[.072,.252,.795,.963];
  const finalRelease=releaseAt[releaseAt.length-1];
  const exitDirection=delivery.getTangentAt(finalRelease);
  const exitOrigin=delivery.getPointAt(finalRelease);
  const frustum=new T.Frustum(), projection=new T.Matrix4();
  const vehicleSphere=new T.Sphere(v(),2.9);
  let finished=false, nextGift=0;

  // Tính điểm thả một lần để đường đi của chim và vị trí quà luôn khớp.
  sleigh.updateMatrix();
  const releasePose=new T.Object3D();
  const drops=releaseAt.map(u=>{
    follow(releasePose,delivery,u);
    releasePose.rotation.z=.075*Math.sin(u*TAU);
    releasePose.updateMatrix();
    const start=v(0,.42,-.46).applyMatrix4(sleigh.matrix).applyMatrix4(releasePose.matrix);
    const drift=tangent.clone().multiplyScalar(.62);
    obstacles.push({x:start.x+drift.x,z:start.z+drift.z,r:.54});
    return {start,drift};
  });

  const hitMat=new T.MeshBasicMaterial({visible:false});
  const mailHit=new T.Mesh(cube,hitMat);
  mailHit.position.set(mailX,.93,mailZ);
  mailHit.scale.set(.96,1.51,.78);
  scene.add(mailHit);

  const gifts=[], giftHits=[];
  function dropGift(index) {
    const p=present(scene,GIFTS[index].color,.80);
    const {start,drift}=drops[index];
    p.position.copy(start);
    const hit=new T.Mesh(sphere,hitMat);
    hit.position.y=.40;
    hit.scale.set(.64,.69,.62);
    hit.userData.gift=index;
    p.add(hit);
    giftHits.push(hit);
    gifts.push({
      p,index,start,drift,age:0,
      halo:glow(p,0xffdc92,0,.40,0,1.6,.50)
    });
  }

  function moveSanta(t) {
    team.visible=t>=takeoffAt && !finished;
    if (!team.visible) return;

    if (t<flyAt) {
      const u=clamp((t-takeoffAt)/TAKEOFF_SECONDS,0,1);
      follow(team,takeoff,u);
      team.scale.setScalar(.54+.46*u);
    } else {
      team.scale.setScalar(1);
      const progress=(t-flyAt)/FLIGHT_SECONDS;
      const u=Math.min(progress,finalRelease);
      follow(team,delivery,u);
      team.rotation.z=.075*Math.sin(u*TAU);

      while (nextGift<drops.length && progress>=releaseAt[nextGift]) {
        dropGift(nextGift++);
      }

      if (progress>=finalRelease) {
        // Sau hộp cuối: đúng tiếp tuyến, đúng tốc độ, không đổi hướng theo camera.
        const seconds=(progress-finalRelease)*FLIGHT_SECONDS;
        team.position.copy(exitOrigin).addScaledVector(exitDirection,speed*seconds);
        camera.updateMatrixWorld();
        projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
        frustum.setFromProjectionMatrix(projection);
        vehicleSphere.center.copy(team.position);
        if (!frustum.intersectsSphere(vehicleSphere)) {
          finished=true;
          team.visible=false;
        }
      }
    }

    flyer.legs.forEach((leg,i)=>{
      leg.rotation.x=.24+Math.sin(t*6.4+i*2.1)*.31;
    });
  }

  function updateGifts(dt,t) {
    for (const gift of gifts) {
      const {p,index,start,drift}=gift;
      if (gift.age<FALL_SECONDS) {
        gift.age=Math.min(FALL_SECONDS,gift.age+dt);
        const u=gift.age/FALL_SECONDS, sway=Math.sin(Math.PI*u), phase=index*1.72;
        p.position.set(
          start.x+drift.x*u+.25*sway*Math.sin(TAU*u+phase),
          T.MathUtils.lerp(start.y,.032,u*(.65+.35*u)),
          start.z+drift.z*u+.14*sway*Math.cos(TAU*u+phase)
        );
        p.rotation.y+=dt*.72;
        p.rotation.z=.16*sway*Math.sin(gift.age*2.1+phase);
        p.rotation.x=.07*sway*Math.cos(gift.age*1.8+phase);
      }
      gift.halo.material.opacity=.44+.12*Math.sin(t*2.5+index);
    }
  }

  // ==================== CHIM CÁNH CỤT ====================

  function penguin(x,z,color,size,index) {
    const p=group(scene,x,0,z), coat=0x17273b;
    p.scale.setScalar(size);
    ball(p,coat,0,.38,0,.272,.358,.236);
    ball(p,CREAM,0,.365,.142,.208,.264,.120);
    const head=group(p,0,.70,0);
    ball(head,coat,0,.004,.015,.237,.225,.214);
    const wings=[],feet=[];

    for (const s of [-1,1]) {
      ball(head,CREAM,s*.079,.003,.166,.117,.128,.071);
      ball(head,0x242131,s*.092,.035,.229,.031,.039,.020);
      ball(head,0xffffff,s*.094-.007,.048,.245,.009,.011,.007,true);
      ball(head,0xf2b4ab,s*.135,-.024,.213,.038,.021,.013);
      const wing=group(p,s*.224,.50,-.006);
      ball(wing,coat,s*.028,-.12,0,.069,.170,.102).rotation.z=s*.21;
      wings.push(wing);
      const foot=group(p,s*.112,.061,.036);
      ball(foot,0xefad59,0,-.016,.073,.096,.044,.127);
      feet.push(foot);
    }

    ball(head,0xf2ad54,0,-.033,.233,.055,.029,.068);
    hat(head,0,.164,.009,color,1.11);
    mesh(p,cylinder,color,0,.544,.012,.220,.071,.207);
    box(p,color,.127,.442,.174,.074,.221,.039).rotation.z=.16;
    return {
      p,head,wings,feet,x,z,index,angle:index*2.21,step:index*1.73,
      radiusX:.55+index%3*.13,radiusZ:.30+index%4*.065,
      speed:.68+index%4*.115,facing:0,walking:true,
      remaining:1.3+index%5*.67,stops:0,energy:1
    };
  }

  const flock=[];
  const birdSpecs=[
    [-4.42,2.15,0xd33650,.95],[-3.35,3.20,0x1f959d,1.03],
    [1.92,3.16,0x7354b6,.87],[-5.22,2.62,0xe6a52e,.78],
    [-2.18,3.84,0x497fd0,.83],[-.72,3.65,0xe45c89,.67],
    [3.78,3.55,0x299f95,.79],[5.10,2.68,0xbe4266,.89],
    [6.72,1.35,0x8657c6,.73],[-6.48,1.88,0x299696,.69]
  ];
  obstacles.push({x:mailX,z:mailZ,r:.42});

  function routeIsClear(b,size) {
    for (let i=0;i<240;i++) {
      const a=i/240*TAU;
      const x=b.x+b.radiusX*Math.sin(a);
      const z=b.z+b.radiusZ*Math.sin(2*a+b.index*.31);
      for (const o of obstacles) {
        const r=o.r+.31*size+.12;
        if ((x-o.x)**2+(z-o.z)**2<r*r) return false;
      }
    }
    return true;
  }

  birdSpecs.forEach(([x,z,color,size],i)=>{
    const b=penguin(x,z,color,size,i);
    // Nếu đường cũ chạm quà, thử dịch cả đường ra sân trước.
    for (const shift of [0,.65,1.3,2]) {
      b.z=z+shift;
      if (routeIsClear(b,size)) {
        flock.push(b);
        return;
      }
    }
    scene.remove(b.p);
  });

  function moveBird(b,dt,t) {
    b.remaining-=dt;
    if (b.remaining<=0) {
      b.walking=!b.walking;
      if (b.walking) b.remaining=2.8+(b.index+b.stops)%5*.50;
      else {
        b.stops++;
        b.remaining=.72+(b.index+b.stops)%4*.23;
      }
    }

    b.energy=T.MathUtils.lerp(b.energy,b.walking?1:0,1-Math.exp(-7*dt));
    const e=b.energy, rest=1-e;
    b.angle+=dt*b.speed*e;
    b.step+=dt*(7.1+b.index%3)*e;
    const a=b.angle, s=b.step, phase=b.index*.31;
    const dx=b.radiusX*Math.cos(a), dz=2*b.radiusZ*Math.cos(2*a+phase);
    const diff=Math.atan2(dx,dz)-b.facing;
    b.facing+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-5.4*dt))*e;

    b.p.position.set(b.x+b.radiusX*Math.sin(a),.017+.048*Math.abs(Math.sin(s))*e,
      b.z+b.radiusZ*Math.sin(2*a+phase));
    b.p.rotation.set(.055*e,b.facing,.125*Math.sin(s)*e,"YXZ");
    b.head.rotation.y=.10*Math.sin(s*.5)*e+.52*Math.sin(t*2.05+b.index)*rest;
    b.head.rotation.z=.055*Math.sin(s)*e+.14*Math.sin(t*2.3+b.index*.8)*rest;
    b.head.rotation.x=.045*Math.cos(s*2)*e+.07*Math.sin(t*2.8+b.index)*rest;

    for (let k=0;k<2;k++) {
      const side=k===0?-1:1;
      const wave=k===b.index%2?rest*(.39+.25*Math.sin(t*7.2+b.index)):0;
      b.wings[k].rotation.z=side*(.13+.17*Math.cos(s)*e+wave);
      b.wings[k].rotation.x=side*.34*Math.sin(s)*e;
      b.feet[k].rotation.x=side*.45*Math.sin(s)*e;
      b.feet[k].position.y=.061+.049*Math.max(0,side*Math.sin(s))*e;
    }
  }

  // ==================== SAO TRỜI VÀ TUYẾT ====================

  const stars=[];
  for (let i=0;i<1100;i++) {
    const a=Math.random()*TAU, y=.04+Math.random()*.95, r=64*Math.sqrt(1-y*y);
    stars.push(r*Math.cos(a),64*y,r*Math.sin(a));
  }
  const skyGeo=new T.BufferGeometry();
  skyGeo.setAttribute("position",new T.Float32BufferAttribute(stars,3));
  scene.add(new T.Points(skyGeo,new T.PointsMaterial({
    map:soft,color:0xe9eeff,size:.19,transparent:true,opacity:.91,
    depthWrite:false,fog:false,blending:T.AdditiveBlending
  })));

  function snowLayer(count,span,height,near) {
    const pos=new Float32Array(count*3), sizes=new Float32Array(count);
    for (let i=0;i<count;i++) {
      pos[i*3]=(Math.random()-.5)*span;
      pos[i*3+1]=Math.random()*height;
      pos[i*3+2]=(Math.random()-.5)*span;
      sizes[i]=near ? .045+Math.random()*.060 : .028+Math.random()*.043;
    }

    const geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute("aDiameter",new T.BufferAttribute(sizes,1));

    const m=new T.ShaderMaterial({
      transparent:true,depthTest:true,depthWrite:false,blending:T.NormalBlending,
      uniforms:{
        uHeight:{value:canvas.height},
        uDpr:{value:renderer.getPixelRatio()},
        uNear:{value:near?1:0}
      },
      vertexShader:`
        attribute float aDiameter;
        uniform float uHeight,uDpr,uNear;
        void main() {
          vec4 mv=modelViewMatrix*vec4(position,1.0);
          gl_Position=projectionMatrix*mv;
          float size=aDiameter*uHeight*projectionMatrix[1][1]/max(.15,-2.0*mv.z);
          gl_PointSize=clamp(size,mix(1.8,3.0,uNear)*uDpr,mix(5.5,10.0,uNear)*uDpr);
        }
      `,
      fragmentShader:`
        uniform float uNear;
        void main() {
          float r=length(gl_PointCoord*2.0-1.0);
          if(r>=1.0) discard;
          float core=1.0-smoothstep(.30,.86,r);
          vec3 color=mix(vec3(.55,.68,.87),vec3(1.0),core);
          float alpha=(1.0-smoothstep(.72,1.0,r))*mix(.76,.94,uNear);
          gl_FragColor=vec4(color,alpha);
        }
      `
    });

    const flakes=new T.Points(geo,m);
    flakes.frustumCulled=false;
    scene.add(flakes);
    return {pos,geo,m,span,height};
  }

  const snowfall=[snowLayer(860,38,17,false),snowLayer(245,25,13,true)];

  // ==================== KÉO, ZOOM VÀ CHẠM ====================

  const ray=new T.Raycaster(), pointer=new T.Vector2();
  const activePointers=new Set();
  let press=null;

  function pick(x,y) {
    const r=canvas.getBoundingClientRect();
    pointer.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects(giftHits,false)[0];
    if (hit) return hit.object;
    return ray.intersectObject(mailHit,false)[0]?.object || null;
  }

  canvas.addEventListener("pointerdown",event=>{
    activePointers.add(event.pointerId);
    if (event.button!==0 || activePointers.size!==1) {
      press=null;
      return;
    }
    press={id:event.pointerId,x:event.clientX,y:event.clientY,
      target:pick(event.clientX,event.clientY)};
  });

  canvas.addEventListener("pointermove",event=>{
    if (press && Math.hypot(event.clientX-press.x,event.clientY-press.y)>8) press=null;
    if (!event.buttons && event.pointerType==="mouse") {
      canvas.classList.toggle("hot",Boolean(pick(event.clientX,event.clientY)));
    }
  });

  window.addEventListener("pointerup",event=>{
    activePointers.delete(event.pointerId);
    if (!press || event.pointerId!==press.id) return;
    const tap=press;
    press=null;
    if (Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>8) return;
    if (tap.target===mailHit) openLock();
    else if (tap.target) openPhoto(tap.target.userData.gift);
  });

  window.addEventListener("pointercancel",event=>{
    activePointers.delete(event.pointerId);
    press=null;
  });
  window.addEventListener("blur",()=>{
    activePointers.clear();
    press=null;
  });

  // ==================== VẼ TỪNG KHUNG HÌNH ====================

  const beacon=v(mailX,2.12,mailZ), screen=v();
  const clock=new T.Clock();
  let t=0;
  hint.textContent="Kéo để xoay · Cuộn hoặc chụm để zoom · Click để phát nhạc";

  function animate() {
    requestAnimationFrame(animate);
    const realDt=Math.min(clock.getDelta(),.05);
    const paused=lock.open || photo.open;
    const dt=paused?0:realDt;
    t+=dt;

    orbit.enabled=!paused;
    orbit.update();

    const entry=clamp((t-WALK_SECONDS+2.8)/.9,0,1)*clamp((WALK_SECONDS+.52-t)/.57,0,1);
    const exit=clamp((t-takeoffAt+.64)/.58,0,1)*clamp((takeoffAt+3.15-t)/.86,0,1);
    const opening=Math.max(entry,exit);
    hinge.rotation.y=-opening*Math.PI*.52;
    doorGlow.material.opacity=.18+.68*opening;

    walker.p.visible=t<WALK_SECONDS;
    if (walker.p.visible) {
      follow(walker.p,walk,clamp(t/WALK_SECONDS,0,1));
      walker.p.position.y+=Math.abs(Math.sin(t*6.1))*.032;
      walker.legs.forEach((leg,i)=>{
        leg.rotation.x=Math.sin(t*6.1+(i===0||i===3?0:Math.PI))*.46;
      });
    }

    moveSanta(t);
    updateGifts(dt,t);
    for (const bird of flock) moveBird(bird,dt,t);

    star.rotation.y=.26*Math.sin(t*.64);
    starHalo.scale.setScalar(3.15+.19*Math.sin(t*1.55));
    sparks.forEach((spark,i)=>{
      const a=t*.73+i*2.4, r=.34+i%4*.093;
      spark.position.set(r*Math.cos(a),starY+.47*Math.sin(a+i),treeZ+r*Math.sin(a));
    });

    for (const pulse of pulses) {
      pulse.m.opacity=pulse.strength*(.84+.16*Math.sin(t*2.05+pulse.phase));
    }
    for (const lamp of lanterns) {
      const breath=.5+.5*Math.sin(t*1.85+lamp.phase);
      lamp.outer.material.opacity=.68+.18*breath;
      lamp.outer.scale.setScalar(1.76+.17*breath);
      lamp.light.intensity=2.65+.34*breath;
    }
    ledMat.uniforms.time.value=t;
    ledMat.uniforms.height.value=canvas.height;

    snowfall.forEach(({pos,geo,m,span,height},layer)=>{
      m.uniforms.uHeight.value=canvas.height;
      if (dt===0) return;

      for (let i=0;i<pos.length;i+=3) {
        pos[i]+=(.15+.13*Math.sin(t*.6+i))*dt;
        pos[i+1]-=(.59+layer*.27+(i%7)*.078)*dt;
        if (pos[i+1]<0) pos[i+1]=height;
        if (pos[i]>span/2) pos[i]=-span/2;
      }
      geo.attributes.position.needsUpdate=true;
    });

    camera.updateMatrixWorld();
    screen.copy(beacon).project(camera);
    mail.hidden=paused || Math.abs(screen.x)>1 || Math.abs(screen.y)>1 ||
      screen.z < -1 || screen.z>1;

    if (!mail.hidden) {
      const x=(screen.x*.5+.5)*world.clientWidth;
      const y=(.5-screen.y*.5)*world.clientHeight;
      mail.style.transform=`translate(${x-27}px,${y-27}px)`;
    }

    renderer.render(scene,camera);
  }

  animate();
}