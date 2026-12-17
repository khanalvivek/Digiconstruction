import * as THREE from 'three';

export class MaterialsManager {
  constructor() {
    this.materials = new Map();
    this.cadMaterials = new Map();
    this.cadEdgeMat = new THREE.LineBasicMaterial({ color: 0x09111E });
    this.initTextures();
    this.initMaterials();
  }

  createRng(seed = 1337) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  createProceduralTexture(size, drawFn, repeatX = 1, repeatY = 1, isSRGB = true) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, size);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  initTextures() {
    // 1. Structural Board-Formed Concrete (slightly warmer medium grey behind glass)
    this.concreteMap = this.createProceduralTexture(512, (ctx, s) => {
      const rnd = this.createRng(101);
      ctx.fillStyle = '#A8ADB2';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = 'rgba(60, 68, 76, 0.22)';
      ctx.lineWidth = 2;
      for (let y = 0; y < s; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      for (let i = 0; i < 6500; i++) {
        const shade = rnd() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(28,34,40,0.12)';
        ctx.fillStyle = shade;
        ctx.fillRect(rnd() * s, rnd() * s, 2, 2);
      }
    }, 6, 6, true);

    // 2. Crisp Off-White Precast GFRC Architectural Panels (Signature Wrap Frames)
    this.precastMap = this.createProceduralTexture(512, (ctx, s) => {
      const rnd = this.createRng(202);
      ctx.fillStyle = '#EAE7E1';
      ctx.fillRect(0, 0, s, s);
      // Subtle panel tonal variation
      const pw = s / 4;
      const ph = s / 2;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const v = 230 + Math.floor(rnd() * 10);
          ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 7})`;
          ctx.fillRect(c * pw + 1, r * ph + 1, pw - 2, ph - 2);
        }
      }
      // Hairline expansion seams
      ctx.strokeStyle = 'rgba(130, 126, 118, 0.28)';
      ctx.lineWidth = 2;
      for (let x = 0; x <= s; x += pw) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
      for (let y = 0; y <= s; y += ph) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
      }
      // Fine architectural stucco micro-grain
      for (let i = 0; i < 8000; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(110,104,96,0.08)';
        ctx.fillRect(rnd() * s, rnd() * s, 2, 2);
      }
    }, 4, 1, true);

    // 3. Warm Taupe-Bronze Anodized Composite Spandrel Panels
    this.taupeMap = this.createProceduralTexture(512, (ctx, s) => {
      const rnd = this.createRng(303);
      ctx.fillStyle = '#8A7662';
      ctx.fillRect(0, 0, s, s);
      // Subtle horizontal brushed sheen
      for (let y = 0; y < s; y += 2) {
        const a = 0.04 + rnd() * 0.06;
        ctx.fillStyle = rnd() > 0.5 ? `rgba(255,245,232,${a})` : `rgba(45,36,28,${a})`;
        ctx.fillRect(0, y, s, 2);
      }
      // Vertical rainscreen panel joints
      ctx.strokeStyle = 'rgba(54, 44, 34, 0.35)';
      ctx.lineWidth = 2;
      for (let x = 0; x < s; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
    }, 3, 1, true);

    // 4. Warm Buff Travertine / Limestone Ashlar (Ground Piers & Pilasters)
    this.stoneMap = this.createProceduralTexture(512, (ctx, s) => {
      const rnd = this.createRng(404);
      ctx.fillStyle = '#D8CFC0';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const rowH = s / rows;
      ctx.strokeStyle = 'rgba(95, 86, 72, 0.28)';
      ctx.lineWidth = 2;
      for (let r = 0; r < rows; r++) {
        const y = r * rowH;
        const offset = (r % 2) * (s / 4);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y);
        ctx.stroke();
        for (let c = 0; c < 2; c++) {
          const x = (c * (s / 2) + offset) % s;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + rowH);
          ctx.stroke();
        }
      }
      for (let i = 0; i < 4500; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,250,240,0.14)' : 'rgba(92,84,72,0.10)';
        ctx.fillRect(rnd() * s, rnd() * s, 4, 1.5);
      }
    }, 2, 2, true);

    // 5. Terracotta Brick Masonry (kept for material key compatibility)
    this.brickMap = this.createProceduralTexture(512, (ctx, s) => {
      const rnd = this.createRng(505);
      ctx.fillStyle = '#BFB8AE';
      ctx.fillRect(0, 0, s, s);
      const rows = 16;
      const cols = 8;
      const rh = s / rows;
      const cw = s / cols;
      const tones = ['#8D6E59', '#9A7860', '#7D604D', '#A38169'];
      for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          ctx.fillStyle = tones[Math.floor(rnd() * tones.length)];
          ctx.fillRect(c * cw + shift + 2, r * rh + 2, cw - 4, rh - 4);
        }
      }
    }, 10, 4, true);

    // 6. Natural Cedar / Warm Rift-Cut Oak Timber (Canopy & Pergola)
    this.timberMap = this.createProceduralTexture(256, (ctx, s) => {
      const rnd = this.createRng(606);
      ctx.fillStyle = '#A87444';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 2) {
        const dark = rnd() > 0.45;
        ctx.fillStyle = dark ? 'rgba(72, 42, 18, 0.18)' : 'rgba(222, 182, 138, 0.16)';
        ctx.fillRect(x, 0, 2, s);
      }
      // Subtle wood plank seams
      ctx.strokeStyle = 'rgba(58, 34, 16, 0.35)';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < s; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, s);
        ctx.stroke();
      }
    }, 2, 2, true);

    // 7. Mottled Flat-Roof Architectural Concrete / Waterproofing Membrane
    this.roofMap = this.createProceduralTexture(512, (ctx, s) => {
      const rnd = this.createRng(707);
      ctx.fillStyle = '#9EA1A4';
      ctx.fillRect(0, 0, s, s);
      // Soft weathering patches & damp drainage mottling
      for (let i = 0; i < 140; i++) {
        const gx = rnd() * s;
        const gy = rnd() * s;
        const gr = 18 + rnd() * 68;
        const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
        const isDark = rnd() > 0.45;
        g.addColorStop(0, isDark ? 'rgba(92,96,98,0.22)' : 'rgba(210,212,210,0.18)');
        g.addColorStop(1, 'rgba(158,161,164,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle expansion joints
      ctx.strokeStyle = 'rgba(74, 78, 82, 0.20)';
      ctx.lineWidth = 1.5;
      for (let p = 0; p < s; p += 128) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(s, p);
        ctx.stroke();
      }
      // Fine aggregate speckle
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(40,42,46,0.12)';
        ctx.fillRect(rnd() * s, rnd() * s, 2, 2);
      }
    }, 5, 4, true);

    // 8. Architectural Mechanical Penthouse Horizontal Louver Map (Albedo + Bump)
    this.louverMap = this.createProceduralTexture(512, (ctx, s) => {
      ctx.fillStyle = '#53575C'; // Dark shadow between blades
      ctx.fillRect(0, 0, s, s);
      const blades = 24;
      const step = s / blades;
      for (let i = 0; i < blades; i++) {
        const y = i * step;
        const grad = ctx.createLinearGradient(0, y, 0, y + step);
        grad.addColorStop(0.0, '#D4D6D8');
        grad.addColorStop(0.55, '#B3B6BA');
        grad.addColorStop(0.75, '#6B6F74');
        grad.addColorStop(1.0, '#3C3F44');
        ctx.fillStyle = grad;
        ctx.fillRect(0, y, s, step);
      }
      // Vertical mullion dividers
      ctx.fillStyle = '#9EA2A6';
      for (let x = 0; x < s; x += 128) {
        ctx.fillRect(x, 0, 6, s);
      }
    }, 3, 1, true);

    this.louverBump = this.createProceduralTexture(256, (ctx, s) => {
      const blades = 24;
      const step = s / blades;
      for (let i = 0; i < blades; i++) {
        const y = i * step;
        const grad = ctx.createLinearGradient(0, y, 0, y + step);
        grad.addColorStop(0.0, '#FFFFFF');
        grad.addColorStop(0.6, '#A0A0A0');
        grad.addColorStop(1.0, '#101010');
        ctx.fillStyle = grad;
        ctx.fillRect(0, y, s, step);
      }
    }, 3, 1, false);

    // 9. Planted Green Roof Foliage Bed Texture
    this.planterMap = this.createProceduralTexture(256, (ctx, s) => {
      const rnd = this.createRng(808);
      ctx.fillStyle = '#3E522B';
      ctx.fillRect(0, 0, s, s);
      const greens = ['#4E6533', '#5E753E', '#3A4E27', '#6C8046', '#465B30'];
      for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = greens[Math.floor(rnd() * greens.length)];
        ctx.beginPath();
        ctx.arc(rnd() * s, rnd() * s, 2 + rnd() * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 6, 1, true);

    // 10. Brushed Galvanized Metal Roughness Map
    this.metalRoughMap = this.createProceduralTexture(256, (ctx, s) => {
      const rnd = this.createRng(909);
      ctx.fillStyle = '#555555';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y++) {
        const v = 70 + Math.floor(rnd() * 45);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, s, 1);
      }
    }, 4, 4, false);
  }

  initMaterials() {
    this.materials.set('str_concrete', new THREE.MeshStandardMaterial({
      map: this.concreteMap,
      bumpMap: this.concreteMap,
      bumpScale: 0.015,
      roughness: 0.84,
      metalness: 0.04
    }));

    this.materials.set('fac_precast', new THREE.MeshStandardMaterial({
      map: this.precastMap,
      bumpMap: this.precastMap,
      bumpScale: 0.014,
      roughness: 0.68,
      metalness: 0.04
    }));

    this.materials.set('fac_taupe', new THREE.MeshStandardMaterial({
      map: this.taupeMap,
      bumpMap: this.taupeMap,
      bumpScale: 0.01,
      roughness: 0.48,
      metalness: 0.28
    }));

    this.materials.set('fac_stone', new THREE.MeshStandardMaterial({
      map: this.stoneMap,
      bumpMap: this.stoneMap,
      bumpScale: 0.02,
      roughness: 0.74,
      metalness: 0.04
    }));

    this.materials.set('fac_brick', new THREE.MeshStandardMaterial({
      map: this.brickMap,
      bumpMap: this.brickMap,
      bumpScale: 0.025,
      roughness: 0.82,
      metalness: 0.03
    }));

    this.materials.set('fac_louver', new THREE.MeshStandardMaterial({
      map: this.louverMap,
      bumpMap: this.louverBump,
      bumpScale: 0.08,
      roughness: 0.46,
      metalness: 0.48
    }));

    this.materials.set('roof_membrane', new THREE.MeshStandardMaterial({
      map: this.roofMap,
      bumpMap: this.roofMap,
      bumpScale: 0.022,
      roughness: 0.90,
      metalness: 0.02
    }));

    this.materials.set('parapet_cap', new THREE.MeshStandardMaterial({
      color: 0xD7D8D6,
      roughness: 0.45,
      metalness: 0.35
    }));

    this.materials.set('roof_planter', new THREE.MeshStandardMaterial({
      map: this.planterMap,
      bumpMap: this.planterMap,
      bumpScale: 0.06,
      roughness: 0.92,
      metalness: 0.0
    }));

    this.materials.set('terrace_deck', new THREE.MeshStandardMaterial({
      map: this.timberMap,
      color: 0xB89B7C,
      roughness: 0.76,
      metalness: 0.02
    }));

    // Deep Reflective Dark Architectural Low-E Curtain Wall Glass
    this.materials.set('arch_glass', new THREE.MeshPhysicalMaterial({
      color: 0x1B2B33,
      roughness: 0.06,
      metalness: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 0.96,
      envMapIntensity: 2.2,
      transparent: true,
      opacity: 0.68,
      depthWrite: false
    }));

    this.materials.set('glass_railing', new THREE.MeshPhysicalMaterial({
      color: 0xB8D0D8,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      reflectivity: 0.85,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    }));

    this.materials.set('storefront_glow', new THREE.MeshStandardMaterial({
      color: 0xF5E0C0,
      emissive: 0xE8B878,
      emissiveIntensity: 0.38,
      roughness: 0.75,
      metalness: 0.0
    }));

    this.materials.set('arch_mullion', new THREE.MeshStandardMaterial({
      color: 0x262523,
      roughness: 0.34,
      metalness: 0.78
    }));

    this.materials.set('arch_bronze', new THREE.MeshStandardMaterial({
      color: 0x5E4B39,
      roughness: 0.34,
      metalness: 0.68
    }));

    this.materials.set('arch_bronze_fin', new THREE.MeshStandardMaterial({
      color: 0x765E46,
      roughness: 0.44,
      metalness: 0.38
    }));

    this.materials.set('arch_timber', new THREE.MeshStandardMaterial({
      map: this.timberMap,
      bumpMap: this.timberMap,
      bumpScale: 0.015,
      roughness: 0.58,
      metalness: 0.03
    }));

    // MEPF Brushed Metallic & Insulated Materials
    this.materials.set('hvac_duct', new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      roughnessMap: this.metalRoughMap,
      roughness: 0.3,
      metalness: 0.86
    }));

    this.materials.set('pipe_chw_supply', new THREE.MeshPhysicalMaterial({
      color: 0x2563EB,
      roughness: 0.26,
      metalness: 0.45,
      clearcoat: 0.35
    }));

    this.materials.set('fire_sprinkler', new THREE.MeshStandardMaterial({
      color: 0xDC2626,
      roughness: 0.24,
      metalness: 0.62
    }));

    this.materials.set('elec_tray', new THREE.MeshStandardMaterial({
      color: 0xF59E0B,
      roughnessMap: this.metalRoughMap,
      roughness: 0.34,
      metalness: 0.8
    }));

    this.materials.set('elec_cables_power', new THREE.MeshStandardMaterial({
      color: 0xEA580C,
      roughness: 0.52,
      metalness: 0.1
    }));

    this.materials.set('elec_cables_data', new THREE.MeshStandardMaterial({
      color: 0x0284C7,
      roughness: 0.48,
      metalness: 0.1
    }));

    this.materials.set('plant_equipment', new THREE.MeshStandardMaterial({
      color: 0xB8BEC4,
      roughnessMap: this.metalRoughMap,
      roughness: 0.36,
      metalness: 0.72
    }));

    // Ghost & X-Ray Context Materials
    this.materials.set('ghost', new THREE.MeshPhysicalMaterial({
      color: 0x93C5FD,
      roughness: 0.2,
      metalness: 0.1,
      transparent: true,
      opacity: 0.14,
      depthWrite: false
    }));

    this.materials.set('storey_ghost', new THREE.MeshStandardMaterial({
      color: 0x64748B,
      roughness: 0.5,
      transparent: true,
      opacity: 0.12,
      depthWrite: false
    }));

    // Clash & Selection Materials
    this.materials.set('clash', new THREE.MeshStandardMaterial({
      color: 0xEF4444,
      emissive: 0xDC2626,
      emissiveIntensity: 0.7,
      roughness: 0.25,
      transparent: true,
      opacity: 0.85
    }));

    this.materials.set('selected', new THREE.MeshStandardMaterial({
      color: 0x38BDF8,
      emissive: 0x0284C7,
      emissiveIntensity: 0.55,
      roughness: 0.2
    }));
  }

  get(key) {
    if (this.materials.has(key)) return this.materials.get(key);
    const fallback = new THREE.MeshStandardMaterial({ color: 0x94A3B8, roughness: 0.5, metalness: 0.2 });
    this.materials.set(key, fallback);
    return fallback;
  }

  getCad(realisticMat) {
    if (this.cadMaterials.has(realisticMat)) return this.cadMaterials.get(realisticMat);
    const baseColor = realisticMat && realisticMat.color ? realisticMat.color.clone() : new THREE.Color(0x94A3B8);
    const cadMat = new THREE.MeshLambertMaterial({
      color: baseColor,
      transparent: realisticMat ? realisticMat.transparent : false,
      opacity: realisticMat && realisticMat.transparent ? Math.max(0.35, realisticMat.opacity) : 1.0
    });
    this.cadMaterials.set(realisticMat, cadMat);
    return cadMat;
  }

  getCadEdgeMaterial() {
    return this.cadEdgeMat;
  }
}