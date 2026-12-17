import * as THREE from 'three';

export class LightingEnvironment {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.lights = [];
    this.groundGroup = new THREE.Group();
    this.scene.add(this.groundGroup);
    this.treeInstancedGroup = new THREE.Group();
    this.groundGroup.add(this.treeInstancedGroup);
    this.cafeGroup = new THREE.Group();
    this.groundGroup.add(this.cafeGroup);
    this.vehicles = [];
    this.pedestrians = [];

    this.initSiteTextures();
    this.setupEnvironmentReflections();
    this.setupSky();
    this.setupLighting();
    this.setupTopographyAndRoads();
    this.setupOutdoorCafeAndPlanters();
    this.setupForestAndStreetTrees();
    this.setupStreetlamps();
    this.setupTrafficAndPedestrians();
    this.setupGridLines();
  }

  createRng(seed = 4242) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    drawFn(canvas.getContext('2d'), size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  initSiteTextures() {
    // Architectural Granite Plaza Pavers
    this.plazaTex = this.makeCanvasTex(512, (ctx, s) => {
      const rnd = this.createRng(11);
      ctx.fillStyle = '#C9C7C2';
      ctx.fillRect(0, 0, s, s);
      const step = s / 8;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const v = 192 + Math.floor(rnd() * 18);
          ctx.fillStyle = `rgb(${v}, ${v - 1}, ${v - 4})`;
          ctx.fillRect(c * step + 1, r * step + 1, step - 2, step - 2);
        }
      }
      ctx.strokeStyle = 'rgba(110, 108, 102, 0.30)';
      ctx.lineWidth = 1.5;
      for (let p = 0; p <= s; p += step) {
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(s, p); ctx.stroke();
      }
      for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(60,58,54,0.07)';
        ctx.fillRect(rnd() * s, rnd() * s, 2, 2);
      }
    }, 10, 8, true);

    // Weathered Dark Asphalt
    this.asphaltTex = this.makeCanvasTex(512, (ctx, s) => {
      const rnd = this.createRng(22);
      ctx.fillStyle = '#3B3E42';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 16000; i++) {
        const v = 42 + Math.floor(rnd() * 44);
        ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
        ctx.fillRect(rnd() * s, rnd() * s, 2, 2);
      }
      // Subtle weathered tire track sheen
      ctx.fillStyle = 'rgba(25,27,30,0.14)';
      ctx.fillRect(0, s * 0.22, s, s * 0.12);
      ctx.fillRect(0, s * 0.66, s, s * 0.12);
    }, 10, 1, true);

    // Natural Olive / Woodland Parkland Grass
    this.grassTex = this.makeCanvasTex(512, (ctx, s) => {
      const rnd = this.createRng(33);
      ctx.fillStyle = '#53643A';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 220; i++) {
        const x = rnd() * s;
        const y = rnd() * s;
        const r = 10 + rnd() * 42;
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        g.addColorStop(0, rnd() > 0.45 ? 'rgba(112, 128, 72, 0.28)' : 'rgba(54, 68, 36, 0.30)');
        g.addColorStop(1, 'rgba(83, 100, 58, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 10000; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(130,145,86,0.16)' : 'rgba(42,54,28,0.18)';
        ctx.fillRect(rnd() * s, rnd() * s, 2, 2);
      }
    }, 22, 22, true);

    // Dappled Deciduous Leaf Canopy Texture (albedo + bump)
    this.foliageTex = this.makeCanvasTex(256, (ctx, s) => {
      const rnd = this.createRng(44);
      ctx.fillStyle = '#B8C29F';
      ctx.fillRect(0, 0, s, s);
      const shades = ['#C9D4B0', '#A4B08A', '#8C9A74', '#DCE4C4', '#74825E'];
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = shades[Math.floor(rnd() * shades.length)];
        ctx.beginPath();
        ctx.ellipse(rnd() * s, rnd() * s, 3 + rnd() * 6, 2 + rnd() * 4, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 2, 2, true);

    this.barkTex = this.makeCanvasTex(128, (ctx, s) => {
      const rnd = this.createRng(55);
      ctx.fillStyle = '#4B3D2F';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 3) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(34,26,18,0.35)' : 'rgba(110,92,70,0.22)';
        ctx.fillRect(x, 0, 2, s);
      }
    }, 1, 2, true);
  }

  getTopoHeight(vx, vy) {
    const dx = Math.max(0, 22 - vx, vx - 158);
    const dy = Math.max(0, 10 - vy, vy - 130);
    const distOut = Math.hypot(dx, dy);
    if (distOut <= 0) return -0.35;
    const blend = Math.min(1, distOut / 42);
    const hills =
      Math.sin(vx * 0.028) * Math.cos(vy * 0.024) * 7.5 +
      Math.sin(vx * 0.065 + 1.1) * 2.4 +
      Math.cos(vy * 0.055) * 2.1;
    return -0.35 + blend * (Math.max(0, hills) + distOut * 0.032);
  }

  setupEnvironmentReflections() {
    if (!this.renderer) return;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();

    // Z-up reflection dome so vertical curtain walls reflect sky/clouds above & trees below
    const envScene = new THREE.Scene();
    const domeGeo = new THREE.SphereGeometry(50, 32, 16);
    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vPos;
        void main() {
          vec3 dir = normalize(vPos);
          float h = dir.z;
          vec3 skyTop = vec3(0.28, 0.48, 0.78);
          vec3 horizon = vec3(0.86, 0.90, 0.94);
          vec3 treeLine = vec3(0.24, 0.30, 0.18);
          vec3 ground = vec3(0.18, 0.22, 0.15);
          vec3 col = h >= 0.0
            ? mix(horizon, skyTop, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(treeLine, ground, pow(clamp(-h, 0.0, 1.0), 0.45));
          // Subtle bright cloud band near horizon
          float cloudBand = smoothstep(0.02, 0.18, h) * (1.0 - smoothstep(0.22, 0.45, h));
          col += vec3(0.16, 0.16, 0.15) * cloudBand * (0.5 + 0.5 * sin(dir.x * 8.0 + dir.y * 5.0));
          // Sun specular hotspot matching main directional light
          float sunDot = max(dot(dir, normalize(vec3(0.55, -0.45, 0.70))), 0.0);
          col += vec3(1.0, 0.96, 0.88) * pow(sunDot, 28.0) * 1.9;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    envScene.add(new THREE.Mesh(domeGeo, domeMat));

    const envRT = pmrem.fromScene(envScene, 0.04);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 1.05;
    pmrem.dispose();
  }

  setupSky() {
    const skyGeo = new THREE.SphereGeometry(950, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x5B86BD) },
        horizonColor: { value: new THREE.Color(0xDCE4E8) },
        groundColor: { value: new THREE.Color(0x4F5E39) }
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 groundColor;
        varying vec3 vWorldPosition;
        void main() {
          // Correct Z-up zenith direction
          float h = normalize(vWorldPosition - vec3(90.0, 70.0, 0.0)).z;
          if (h > 0.0) {
            gl_FragColor = vec4(mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55)), 1.0);
          } else {
            gl_FragColor = vec4(mix(horizonColor, groundColor, pow(clamp(-h, 0.0, 1.0), 0.35)), 1.0);
          }
        }
      `
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.scene.add(this.skyMesh);
    this.scene.fog = new THREE.FogExp2(0xCFD6D2, 0.00072);
  }

  setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xDCE7F2, 0x4A543B, 0.85);
    this.scene.add(this.hemiLight);
    this.lights.push(this.hemiLight);

    // Warm Crisp Mid-Afternoon Sun from South-East to separate South & West facades
    this.sunLight = new THREE.DirectionalLight(0xFFF6E8, 2.75);
    this.sunLight.position.set(175, -110, 150);
    this.sunLight.target.position.set(90, 70, 10);
    this.scene.add(this.sunLight.target);
    this.sunLight.castShadow = true;

    this.sunLight.shadow.mapSize.width = 4096;
    this.sunLight.shadow.mapSize.height = 4096;
    this.sunLight.shadow.camera.near = 40;
    this.sunLight.shadow.camera.far = 480;

    const d = 128;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0002;
    this.sunLight.shadow.normalBias = 0.03;

    this.scene.add(this.sunLight);
    this.lights.push(this.sunLight);

    // Soft Cool Sky Bounce Rim Light on shaded West/North faces
    this.fillLight = new THREE.DirectionalLight(0xB8D2EC, 0.72);
    this.fillLight.position.set(-120, 140, 85);
    this.scene.add(this.fillLight);
    this.lights.push(this.fillLight);
  }

  setupTopographyAndRoads() {
    // Contoured Wooded Parkland Topography
    const topoGeo = new THREE.PlaneGeometry(760, 760, 96, 96);
    const pos = topoGeo.attributes.position;
    const colors = [];
    const cValley = new THREE.Color(0x9BA388);
    const cMid = new THREE.Color(0x889472);
    const cRidge = new THREE.Color(0x707D5C);

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i) + 90;
      const vy = pos.getY(i) + 70;
      const z = this.getTopoHeight(vx, vy);
      pos.setZ(i, z);

      const t = THREE.MathUtils.clamp((z + 0.35) / 14.0, 0, 1);
      const col = cValley.clone().lerp(t < 0.5 ? cMid : cRidge, t);
      colors.push(col.r, col.g, col.b);
    }
    topoGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    topoGeo.computeVertexNormals();

    const topoMat = new THREE.MeshStandardMaterial({
      map: this.grassTex,
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.0
    });
    this.grassMesh = new THREE.Mesh(topoGeo, topoMat);
    this.grassMesh.position.set(90, 70, 0);
    this.grassMesh.receiveShadow = true;
    this.groundGroup.add(this.grassMesh);

    // Granite Stone Plaza Apron meeting road curbs seamlessly (X [43..137], Y [31..109])
    const plazaGeo = new THREE.BoxGeometry(94, 78, 0.36);
    const plazaMat = new THREE.MeshStandardMaterial({
      map: this.plazaTex,
      bumpMap: this.plazaTex,
      bumpScale: 0.015,
      roughness: 0.80,
      metalness: 0.03
    });
    this.plazaMesh = new THREE.Mesh(plazaGeo, plazaMat);
    this.plazaMesh.position.set(90, 70, -0.18);
    this.plazaMesh.receiveShadow = true;
    this.groundGroup.add(this.plazaMesh);

    // Concrete Perimeter Curb Lip around Plaza
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xB8B6B0, roughness: 0.82 });
    const curbs = [
      [43.0, 31.0, 137.0, 31.35],
      [43.0, 108.65, 137.0, 109.0],
      [43.0, 31.0, 43.35, 109.0],
      [136.65, 31.0, 137.0, 109.0]
    ];
    curbs.forEach(([x0, y0, x1, y1]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.14), curbMat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -0.02);
      m.receiveShadow = true;
      this.groundGroup.add(m);
    });

    // Textured Asphalt Roads extending smoothly to the wooded edges
    const roadMatH = new THREE.MeshStandardMaterial({ map: this.asphaltTex, roughness: 0.90, metalness: 0.02 });
    const roadTexV = this.asphaltTex.clone();
    roadTexV.needsUpdate = true;
    roadTexV.rotation = Math.PI / 2;
    roadTexV.center.set(0.5, 0.5);
    const roadMatV = new THREE.MeshStandardMaterial({ map: roadTexV, roughness: 0.90, metalness: 0.02 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xE5E7E6 });

    const roads = [
      { w: 460, d: 14, x: 90, y: 24, horiz: true },
      { w: 460, d: 14, x: 90, y: 116, horiz: true },
      { w: 14, d: 460, x: 36, y: 70, horiz: false },
      { w: 14, d: 460, x: 144, y: 70, horiz: false }
    ];

    roads.forEach((r) => {
      const rMesh = new THREE.Mesh(
        new THREE.BoxGeometry(r.w, r.d, 0.28),
        r.horiz ? roadMatH : roadMatV
      );
      rMesh.position.set(r.x, r.y, -0.18);
      rMesh.receiveShadow = true;
      this.groundGroup.add(rMesh);

      if (r.horiz) {
        for (let lx = r.x - r.w / 2 + 4; lx < r.x + r.w / 2 - 4; lx += 8.0) {
          if (Math.abs(lx - 36) < 9 || Math.abs(lx - 144) < 9) continue;
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.20), lineMat);
          dash.position.set(lx, r.y, -0.025);
          this.groundGroup.add(dash);
        }
      } else {
        for (let ly = r.y - r.d / 2 + 4; ly < r.y + r.d / 2 - 4; ly += 8.0) {
          if (Math.abs(ly - 24) < 9 || Math.abs(ly - 116) < 9) continue;
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 3.4), lineMat);
          dash.position.set(r.x, ly, -0.025);
          this.groundGroup.add(dash);
        }
      }
    });

    // Crisp Pedestrian Zebra Crosswalks at 4 corner intersections
    const corners = [
      { cx: 36, cy: 24 },
      { cx: 144, cy: 24 },
      { cx: 36, cy: 116 },
      { cx: 144, cy: 116 }
    ];
    corners.forEach(({ cx, cy }) => {
      const xOffset = cx < 90 ? 1 : -1;
      const yOffset = cy < 70 ? 1 : -1;
      for (let i = -5; i <= 5; i += 1.65) {
        const s1 = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.65), lineMat);
        s1.position.set(cx + xOffset * 9.5, cy + i, -0.02);
        this.groundGroup.add(s1);
        const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 3.0), lineMat);
        s2.position.set(cx + i, cy + yOffset * 9.5, -0.02);
        this.groundGroup.add(s2);
      }
    });

    // West-Side Indented Parking Bay with Marked Stalls (matches reference left apron!)
    const parkPad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 38.0, 0.08), roadMatH);
    parkPad.position.set(46.6, 68.0, 0.01);
    parkPad.receiveShadow = true;
    this.groundGroup.add(parkPad);

    for (let py = 50.0; py <= 86.0; py += 3.6) {
      const pLine = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.14), lineMat);
      pLine.position.set(46.4, py, 0.056);
      this.groundGroup.add(pLine);
    }
  }

  setupOutdoorCafeAndPlanters() {
    const planterStone = new THREE.MeshStandardMaterial({ color: 0xCAC7C0, roughness: 0.80 });
    const soilGreen = new THREE.MeshStandardMaterial({ color: 0x455830, roughness: 0.94 });
    const umbrellaCanvas = new THREE.MeshStandardMaterial({ color: 0xE2D7C5, roughness: 0.86, side: THREE.DoubleSide });
    const poleDark = new THREE.MeshStandardMaterial({ color: 0x333230, roughness: 0.45, metalness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x9C6E44, roughness: 0.65 });

    // Raised concrete planters bordering the plaza corners & South storefront
    const planterBoxes = [
      { x: 52.5, y: 36.2, w: 6.2, d: 2.2 },
      { x: 64.0, y: 35.8, w: 5.5, d: 2.0 },
      { x: 108.5, y: 35.8, w: 6.2, d: 2.0 },
      { x: 120.5, y: 35.8, w: 5.5, d: 2.0 },
      { x: 46.8, y: 42.5, w: 5.2, d: 2.6 },
      { x: 46.8, y: 94.0, w: 5.2, d: 2.6 }
    ];

    const shrubGeo = new THREE.DodecahedronGeometry(0.68, 1);
    const shrubColors = [0x4B6233, 0x5E743D, 0x3E5128, 0x6D8147];

    planterBoxes.forEach((pb, idx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(pb.w, pb.d, 0.52), planterStone);
      box.position.set(pb.x, pb.y, 0.26);
      box.castShadow = true;
      box.receiveShadow = true;
      this.cafeGroup.add(box);

      const bed = new THREE.Mesh(new THREE.BoxGeometry(pb.w - 0.35, pb.d - 0.35, 0.10), soilGreen);
      bed.position.set(pb.x, pb.y, 0.50);
      this.cafeGroup.add(bed);

      const count = Math.floor(pb.w * 1.15);
      for (let i = 0; i < count; i++) {
        const sm = new THREE.Mesh(
          shrubGeo,
          new THREE.MeshStandardMaterial({ color: shrubColors[(idx + i) % shrubColors.length], roughness: 0.90 })
        );
        const fx = pb.x - pb.w * 0.36 + (i / Math.max(1, count - 1)) * (pb.w * 0.72);
        const fy = pb.y + (i % 2 === 0 ? -0.22 : 0.22);
        sm.position.set(fx, fy, 0.72);
        sm.scale.set(0.95, 0.9, 0.65);
        sm.castShadow = true;
        this.cafeGroup.add(sm);
      }
    });

    // Cafe Patio Umbrellas & Bistro Tables near SW Corner & East Entrance Side
    const umbrellaSpots = [
      [58.5, 38.8], [63.5, 38.8], [68.8, 38.8],
      [105.5, 38.8], [111.0, 38.8], [116.5, 38.8]
    ];
    const canopyGeo = new THREE.ConeGeometry(1.75, 0.58, 8);
    canopyGeo.rotateX(Math.PI / 2);

    umbrellaSpots.forEach(([ux, uy]) => {
      const uGroup = new THREE.Group();
      uGroup.position.set(ux, uy, 0);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.55, 8), poleDark);
      pole.rotation.x = Math.PI / 2;
      pole.position.z = 1.27;
      pole.castShadow = true;
      uGroup.add(pole);

      const canopy = new THREE.Mesh(canopyGeo, umbrellaCanvas);
      canopy.position.z = 2.65;
      canopy.castShadow = true;
      uGroup.add(canopy);

      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 12), woodMat);
      table.rotation.x = Math.PI / 2;
      table.position.z = 0.76;
      table.castShadow = true;
      uGroup.add(table);

      this.cafeGroup.add(uGroup);
    });

    // Timber Slat Benches flanking Main South Entry Walkway
    [[75.5, 35.5], [101.8, 35.5], [84.5, 33.4], [96.5, 33.4]].forEach(([bx, by]) => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.45), woodMat);
      bench.position.set(bx, by, 0.22);
      bench.castShadow = true;
      bench.receiveShadow = true;
      this.cafeGroup.add(bench);
    });
  }

  setupForestAndStreetTrees() {
    const rnd = this.createRng(777);

    // Build soft organically lobed foliage cluster geometry
    const lobeGeo = new THREE.IcosahedronGeometry(1.0, 2);
    const lPos = lobeGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      const x = lPos.getX(i);
      const y = lPos.getY(i);
      const z = lPos.getZ(i);
      const n = 0.84 + 0.16 * Math.sin(x * 4.7 + y * 3.9) + 0.12 * Math.cos(z * 5.2 - x * 2.8);
      lPos.setXYZ(i, x * n, y * n, z * n * 0.82);
    }
    lobeGeo.computeVertexNormals();

    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 1.0, 7);
    trunkGeo.rotateX(Math.PI / 2);
    trunkGeo.translate(0, 0, 0.5);

    const trunkMat = new THREE.MeshStandardMaterial({
      map: this.barkTex,
      roughness: 0.94,
      metalness: 0.0
    });
    const foliageMat = new THREE.MeshStandardMaterial({
      map: this.foliageTex,
      color: 0xFFFFFF,
      roughness: 0.88,
      metalness: 0.0
    });

    const treeList = [];

    // 1. Curated Plaza Sidewalk Street Trees in Grates
    const plazaTrees = [
      { x: 52.8, y: 33.4, h: 4.8, r: 2.8 },
      { x: 72.5, y: 33.4, h: 5.0, r: 2.9 },
      { x: 106.5, y: 33.4, h: 4.9, r: 2.8 },
      { x: 127.5, y: 33.4, h: 5.1, r: 3.0 },
      { x: 51.8, y: 105.5, h: 5.2, r: 3.1 },
      { x: 76.0, y: 105.5, h: 5.0, r: 3.0 },
      { x: 104.0, y: 105.5, h: 5.0, r: 3.0 },
      { x: 128.0, y: 105.5, h: 5.2, r: 3.1 },
      { x: 132.5, y: 54.0, h: 5.0, r: 2.9 },
      { x: 132.5, y: 86.0, h: 5.0, r: 2.9 },
      { x: 46.8, y: 46.5, h: 4.6, r: 2.6 },
      { x: 46.8, y: 89.5, h: 4.6, r: 2.6 }
    ];
    plazaTrees.forEach((t) => treeList.push({ ...t, z: 0.0, plaza: true }));

    // 2. Dense Surrounding Woodland Forest Trees blanketing hills outside all 4 roads
    const isClearOfRoadsAndSite = (x, y) => {
      if (x > 25 && x < 155 && y > 13 && y < 127) return false; // Core plaza + inner loop road
      if (Math.abs(x - 36) < 10.5 || Math.abs(x - 144) < 10.5) return false;
      if (Math.abs(y - 24) < 10.5 || Math.abs(y - 116) < 10.5) return false;
      return true;
    };

    let attempts = 0;
    while (treeList.length < 410 && attempts < 2800) {
      attempts++;
      const x = -125 + rnd() * 430;
      const y = -110 + rnd() * 380;
      if (!isClearOfRoadsAndSite(x, y)) continue;
      // Leave small natural park lawn clearings to the NW for depth (like reference image)
      if (x < 10 && y > 132 && y < 175 && rnd() > 0.25) continue;

      const scale = 0.85 + rnd() * 0.95;
      treeList.push({
        x,
        y,
        z: this.getTopoHeight(x, y),
        h: 4.4 * scale,
        r: (3.6 + rnd() * 2.1) * scale,
        plaza: false
      });
    }

    const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeList.length);
    trunkInst.castShadow = true;
    trunkInst.receiveShadow = true;

    const lobesPerTree = 5;
    const totalLobes = treeList.length * lobesPerTree;
    const foliageInst = new THREE.InstancedMesh(lobeGeo, foliageMat, totalLobes);
    foliageInst.castShadow = true;
    foliageInst.receiveShadow = true;

    const treePalette = [
      new THREE.Color(0x4E6133), // Deep oak olive
      new THREE.Color(0x5E713B), // Natural canopy green
      new THREE.Color(0x6F7E44), // Sunlit warm sage
      new THREE.Color(0x405129), // Rich forest shadow
      new THREE.Color(0x546738), // Mid deciduous
      new THREE.Color(0x6B723E)  // Faint warm summer olive
    ];

    const dummy = new THREE.Object3D();
    let fIdx = 0;
    const grateMat = new THREE.MeshStandardMaterial({ color: 0x3D4042, roughness: 0.85 });

    treeList.forEach((tr, ti) => {
      if (tr.plaza) {
        const grate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 0.06), grateMat);
        grate.position.set(tr.x, tr.y, 0.01);
        grate.receiveShadow = true;
        this.treeInstancedGroup.add(grate);
      }

      dummy.position.set(tr.x, tr.y, tr.z);
      dummy.rotation.set(0, 0, rnd() * Math.PI * 2);
      const tRad = tr.plaza ? 0.85 : 1.15;
      dummy.scale.set(tRad, tRad, tr.h);
      dummy.updateMatrix();
      trunkInst.setMatrixAt(ti, dummy.matrix);

      const baseCol = treePalette[Math.floor(rnd() * treePalette.length)];
      for (let l = 0; l < lobesPerTree; l++) {
        const angle = (l / lobesPerTree) * Math.PI * 2 + rnd() * 0.7;
        const dist = l === 0 ? 0.0 : tr.r * (0.34 + rnd() * 0.16);
        const lz = l === 0 ? tr.h + tr.r * 0.56 : tr.h + tr.r * (0.28 + rnd() * 0.22);
        const lr = l === 0 ? tr.r * 0.66 : tr.r * (0.48 + rnd() * 0.16);

        dummy.position.set(
          tr.x + Math.cos(angle) * dist,
          tr.y + Math.sin(angle) * dist,
          tr.z + lz
        );
        dummy.rotation.set(rnd() * 0.4, rnd() * 0.4, rnd() * Math.PI * 2);
        dummy.scale.set(lr, lr * (0.9 + rnd() * 0.2), lr * 0.78);
        dummy.updateMatrix();
        foliageInst.setMatrixAt(fIdx, dummy.matrix);

        // Slightly brighten crown top lobe for natural sunlit canopy depth
        const shade = l === 0 ? 1.10 : (0.86 + rnd() * 0.22);
        foliageInst.setColorAt(fIdx, baseCol.clone().multiplyScalar(shade));
        fIdx++;
      }
    });

    trunkInst.instanceMatrix.needsUpdate = true;
    foliageInst.instanceMatrix.needsUpdate = true;
    if (foliageInst.instanceColor) foliageInst.instanceColor.needsUpdate = true;

    this.treeInstancedGroup.add(trunkInst);
    this.treeInstancedGroup.add(foliageInst);
  }

  setupStreetlamps() {
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x26292D, roughness: 0.4, metalness: 0.75 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xF1F5F9, emissive: 0xFFF3D1, emissiveIntensity: 0.3 });

    const lampCoords = [
      { x: 56, y: 31.8, r: Math.PI / 2 },
      { x: 80, y: 31.8, r: Math.PI / 2 },
      { x: 101, y: 31.8, r: Math.PI / 2 },
      { x: 124, y: 31.8, r: Math.PI / 2 },
      { x: 56, y: 108.2, r: -Math.PI / 2 },
      { x: 90, y: 108.2, r: -Math.PI / 2 },
      { x: 124, y: 108.2, r: -Math.PI / 2 },
      { x: 43.8, y: 40, r: 0 },
      { x: 43.8, y: 98, r: 0 },
      { x: 136.2, y: 48, r: Math.PI },
      { x: 136.2, y: 92, r: Math.PI }
    ];

    lampCoords.forEach(({ x, y, r }) => {
      const lamp = new THREE.Group();
      lamp.position.set(x, y, 0);
      lamp.rotation.z = r;

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.10, 6.2, 8), poleMat);
      pole.rotation.x = Math.PI / 2;
      pole.position.z = 3.1;
      pole.castShadow = true;
      lamp.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.08), poleMat);
      arm.position.set(-0.55, 0, 6.15);
      lamp.add(arm);

      const luminaire = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.08), headMat);
      luminaire.position.set(-0.95, 0, 6.08);
      lamp.add(luminaire);

      this.groundGroup.add(lamp);
    });
  }

  createSculptedVehicle(colorHex, isSuv = false) {
    const car = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.24,
      metalness: 0.58,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x101820,
      roughness: 0.08,
      metalness: 0.35,
      clearcoat: 1.0
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x16181A, roughness: 0.85 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xC6CACF, roughness: 0.28, metalness: 0.85 });
    const headMat = new THREE.MeshBasicMaterial({ color: 0xFFF7D6 });
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xB91C1C });

    const len = isSuv ? 4.65 : 4.45;
    const wid = isSuv ? 1.96 : 1.86;
    const bodyH = isSuv ? 0.82 : 0.68;

    const lower = new THREE.Mesh(new THREE.BoxGeometry(len, wid, bodyH), bodyMat);
    lower.position.z = 0.34 + bodyH / 2;
    lower.castShadow = true;
    lower.receiveShadow = true;
    car.add(lower);

    const cabLen = isSuv ? 2.95 : 2.25;
    const cabH = isSuv ? 0.68 : 0.56;
    const cabOffset = isSuv ? -0.35 : -0.15;

    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(cabLen, wid - 0.18, cabH), glassMat);
    cabinGlass.position.set(cabOffset, 0, 0.34 + bodyH + cabH / 2 - 0.05);
    cabinGlass.castShadow = true;
    car.add(cabinGlass);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(cabLen - 0.36, wid - 0.22, 0.08), bodyMat);
    roofCap.position.set(cabOffset - 0.04, 0, 0.34 + bodyH + cabH - 0.02);
    car.add(roofCap);

    // Front headlights (+X) & rear taillights (-X)
    [-wid * 0.34, wid * 0.34].forEach((ly) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.15), headMat);
      hl.position.set(len / 2 + 0.01, ly, 0.72);
      car.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.14), tailMat);
      tl.position.set(-len / 2 - 0.01, ly, 0.76);
      car.add(tl);
    });

    // 4 wheels with metallic rims
    [-1.42, 1.42].forEach((wx) => {
      [-wid / 2, wid / 2].forEach((wy) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 14), wheelMat);
        w.position.set(wx, wy, 0.35);
        car.add(w);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.26, 10), rimMat);
        rim.position.set(wx, wy, 0.35);
        car.add(rim);
      });
    });

    return car;
  }

  setupTrafficAndPedestrians() {
    // Realistic Parked Cars inside West-Side Parking Bay (matches reference image)
    const parked = [
      { y: 55.4, color: 0xC8CCC8, suv: false },
      { y: 66.2, color: 0x8F2024, suv: false },
      { y: 73.4, color: 0x1E2226, suv: true },
      { y: 80.6, color: 0x35404A, suv: true }
    ];
    parked.forEach((p) => {
      const car = this.createSculptedVehicle(p.color, p.suv);
      car.position.set(46.5, p.y, 0.05);
      car.rotation.z = 0; // Facing building (+X)
      this.groundGroup.add(car);
    });

    // Moving Road Traffic (sleek sedans & SUVs in realistic automotive colors)
    const routes = [
      { axis: 'x', fixed: 20.5, dir: 1, min: -60, max: 240, speed: 12, offset: 30, color: 0x9B2226, suv: false },
      { axis: 'x', fixed: 20.5, dir: 1, min: -60, max: 240, speed: 12, offset: 175, color: 0xC4C8CC, suv: true },
      { axis: 'x', fixed: 27.5, dir: -1, min: -60, max: 240, speed: 11, offset: 85, color: 0x2F5E88, suv: false },
      { axis: 'x', fixed: 27.5, dir: -1, min: -60, max: 240, speed: 11, offset: 215, color: 0xB89F82, suv: false },
      { axis: 'x', fixed: 112.5, dir: 1, min: -60, max: 240, speed: 13, offset: 55, color: 0x2E343B, suv: true },
      { axis: 'x', fixed: 119.5, dir: -1, min: -60, max: 240, speed: 12, offset: 140, color: 0xD8DBD8, suv: false },
      { axis: 'y', fixed: 32.5, dir: -1, min: -10, max: 160, speed: 10, offset: 25, color: 0x8E2427, suv: false },
      { axis: 'y', fixed: 39.5, dir: 1, min: -10, max: 160, speed: 10.5, offset: 95, color: 0x355C7D, suv: false },
      { axis: 'y', fixed: 140.5, dir: -1, min: -10, max: 160, speed: 10, offset: 45, color: 0x2D3338, suv: true },
      { axis: 'y', fixed: 147.5, dir: 1, min: -10, max: 160, speed: 11, offset: 110, color: 0xB0B5B8, suv: false }
    ];

    routes.forEach((rt) => {
      const mesh = this.createSculptedVehicle(rt.color, rt.suv);
      if (rt.axis === 'x') {
        mesh.rotation.z = rt.dir === 1 ? 0 : Math.PI;
      } else {
        mesh.rotation.z = rt.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
      }
      this.groundGroup.add(mesh);
      this.vehicles.push({ mesh, ...rt });
    });

    // Architectural Scale Pedestrians (muted attire, walking clear of parking bays)
    const shirtColors = [0x2C3E50, 0x7A5C48, 0x4A5568, 0x3B5249, 0x8C3B38, 0xD5CFC6];
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xDFBA98, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x232830, roughness: 0.88 });

    for (let i = 0; i < 18; i++) {
      const person = new THREE.Group();
      const torsoMat = new THREE.MeshStandardMaterial({ color: shirtColors[i % shirtColors.length], roughness: 0.75 });

      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.82), pantsMat);
      legL.position.set(-0.09, 0, 0.41);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.82), pantsMat);
      legR.position.set(0.09, 0, 0.41);
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.60), torsoMat);
      torso.position.set(0, 0, 1.12);
      torso.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), skinMat);
      head.position.set(0, 0, 1.56);

      person.add(legL, legR, torso, head);
      this.groundGroup.add(person);

      const onHorizontal = i < 12;
      this.pedestrians.push({
        mesh: person,
        legL,
        legR,
        axis: onHorizontal ? 'x' : 'y',
        fixed: onHorizontal ? (i % 2 === 0 ? 37.2 : 103.5) : (i % 2 === 0 ? 51.4 : 130.5),
        min: onHorizontal ? 55 : 40,
        max: onHorizontal ? 128 : 98,
        dir: i % 2 === 0 ? 1 : -1,
        speed: 1.15 + (i % 4) * 0.18,
        phase: i * 9.3
      });
    }
  }

  update(elapsedTime) {
    this.vehicles.forEach((v) => {
      const span = v.max - v.min;
      const dist = (elapsedTime * v.speed + v.offset) % span;
      const coord = v.dir === 1 ? v.min + dist : v.max - dist;
      if (v.axis === 'x') {
        v.mesh.position.set(coord, v.fixed, -0.02);
      } else {
        v.mesh.position.set(v.fixed, coord, -0.02);
      }
    });

    this.pedestrians.forEach((p) => {
      const span = p.max - p.min;
      const cycle = ((elapsedTime * p.speed + p.phase) % (span * 2));
      const goingForward = cycle < span;
      const coord = goingForward ? p.min + cycle : p.max - (cycle - span);

      if (p.axis === 'x') {
        p.mesh.position.set(coord, p.fixed, 0.01);
        p.mesh.rotation.z = goingForward ? 0 : Math.PI;
      } else {
        p.mesh.position.set(p.fixed, coord, 0.01);
        p.mesh.rotation.z = goingForward ? Math.PI / 2 : -Math.PI / 2;
      }

      const swing = Math.sin(elapsedTime * 6.8 + p.phase) * 0.42;
      p.legL.rotation.y = swing;
      p.legR.rotation.y = -swing;
    });
  }

  setSiteVisibility(visible) {
    this.groundGroup.visible = visible;
  }

  setupGridLines() {
    this.gridLineMat = new THREE.LineDashedMaterial({ color: 0x64748B, dashSize: 1.2, gapSize: 0.8, transparent: true, opacity: 0.35 });
    for (let x = 54; x <= 126; x += 9) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 38, 0.02), new THREE.Vector3(x, 102, 0.02)]);
      const line = new THREE.Line(geo, this.gridLineMat);
      line.computeLineDistances();
      this.groundGroup.add(line);
    }
    for (let y = 42; y <= 98; y += 8) {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(50, y, 0.02), new THREE.Vector3(130, y, 0.02)]);
      const line = new THREE.Line(geo, this.gridLineMat);
      line.computeLineDistances();
      this.groundGroup.add(line);
    }
  }

  setRenderMode(mode) {
    const isCad = mode === 'technical';
    this.skyMesh.visible = !isCad;
    this.treeInstancedGroup.visible = !isCad;
    this.cafeGroup.visible = !isCad;
    if (this.scene.fog) {
      this.scene.fog.color.setHex(isCad ? 0x0A111C : 0xCFD6D2);
      this.scene.fog.density = isCad ? 0.0012 : 0.00072;
    }
    if (isCad) {
      this.plazaMesh.material.color.setHex(0x131F2E);
      this.plazaMesh.material.map = null;
      this.plazaMesh.material.needsUpdate = true;
      this.grassMesh.material.color.setHex(0x0F172A);
      this.sunLight.castShadow = false;
      this.sunLight.intensity = 1.6;
      this.hemiLight.intensity = 1.3;
    } else {
      this.plazaMesh.material.color.setHex(0xFFFFFF);
      this.plazaMesh.material.map = this.plazaTex;
      this.plazaMesh.material.needsUpdate = true;
      this.grassMesh.material.color.setHex(0xFFFFFF);
      this.sunLight.castShadow = true;
      this.sunLight.intensity = 2.75;
      this.hemiLight.intensity = 0.85;
    }
  }
}