import * as THREE from 'three';
import { BIM_CONFIG, getBimElementMetadata } from '../data/bim-model-data.js';

export class BuildingBuilder {
  constructor(materialsManager) {
    this.mats = materialsManager;
    this.root = new THREE.Group();
    this.elements = [];
    this.elementsById = new Map();
    this.instancedItems = [];
    this.storeyGroups = [];
    this.labelGroup = new THREE.Group();
    this.labelGroup.visible = false;
    this.root.add(this.labelGroup);

    this.unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    this.unitShrubGeo = this.createOrganicShrubGeometry();

    this.currentStorey = 'all';
    this.storeyDisplayMode = 'ghost';
    this.layerVisibility = {};
    BIM_CONFIG.layers.forEach((l) => { this.layerVisibility[l.id] = true; });

    this.explodeDistance = 0;
    this.ghostMode = false;
    this.renderMode = 'realistic';

    this.build();
    this.buildWalkthroughLabels();
  }

  createOrganicShrubGeometry() {
    const geo = new THREE.DodecahedronGeometry(0.55, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const wobble = 0.85 + 0.25 * Math.sin(x * 7.1 + y * 5.3) * Math.cos(z * 6.7);
      pos.setXYZ(i, x * wobble, y * wobble, z * wobble * 0.72);
    }
    geo.computeVertexNormals();
    return geo;
  }

  addInstancedBoxes({ layer, storey, material, boxes, castShadow = true, receiveShadow = true }) {
    if (!boxes || boxes.length === 0) return null;
    const mesh = new THREE.InstancedMesh(this.unitBoxGeo, material, boxes.length);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.raycast = () => {};

    const dummy = new THREE.Object3D();
    for (let i = 0; i < boxes.length; i++) {
      const [x0, y0, z0, x1, y1, z1] = boxes[i];
      dummy.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      dummy.scale.set(
        Math.max(0.02, Math.abs(x1 - x0)),
        Math.max(0.02, Math.abs(y1 - y0)),
        Math.max(0.02, Math.abs(z1 - z0))
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();

    this.storeyGroups[storey].add(mesh);
    this.instancedItems.push({
      mesh,
      layer,
      storey,
      realisticMat: material,
      cadMat: this.mats.getCad(material)
    });
    return mesh;
  }

  addInstancedShrubs({ layer, storey, spots }) {
    if (!spots || spots.length === 0) return null;
    const mat = new THREE.MeshStandardMaterial({
      color: 0xFFFFFF,
      roughness: 0.90,
      metalness: 0.0
    });
    const mesh = new THREE.InstancedMesh(this.unitShrubGeo, mat, spots.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.raycast = () => {};

    const palette = [
      new THREE.Color(0x4A6332),
      new THREE.Color(0x5B733C),
      new THREE.Color(0x3D5229),
      new THREE.Color(0x6C8147)
    ];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < spots.length; i++) {
      const { x, y, z, s } = spots[i];
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, i * 1.13);
      dummy.scale.set(s, s * (0.9 + (i % 3) * 0.1), s * 0.9);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, palette[i % palette.length]);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();

    this.storeyGroups[storey].add(mesh);
    this.instancedItems.push({
      mesh,
      layer,
      storey,
      realisticMat: mat,
      cadMat: this.mats.getCad(this.mats.get('roof_planter'))
    });
    return mesh;
  }

  build() {
    const storeysConfig = BIM_CONFIG.storeys.filter((s) => s.id !== 'all');
    for (let s = 0; s < storeysConfig.length; s++) {
      const sGroup = new THREE.Group();
      sGroup.userData = { storey: s };
      this.storeyGroups.push(sGroup);
      this.root.add(sGroup);
    }

    const concreteMat = this.mats.get('str_concrete');
    const precastMat = this.mats.get('fac_precast');
    const taupeMat = this.mats.get('fac_taupe');
    const stoneMat = this.mats.get('fac_stone');
    const louverMat = this.mats.get('fac_louver');
    const roofMembraneMat = this.mats.get('roof_membrane');
    const parapetCapMat = this.mats.get('parapet_cap');
    const planterMat = this.mats.get('roof_planter');
    const deckMat = this.mats.get('terrace_deck');
    const glassMat = this.mats.get('arch_glass');
    const glassRailingMat = this.mats.get('glass_railing');
    const storefrontGlowMat = this.mats.get('storefront_glow');
    const mullionMat = this.mats.get('arch_mullion');
    const bronzeMat = this.mats.get('arch_bronze');
    const bronzeFinMat = this.mats.get('arch_bronze_fin');
    const timberMat = this.mats.get('arch_timber');

    const ductMat = this.mats.get('hvac_duct');
    const coldWaterMat = this.mats.get('pipe_chw_supply');
    const hotWaterMat = new THREE.MeshStandardMaterial({ color: 0xF97316, roughness: 0.3, metalness: 0.35 });
    const drainMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.2 });
    const fireMat = this.mats.get('fire_sprinkler');
    const trayMat = this.mats.get('elec_tray');
    const powerCableMat = this.mats.get('elec_cables_power');
    const dataCableMat = this.mats.get('elec_cables_data');
    const plantMat = this.mats.get('plant_equipment');
    const ledMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, emissive: 0xE8F4FF, emissiveIntensity: 0.85 });
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x0EA5E9, emissive: 0x0284C7, emissiveIntensity: 0.5 });
    const fixtureMat = new THREE.MeshStandardMaterial({ color: 0xF8FAFC, roughness: 0.2, metalness: 0.1 });

    // Building Structural Grid Footprint: X [54..126] (72m), Y [42..98] (56m)
    const [bx0, by0, bx1, by1] = [54, 42, 126, 98];
    const gridX = [54, 63, 72, 81, 90, 99, 108, 117, 126];
    const gridY = [42, 50, 58, 66, 74, 82, 90, 98];

    // 1. Foundation Mat Slab
    this.createBox({
      layer: 'str',
      name: 'Unified Building RC Foundation Mat Slab',
      spec: 'Reinforced Concrete Raft Foundation 650 mm (C45/55)',
      storey: 0,
      material: concreteMat,
      bounds: [bx0 - 0.6, by0 - 0.6, -0.65, bx1 + 0.6, by1 + 0.6, 0.0]
    });

    // Architectural wraparound white precast frame ranges (matching reference image)
    // South & North: [52.85..80.6] (left/SW wrap), [80.6..100.4] (center bronze recessed), [100.4..127.15] (right/SE wrap)
    // West & East:   [40.85..66.2] (SW wrap),      [66.2..74.0] (center bronze recessed),  [74.0..99.15] (NW wrap)
    const frameOff = 1.15;
    const ox0 = bx0 - frameOff;
    const ox1 = bx1 + frameOff;
    const oy0 = by0 - frameOff;
    const oy1 = by1 + frameOff;

    // 2. Storeys 0 to 4 (Full Footprint Occupied Levels)
    for (let s = 0; s < 5; s++) {
      const cfg = storeysConfig[s];
      const z0 = cfg.elevation;
      const z1 = z0 + cfg.height;
      const beamZ = z1 - 0.65;

      // Floor Slab
      if (s > 0) {
        this.createBox({
          layer: 'str',
          name: `Level ${s} Post-Tensioned Concrete Floor Slab`,
          spec: 'Post-Tensioned RC Slab 260 mm (C40/50)',
          storey: s,
          material: concreteMat,
          bounds: [bx0 - 0.35, by0 - 0.35, z0 - 0.26, bx1 + 0.35, by1 + 0.35, z0]
        });
      }

      // Structural Columns & Beams
      gridX.forEach((cx) => {
        gridY.forEach((cy) => {
          this.createBox({
            layer: 'str',
            name: `Level ${s} Structural RC Column`,
            spec: 'Reinforced Concrete Column 650 x 650 mm (C45/55)',
            storey: s,
            material: concreteMat,
            bounds: [cx - 0.32, cy - 0.32, z0, cx + 0.32, cy + 0.32, z1 - 0.26]
          });
        });
      });

      for (let j = 0; j < gridY.length; j++) {
        for (let i = 0; i < gridX.length - 1; i++) {
          this.createBox({
            layer: 'str',
            name: `Level ${s} Primary Transfer Girder (X)`,
            spec: 'Post-Tensioned Concrete Girder 450 x 650 mm',
            storey: s,
            material: concreteMat,
            bounds: [gridX[i], gridY[j] - 0.22, beamZ, gridX[i + 1], gridY[j] + 0.22, z1]
          });
        }
      }
      for (let i = 0; i < gridX.length; i++) {
        for (let j = 0; j < gridY.length - 1; j++) {
          this.createBox({
            layer: 'str',
            name: `Level ${s} Primary Transfer Girder (Y)`,
            spec: 'Post-Tensioned Concrete Girder 450 x 650 mm',
            storey: s,
            material: concreteMat,
            bounds: [gridX[i] - 0.22, gridY[j], beamZ, gridX[i] + 0.22, gridY[j + 1], z1]
          });
        }
      }

      // Central Elevator & Stair Core [86..94, 66..74]
      this.createBox({
        layer: 'str',
        name: `Level ${s} Central Shear Core Walls`,
        spec: 'RC Shear Core Wall 300 mm (REI 180)',
        storey: s,
        material: concreteMat,
        bounds: [86, 66, z0, 94, 74, z1]
      });

      // =========================================================================
      // ARCHITECTURAL EXTERIOR FACADE (Stepped Precast Frames + Bronze Fins)
      // =========================================================================
      const mullionBoxes = [];
      const finBoxes = [];
      const spandrelBoxes = [];
      const precastBoxes = [];

      if (s === 0) {
        // Double-height ground floor storefront base with travertine stone piers
        const glassOff = 0.28;
        this.createBox({
          layer: 'arch',
          name: 'Level 0 South Storefront Curtain Wall',
          spec: 'Double-Height Low-E Retail Storefront Glazing',
          storey: 0,
          material: glassMat,
          bounds: [bx0, by0 - glassOff - 0.08, z0, bx1, by0 - glassOff, z1 - 0.4]
        });
        this.createBox({
          layer: 'arch',
          name: 'Level 0 North Storefront Curtain Wall',
          spec: 'Double-Height Low-E Retail Storefront Glazing',
          storey: 0,
          material: glassMat,
          bounds: [bx0, by1 + glassOff, z0, bx1, by1 + glassOff + 0.08, z1 - 0.4]
        });
        this.createBox({
          layer: 'arch',
          name: 'Level 0 West Storefront Curtain Wall',
          spec: 'Double-Height Low-E Retail Storefront Glazing',
          storey: 0,
          material: glassMat,
          bounds: [bx0 - glassOff - 0.08, by0, z0, bx0 - glassOff, by1, z1 - 0.4]
        });
        this.createBox({
          layer: 'arch',
          name: 'Level 0 East Storefront Curtain Wall',
          spec: 'Double-Height Low-E Retail Storefront Glazing',
          storey: 0,
          material: glassMat,
          bounds: [bx1 + glassOff, by0, z0, bx1 + glassOff + 0.08, by1, z1 - 0.4]
        });

        // Subtle warm ground-floor interior glow band behind storefront glass
        const glowBands = [
          [bx0 + 1, by0 + 1.2, 0.2, bx1 - 1, by0 + 1.35, 3.6],
          [bx0 + 1, by1 - 1.35, 0.2, bx1 - 1, by1 - 1.2, 3.6],
          [bx0 + 1.2, by0 + 1, 0.2, bx0 + 1.35, by1 - 1, 3.6],
          [bx1 - 1.35, by0 + 1, 0.2, bx1 - 1.2, by1 - 1, 3.6]
        ];
        this.addInstancedBoxes({
          layer: 'furn',
          storey: 0,
          material: storefrontGlowMat,
          boxes: glowBands,
          castShadow: false,
          receiveShadow: false
        });

        // Travertine stone ground pilasters & transom line
        gridX.forEach((cx) => {
          spandrelBoxes.push([cx - 0.48, by0 - 0.56, z0, cx + 0.48, by0 - 0.26, z1 - 0.1]);
          spandrelBoxes.push([cx - 0.48, by1 + 0.26, z0, cx + 0.48, by1 + 0.56, z1 - 0.1]);
        });
        gridY.forEach((cy) => {
          spandrelBoxes.push([bx0 - 0.56, cy - 0.48, z0, bx0 - 0.26, cy + 0.48, z1 - 0.1]);
          spandrelBoxes.push([bx1 + 0.26, cy - 0.48, z0, bx1 + 0.56, cy + 0.48, z1 - 0.1]);
        });
        this.addInstancedBoxes({ layer: 'fac', storey: 0, material: stoneMat, boxes: spandrelBoxes });

        // Slim dark bronze storefront mullions (every 2.25m + transom at 3.2m)
        for (let x = bx0 + 2.25; x < bx1; x += 2.25) {
          mullionBoxes.push([x - 0.04, by0 - 0.40, z0, x + 0.04, by0 - 0.26, z1 - 0.4]);
          mullionBoxes.push([x - 0.04, by1 + 0.26, z0, x + 0.04, by1 + 0.40, z1 - 0.4]);
        }
        for (let y = by0 + 2.0; y < by1; y += 2.0) {
          mullionBoxes.push([bx0 - 0.40, y - 0.04, z0, bx0 - 0.26, y + 0.04, z1 - 0.4]);
          mullionBoxes.push([bx1 + 0.26, y - 0.04, z0, bx1 + 0.40, y + 0.04, z1 - 0.4]);
        }
        mullionBoxes.push([bx0 - 0.42, by0 - 0.42, 3.25, bx1 + 0.42, by0 - 0.26, 3.37]);
        mullionBoxes.push([bx0 - 0.42, by1 + 0.26, 3.25, bx1 + 0.42, by1 + 0.42, 3.37]);
        mullionBoxes.push([bx0 - 0.42, by0 - 0.42, 3.25, bx0 - 0.26, by1 + 0.42, 3.37]);
        mullionBoxes.push([bx1 + 0.26, by0 - 0.42, 3.25, bx1 + 0.42, by1 + 0.42, 3.37]);
        // Upper lintel soffit band
        mullionBoxes.push([bx0 - 0.65, by0 - 0.65, z1 - 0.45, bx1 + 0.65, by0 + 0.25, z1]);
        mullionBoxes.push([bx0 - 0.65, by1 - 0.25, z1 - 0.45, bx1 + 0.65, by1 + 0.65, z1]);
        mullionBoxes.push([bx0 - 0.65, by0 - 0.65, z1 - 0.45, bx0 + 0.25, by1 + 0.65, z1]);
        mullionBoxes.push([bx1 - 0.25, by0 - 0.65, z1 - 0.45, bx1 + 0.65, by1 + 0.65, z1]);
        this.addInstancedBoxes({ layer: 'arch', storey: 0, material: mullionMat, boxes: mullionBoxes });

        // Grand South Entrance Portal with Timber-Slatted Cantilever Canopy & Stone Piers
        this.createBox({
          layer: 'arch',
          name: 'Main Entrance Revolving Glass & Bronze Portal',
          spec: 'Architectural Bronze Double-Door Entrance Assembly',
          storey: 0,
          material: bronzeMat,
          bounds: [85.0, 41.2, 0, 96.0, 42.2, 4.05]
        });
        // Flanking dressed travertine stone entrance piers
        this.createBox({
          layer: 'fac',
          name: 'Main Entrance West Travertine Pier',
          spec: 'Dressed Limestone Entrance Feature Pier',
          storey: 0,
          material: stoneMat,
          bounds: [80.8, 40.5, 0, 82.3, 42.2, 4.8]
        });
        this.createBox({
          layer: 'fac',
          name: 'Main Entrance East Travertine Pier',
          spec: 'Dressed Limestone Entrance Feature Pier',
          storey: 0,
          material: stoneMat,
          bounds: [98.7, 40.5, 0, 100.2, 42.2, 4.8]
        });
        // Cantilevered warm wood entrance canopy
        this.createBox({
          layer: 'arch',
          name: 'Main Entrance Timber Canopy Deck',
          spec: 'Steel-Framed Cantilevered Entry Canopy with Cedar Soffit',
          storey: 0,
          material: timberMat,
          bounds: [82.0, 37.6, 4.18, 99.0, 42.1, 4.54]
        });
        // Crisp dark bronze fascia rim + wood slats beneath canopy
        const canopySlats = [
          [81.9, 37.5, 4.12, 99.1, 37.65, 4.62],
          [81.9, 37.5, 4.12, 82.08, 42.1, 4.62],
          [98.92, 37.5, 4.12, 99.1, 42.1, 4.62]
        ];
        this.addInstancedBoxes({ layer: 'arch', storey: 0, material: bronzeMat, boxes: canopySlats });

        const timberSoffitSlats = [];
        for (let sx = 82.4; sx <= 98.6; sx += 0.55) {
          timberSoffitSlats.push([sx - 0.08, 37.75, 4.08, sx + 0.08, 41.9, 4.20]);
        }
        this.addInstancedBoxes({ layer: 'arch', storey: 0, material: timberMat, boxes: timberSoffitSlats });

      } else {
        // Levels 1–4: Deep Reflective Curtain Wall + Taupe Spandrels + Bronze Fins + White Portal Frames
        const glassOff = 0.36;
        const winZ0 = z0 + 0.65;
        const winZ1 = z1 - 0.25;

        // Curtain wall glazing panels (all 4 facades, offset outside structural columns)
        const facadeGlass = [
          { name: 'South', b: [bx0 - glassOff, by0 - glassOff - 0.08, winZ0, bx1 + glassOff, by0 - glassOff, winZ1] },
          { name: 'North', b: [bx0 - glassOff, by1 + glassOff, winZ0, bx1 + glassOff, by1 + glassOff + 0.08, winZ1] },
          { name: 'West',  b: [bx0 - glassOff - 0.08, by0 - glassOff, winZ0, bx0 - glassOff, by1 + glassOff, winZ1] },
          { name: 'East',  b: [bx1 + glassOff, by0 - glassOff, winZ0, bx1 + glassOff + 0.08, by1 + glassOff, winZ1] }
        ];
        facadeGlass.forEach((fg) => {
          this.createBox({
            layer: 'arch',
            name: `Level ${s} ${fg.name} Low-E Curtain Wall Glazing`,
            spec: 'Double-Glazed Dark Reflective Low-E Acoustic Curtain Wall',
            storey: s,
            material: glassMat,
            bounds: fg.b
          });
        });

        // Continuous taupe anodized spandrel bands (at slab edges across entire perimeter)
        spandrelBoxes.push([bx0 - 0.60, by0 - 0.60, z0 - 0.04, bx1 + 0.60, by0 - 0.26, z0 + 0.72]);
        spandrelBoxes.push([bx0 - 0.60, by1 + 0.26, z0 - 0.04, bx1 + 0.60, by1 + 0.60, z0 + 0.72]);
        spandrelBoxes.push([bx0 - 0.60, by0 - 0.60, z0 - 0.04, bx0 - 0.26, by1 + 0.60, z0 + 0.72]);
        spandrelBoxes.push([bx1 + 0.26, by0 - 0.60, z0 - 0.04, bx1 + 0.60, by1 + 0.60, z0 + 0.72]);

        // Slightly deeper taupe feature spandrels in the recessed middle bays (South/North [80.6..100.4], West/East [66.2..74.0])
        spandrelBoxes.push([80.5, by0 - 0.72, z0 - 0.05, 100.5, by0 - 0.30, z0 + 0.88]);
        spandrelBoxes.push([80.5, by1 + 0.30, z0 - 0.05, 100.5, by1 + 0.72, z0 + 0.88]);
        spandrelBoxes.push([bx0 - 0.72, 66.1, z0 - 0.05, bx0 - 0.30, 74.1, z0 + 0.88]);
        spandrelBoxes.push([bx1 + 0.30, 66.1, z0 - 0.05, bx1 + 0.72, 74.1, z0 + 0.88]);
        this.addInstancedBoxes({ layer: 'fac', storey: s, material: taupeMat, boxes: spandrelBoxes });

        // Slim dark-bronze curtain-wall mullions & horizontal window transom
        mullionBoxes.push([bx0 - 0.50, by0 - 0.50, z1 - 0.28, bx1 + 0.50, by0 - 0.30, z1 - 0.16]);
        mullionBoxes.push([bx0 - 0.50, by1 + 0.30, z1 - 0.28, bx1 + 0.50, by1 + 0.50, z1 - 0.16]);
        mullionBoxes.push([bx0 - 0.50, by0 - 0.50, z1 - 0.28, bx0 - 0.30, by1 + 0.50, z1 - 0.16]);
        mullionBoxes.push([bx1 + 0.30, by0 - 0.50, z1 - 0.28, bx1 + 0.50, by1 + 0.50, z1 - 0.16]);

        const finStepX = 2.25;
        for (let x = bx0 + 1.1; x < bx1 - 0.5; x += finStepX) {
          mullionBoxes.push([x - 0.04, by0 - 0.48, winZ0, x + 0.04, by0 - 0.34, winZ1]);
          mullionBoxes.push([x - 0.04, by1 + 0.34, winZ0, x + 0.04, by1 + 0.48, winZ1]);
          // Projecting vertical warm-bronze brise-soleil fins across window bays
          finBoxes.push([x - 0.065, by0 - 0.82, winZ0 - 0.05, x + 0.065, by0 - 0.42, winZ1 + 0.1]);
          finBoxes.push([x - 0.065, by1 + 0.42, winZ0 - 0.05, x + 0.065, by1 + 0.82, winZ1 + 0.1]);
        }
        const finStepY = 2.0;
        for (let y = by0 + 1.0; y < by1 - 0.5; y += finStepY) {
          mullionBoxes.push([bx0 - 0.48, y - 0.04, winZ0, bx0 - 0.34, y + 0.04, winZ1]);
          mullionBoxes.push([bx1 + 0.34, y - 0.04, winZ0, bx1 + 0.48, y + 0.04, winZ1]);
          finBoxes.push([bx0 - 0.82, y - 0.065, winZ0 - 0.05, bx0 - 0.42, y + 0.065, winZ1 + 0.1]);
          finBoxes.push([bx1 + 0.42, y - 0.065, winZ0 - 0.05, bx1 + 0.82, y + 0.065, winZ1 + 0.1]);
        }
        this.addInstancedBoxes({ layer: 'arch', storey: s, material: mullionMat, boxes: mullionBoxes });
        this.addInstancedBoxes({ layer: 'fac', storey: s, material: bronzeFinMat, boxes: finBoxes });

        // Signature Bold White Precast Wraparound Portal Frames (Corner & Wing Frames)
        // Outer face sits proud at ±1.15m from gridline, giving deep shadow relief!
        const bandH = 0.72;
        const frameD = 0.72;
        // Horizontal white bands wrapping SW, SE, NW, NE corner bays
        const addPrecastBand = (zLow, zHigh) => {
          // South left & right
          precastBoxes.push([ox0, oy0, zLow, 80.6, oy0 + frameD, zHigh]);
          precastBoxes.push([100.4, oy0, zLow, ox1, oy0 + frameD, zHigh]);
          // North left & right
          precastBoxes.push([ox0, oy1 - frameD, zLow, 80.6, oy1, zHigh]);
          precastBoxes.push([100.4, oy1 - frameD, zLow, ox1, oy1, zHigh]);
          // West front & rear
          precastBoxes.push([ox0, oy0, zLow, ox0 + frameD, 66.2, zHigh]);
          precastBoxes.push([ox0, 74.0, zLow, ox0 + frameD, oy1, zHigh]);
          // East front & rear
          precastBoxes.push([ox1 - frameD, oy0, zLow, ox1, 66.2, zHigh]);
          precastBoxes.push([ox1 - frameD, 74.0, zLow, ox1, oy1, zHigh]);
        };

        // Floor-line white fascia band
        addPrecastBand(z0 - 0.08, z0 + bandH);
        // Top level (Level 4) continuous thick crown cornice capping all 4 portals
        if (s === 4) {
          addPrecastBand(z1 - 0.85, z1 + 0.15);
          // Connect across recessed middle bays slightly set back with crisp white cornice edge
          precastBoxes.push([80.5, by0 - 0.92, z1 - 0.72, 100.5, by0 - 0.25, z1 + 0.10]);
          precastBoxes.push([80.5, by1 + 0.25, z1 - 0.72, 100.5, by1 + 0.92, z1 + 0.10]);
          precastBoxes.push([bx0 - 0.92, 66.1, z1 - 0.72, bx0 - 0.25, 74.1, z1 + 0.10]);
          precastBoxes.push([bx1 + 0.25, 66.1, z1 - 0.72, bx1 + 0.92, 74.1, z1 + 0.10]);
        }

        // Full-height vertical white precast portal jamb piers at frame terminations
        const pierW = 0.95;
        // South & North inner frame jambs
        precastBoxes.push([80.6 - pierW, oy0, z0, 80.6, oy0 + 0.88, z1]);
        precastBoxes.push([100.4, oy0, z0, 100.4 + pierW, oy0 + 0.88, z1]);
        precastBoxes.push([80.6 - pierW, oy1 - 0.88, z0, 80.6, oy1, z1]);
        precastBoxes.push([100.4, oy1 - 0.88, z0, 100.4 + pierW, oy1, z1]);
        // West & East inner frame jambs
        precastBoxes.push([ox0, 66.2 - pierW, z0, ox0 + 0.88, 66.2, z1]);
        precastBoxes.push([ox0, 74.0, z0, ox0 + 0.88, 74.0 + pierW, z1]);
        precastBoxes.push([ox1 - 0.88, 66.2 - pierW, z0, ox1, 66.2, z1]);
        precastBoxes.push([ox1 - 0.88, 74.0, z0, ox1, 74.0 + pierW, z1]);

        // Add subtle corner white precast spine accents (just like reference SW corner returns)
        this.addInstancedBoxes({ layer: 'fac', storey: s, material: precastMat, boxes: precastBoxes });

        // Primary selectable spandrel element on South corner for raycasting metadata
        this.createBox({
          layer: 'fac',
          name: `Level ${s} Signature Precast Portal Frame`,
          spec: 'White Architectural Precast GFRC Cladding Panel',
          storey: s,
          material: precastMat,
          bounds: [ox0, oy0, z0, ox0 + 0.72, oy0 + 0.72, z0 + bandH]
        });
      }

      // =========================================================================
      // INTERIOR PARTITIONS, FURNITURE, ELECTRONICS & LIGHTING (Layer: 'furn')
      // =========================================================================
      this.createBox({
        layer: 'arch',
        name: `Level ${s} Wet Core Partition Walls (Restrooms & Kitchen)`,
        spec: 'Moisture-Resistant Acoustic Partition 150 mm',
        storey: s,
        material: stoneMat,
        bounds: [110, 64, z0, 110.2, 76, z1 - 0.7]
      });
      this.createBox({
        layer: 'arch',
        name: `Level ${s} Kitchen / Washroom Divider Wall`,
        spec: 'Acoustic Partition Wall 150 mm',
        storey: s,
        material: stoneMat,
        bounds: [110, 70, z0, 125.5, 70.2, z1 - 0.7]
      });

      this.createBox({
        layer: 'furn',
        name: `Level ${s} Kitchen / Cafeteria Countertop & Cabinetry`,
        spec: 'Quartz Countertop with Commercial Base Cabinets',
        storey: s,
        material: timberMat,
        bounds: [111, 64.5, z0, 124, 65.4, z0 + 0.92]
      });
      this.createBox({
        layer: 'furn',
        name: `Level ${s} Commercial Refrigerator & Espresso Station`,
        spec: 'Stainless Steel Double-Door Kitchen Appliance',
        storey: s,
        material: plantMat,
        bounds: [122.5, 65.5, z0, 124.5, 67.2, z0 + 2.1]
      });

      this.createBox({
        layer: 'furn',
        name: `Level ${s} Washroom Vanity & Twin Basins`,
        spec: 'Porcelain Washbasins with Sensor Faucets',
        storey: s,
        material: fixtureMat,
        bounds: [111, 74.6, z0, 118, 75.4, z0 + 0.85]
      });
      [119.5, 121.5, 123.5].forEach((wx) => {
        this.createBox({
          layer: 'furn',
          name: `Level ${s} Wall-Hung Sanitary WC Fixture`,
          spec: 'Dual-Flush Ceramic Water Closet',
          storey: s,
          material: fixtureMat,
          bounds: [wx - 0.25, 74.6, z0 + 0.15, wx + 0.25, 75.3, z0 + 0.55]
        });
      });

      const deskZonesY = [48, 56, 84, 92];
      deskZonesY.forEach((dy) => {
        for (let dx = 60; dx <= 104; dx += 8) {
          this.createBox({
            layer: 'furn',
            name: `Level ${s} Engineering Workstation Desk`,
            spec: 'Sit-Stand Timber & Steel Workstation 1800 x 800 mm',
            storey: s,
            material: timberMat,
            bounds: [dx - 0.9, dy - 0.4, z0 + 0.72, dx + 0.9, dy + 0.4, z0 + 0.76]
          });
          this.createBox({
            layer: 'furn',
            name: `Level ${s} Dual CAD Workstation Monitors`,
            spec: '27-inch 4K IPS Engineering Displays',
            storey: s,
            material: screenMat,
            bounds: [dx - 0.55, dy - 0.1, z0 + 0.85, dx + 0.55, dy - 0.04, z0 + 1.25]
          });
          this.createBox({
            layer: 'furn',
            name: `Level ${s} Ergonomic Mesh Office Chair`,
            spec: 'Task Chair with Lumbar Support',
            storey: s,
            material: mullionMat,
            bounds: [dx - 0.28, dy + 0.55, z0, dx + 0.28, dy + 1.05, z0 + 0.95]
          });
        }
      });

      this.createBox({
        layer: 'furn',
        name: `Level ${s} Boardroom Conference Table`,
        spec: '14-Seat Oak & Steel Conference Table',
        storey: s,
        material: timberMat,
        bounds: [58, 68.8, z0 + 0.72, 68, 71.2, z0 + 0.78]
      });
      this.createBox({
        layer: 'furn',
        name: `Level ${s} 98-inch BIM Coordination Wall Display`,
        spec: '4K Interactive Touch Display Screen',
        storey: s,
        material: screenMat,
        bounds: [54.4, 68.5, z0 + 1.1, 54.55, 71.5, z0 + 2.6]
      });

      if (s === 2) {
        for (let rx = 76; rx <= 84; rx += 2) {
          this.createBox({
            layer: 'furn',
            name: '42U High-Density BIM Server & Network Rack',
            spec: '19-inch Enclosed Server Cabinet with UPS',
            storey: 2,
            material: mullionMat,
            bounds: [rx - 0.4, 66.5, z0, rx + 0.4, 67.7, z0 + 2.1]
          });
        }
      }

      for (let lx = 60; lx <= 120; lx += 10) {
        [52, 68.2, 88].forEach((ly) => {
          this.createBox({
            layer: 'furn',
            name: `Level ${s} Recessed Linear LED Luminaire`,
            spec: '1200 x 300 mm Architectural LED Troffer (4000K)',
            storey: s,
            material: ledMat,
            bounds: [lx - 0.6, ly - 0.15, z1 - 0.82, lx + 0.6, ly + 0.15, z1 - 0.76]
          });
        });
      }

      // =========================================================================
      // COMPLETE CONNECTED MEPF SYSTEMS (HVAC, AC, PIPES, FIRE, CABLE TRAYS)
      // =========================================================================
      const py = 70.0;
      const ductZ = z1 - 0.72;
      const pipeZ = z1 - 0.75;
      const fireZ = z1 - 0.48;
      const trayZ = z1 - 0.95;

      this.createBox({
        layer: 'hvac',
        name: `Level ${s} Primary Supply Air Duct (1400x650mm)`,
        spec: 'Galvanized Sheet Steel Duct DW144 Class C',
        storey: s,
        material: ductMat,
        bounds: [57, py - 0.7, ductZ - 0.65, 123, py + 0.7, ductZ]
      });
      [66, 82, 98, 114].forEach((bx) => {
        this.createBox({
          layer: 'hvac',
          name: `Level ${s} Transverse Supply Branch Duct (600x350mm)`,
          spec: 'Insulated Galvanized Branch Ductwork',
          storey: s,
          material: ductMat,
          bounds: [bx - 0.3, 46, ductZ - 0.45, bx + 0.3, 94, ductZ - 0.1]
        });
        [50, 90].forEach((acy) => {
          this.createBox({
            layer: 'hvac',
            name: `Level ${s} Ceiling Cassette AC Indoor Unit`,
            spec: '4-Way Blow VRF Cassette Air Conditioner (14 kW)',
            storey: s,
            material: fixtureMat,
            bounds: [bx - 0.6, acy - 0.6, ductZ - 0.55, bx + 0.6, acy + 0.6, ductZ - 0.25]
          });
        });
      });

      this.createBox({
        layer: 'pipe',
        name: `Level ${s} Cold Water Supply Main Pipe (DN100)`,
        spec: 'PPR/Copper Cold Water Supply Header DN100',
        storey: s,
        material: coldWaterMat,
        bounds: [58, py + 1.1, pipeZ - 0.14, 123, py + 1.24, pipeZ]
      });
      this.createBox({
        layer: 'pipe',
        name: `Level ${s} Cold Water Branch to Kitchen & Washrooms (DN50)`,
        spec: 'Potable Cold Water Distribution Branch DN50',
        storey: s,
        material: coldWaterMat,
        bounds: [113, 64.8, pipeZ - 0.1, 113.08, 75.0, pipeZ]
      });
      [64.8, 74.9].forEach((wy) => {
        this.createCylinder({
          layer: 'pipe',
          name: `Level ${s} Cold Water Fixture Drop Pipe (DN32)`,
          spec: 'Potable Cold Water Fixture Drop',
          storey: s,
          material: coldWaterMat,
          x: 113.04,
          y: wy,
          z0: z0 + 0.85,
          z1: pipeZ,
          radius: 0.03
        });
      });

      this.createBox({
        layer: 'pipe',
        name: `Level ${s} Hot Water Supply Main Pipe (DN80)`,
        spec: 'Insulated Hot Water Supply Header DN80 (65°C)',
        storey: s,
        material: hotWaterMat,
        bounds: [58, py + 1.5, pipeZ - 0.12, 123, py + 1.62, pipeZ]
      });
      this.createBox({
        layer: 'pipe',
        name: `Level ${s} Hot Water Branch to Kitchen & Washrooms (DN40)`,
        spec: 'Insulated Hot Water Branch DN40',
        storey: s,
        material: hotWaterMat,
        bounds: [115, 64.8, pipeZ - 0.08, 115.07, 75.0, pipeZ]
      });
      [64.8, 74.9].forEach((wy) => {
        this.createCylinder({
          layer: 'pipe',
          name: `Level ${s} Hot Water Fixture Drop Pipe (DN25)`,
          spec: 'Insulated Hot Water Fixture Drop',
          storey: s,
          material: hotWaterMat,
          x: 115.03,
          y: wy,
          z0: z0 + 0.85,
          z1: pipeZ,
          radius: 0.025
        });
      });

      this.createBox({
        layer: 'pipe',
        name: `Level ${s} Sanitary Drainage Collector Pipe (DN150)`,
        spec: 'Acoustic uPVC Soil & Waste Pipe DN150',
        storey: s,
        material: drainMat,
        bounds: [111, 64.8, pipeZ - 0.25, 123, 65.0, pipeZ - 0.1]
      });

      this.createBox({
        layer: 'fire',
        name: `Level ${s} Firefighting Main Distribution Pipe (DN150)`,
        spec: 'UL/FM Schedule 40 Seamless Steel Fire Main DN150',
        storey: s,
        material: fireMat,
        bounds: [56, py - 1.65, fireZ - 0.16, 124, py - 1.48, fireZ]
      });
      for (let sx = 60; sx <= 120; sx += 8) {
        this.createBox({
          layer: 'fire',
          name: `Level ${s} Sprinkler Branch Range Pipe (DN50)`,
          spec: 'Schedule 40 Black Steel Sprinkler Branch DN50',
          storey: s,
          material: fireMat,
          bounds: [sx - 0.03, 45, fireZ - 0.08, sx + 0.03, 95, fireZ]
        });
        [48, 56, 68.4, 82, 92].forEach((sy) => {
          this.createCylinder({
            layer: 'fire',
            name: `Level ${s} Automatic Pendant Sprinkler Head`,
            spec: 'Quick-Response Glass Bulb Pendant Sprinkler (68°C, K115)',
            storey: s,
            material: bronzeMat,
            x: sx,
            y: sy,
            z0: fireZ - 0.28,
            z1: fireZ - 0.06,
            radius: 0.045
          });
        });
      }

      this.createBox({
        layer: 'elec',
        name: `Level ${s} HV Power Perforated Cable Tray (600x100mm)`,
        spec: 'Hot-Dip Galvanized Perforated Cable Tray 600 x 100 mm',
        storey: s,
        material: trayMat,
        bounds: [57, py - 2.6, trayZ - 0.08, 123, py - 2.0, trayZ]
      });
      this.createBox({
        layer: 'elec',
        name: `Level ${s} LV Data & Fiber Cable Tray (600x100mm)`,
        spec: 'Hot-Dip Galvanized Data Containment Tray 600 x 100 mm',
        storey: s,
        material: trayMat,
        bounds: [57, py - 2.6, trayZ - 0.34, 123, py - 2.0, trayZ - 0.26]
      });
      this.createBox({
        layer: 'elec',
        name: `Level ${s} XLPE Armored Power Wire Bundles`,
        spec: 'Multi-Core 3x240mm² Armored Power Feeders',
        storey: s,
        material: powerCableMat,
        bounds: [57, py - 2.5, trayZ - 0.02, 123, py - 2.1, trayZ + 0.05]
      });
      this.createBox({
        layer: 'elec',
        name: `Level ${s} Cat6A & Optical Fiber Wire Bundles`,
        spec: 'Structured Cat6A & Single-Mode Fiber Bundles',
        storey: s,
        material: dataCableMat,
        bounds: [57, py - 2.5, trayZ - 0.28, 123, py - 2.1, trayZ - 0.21]
      });
    }

    // =========================================================================
    // 3. LEVEL 5: RECESSED PENTHOUSE, PLANTED TERRACE, PERGOLA & ROOFTOP PLANT
    // =========================================================================
    const roofZ = storeysConfig[5].elevation; // 20.8m
    const upperRoofZ = roofZ + 3.6;           // 24.4m (main roof deck)
    const plantZ = upperRoofZ + 0.35;         // 24.75m (top of slab)

    // Level 5 Terrace Deck Slab covering full footprint
    this.createBox({
      layer: 'str',
      name: 'Level 5 Terrace Structural Slab',
      spec: 'Post-Tensioned RC Roof Terrace Slab 280 mm (C40/50)',
      storey: 5,
      material: deckMat,
      bounds: [ox0, oy0, roofZ - 0.28, ox1, oy1, roofZ]
    });

    // Low White Perimeter Curb + Glass Terrace Balustrade
    const curbWalls = [
      [ox0, oy0, roofZ, ox1, oy0 + 0.45, roofZ + 0.55],
      [ox0, oy1 - 0.45, roofZ, ox1, oy1, roofZ + 0.55],
      [ox0, oy0, roofZ, ox0 + 0.45, oy1, roofZ + 0.55],
      [ox1 - 0.45, oy0, roofZ, ox1, oy1, roofZ + 0.55]
    ];
    this.addInstancedBoxes({ layer: 'fac', storey: 5, material: precastMat, boxes: curbWalls });

    const glassRails = [
      [ox0 + 0.3, oy0 + 0.2, roofZ + 0.55, ox1 - 0.3, oy0 + 0.26, roofZ + 1.38],
      [ox0 + 0.3, oy1 - 0.26, roofZ + 0.55, ox1 - 0.3, oy1 - 0.2, roofZ + 1.38],
      [ox0 + 0.2, oy0 + 0.3, roofZ + 0.55, ox0 + 0.26, oy1 - 0.3, roofZ + 1.38],
      [ox1 - 0.26, oy0 + 0.3, roofZ + 0.55, ox1 - 0.2, oy1 - 0.3, roofZ + 1.38]
    ];
    this.addInstancedBoxes({ layer: 'arch', storey: 5, material: glassRailingMat, boxes: glassRails, castShadow: false });

    // Lush Perimeter Planted Green-Roof Planter Beds + Organic Shrubs
    const planterBeds = [
      [ox0 + 0.55, oy0 + 0.55, roofZ, ox1 - 0.55, oy0 + 2.0, roofZ + 0.48],
      [ox0 + 0.55, oy1 - 2.0, roofZ, ox1 - 0.55, oy1 - 0.55, roofZ + 0.48],
      [ox0 + 0.55, oy0 + 2.0, roofZ, ox0 + 2.0, oy1 - 2.0, roofZ + 0.48],
      [ox1 - 2.0, oy0 + 2.0, roofZ, ox1 - 0.55, oy1 - 2.0, roofZ + 0.48]
    ];
    this.addInstancedBoxes({ layer: 'fac', storey: 5, material: planterMat, boxes: planterBeds });

    const shrubSpots = [];
    for (let sx = ox0 + 1.8; sx <= ox1 - 1.8; sx += 2.6) {
      shrubSpots.push({ x: sx, y: oy0 + 1.25, z: roofZ + 0.65, s: 0.72 + ((sx * 7) % 5) * 0.08 });
      shrubSpots.push({ x: sx, y: oy1 - 1.25, z: roofZ + 0.65, s: 0.72 + ((sx * 5) % 5) * 0.08 });
    }
    for (let sy = oy0 + 2.8; sy <= oy1 - 2.8; sy += 2.6) {
      shrubSpots.push({ x: ox0 + 1.25, y: sy, z: roofZ + 0.65, s: 0.75 + ((sy * 3) % 4) * 0.1 });
      shrubSpots.push({ x: ox1 - 1.25, y: sy, z: roofZ + 0.65, s: 0.75 + ((sy * 9) % 4) * 0.1 });
    }
    this.addInstancedShrubs({ layer: 'fac', storey: 5, spots: shrubSpots });

    // Recessed Penthouse Glazed Pavilion [57.6..122.4, 45.6..94.4]
    const [px0, py0, px1, py1] = [57.6, 45.6, 122.4, 94.4];
    const pGlass = [
      { name: 'South', b: [px0, py0, roofZ, px1, py0 + 0.15, upperRoofZ] },
      { name: 'North', b: [px0, py1 - 0.15, roofZ, px1, py1, upperRoofZ] },
      { name: 'West',  b: [px0, py0, roofZ, px0 + 0.15, py1, upperRoofZ] },
      { name: 'East',  b: [px1 - 0.15, py0, roofZ, px1, py1, upperRoofZ] }
    ];
    pGlass.forEach((pg) => {
      this.createBox({
        layer: 'arch',
        name: `Level 5 Penthouse ${pg.name} Curtain Wall`,
        spec: 'Recessed Rooftop Pavilion Acoustic Low-E Glazing',
        storey: 5,
        material: glassMat,
        bounds: pg.b
      });
    });

    // Warm dark interior backing core inside penthouse so glazing reads solidly
    this.createBox({
      layer: 'arch',
      name: 'Level 5 Penthouse Interior Core',
      spec: 'Penthouse Occupied Office & Lounge Zone',
      storey: 5,
      material: taupeMat,
      bounds: [px0 + 1.8, py0 + 1.8, roofZ, px1 - 1.8, py1 - 1.8, upperRoofZ - 0.05]
    });

    const pMullions = [];
    for (let x = px0 + 2.0; x < px1; x += 2.2) {
      pMullions.push([x - 0.05, py0 - 0.10, roofZ, x + 0.05, py0 + 0.18, upperRoofZ]);
      pMullions.push([x - 0.05, py1 - 0.18, roofZ, x + 0.05, py1 + 0.10, upperRoofZ]);
    }
    for (let y = py0 + 2.0; y < py1; y += 2.2) {
      pMullions.push([px0 - 0.10, y - 0.05, roofZ, px0 + 0.18, y + 0.05, upperRoofZ]);
      pMullions.push([px1 - 0.18, y - 0.05, roofZ, px1 + 0.10, y + 0.05, upperRoofZ]);
    }
    this.addInstancedBoxes({ layer: 'arch', storey: 5, material: mullionMat, boxes: pMullions });

    // Signature Cantilevered Cedar Timber Pergola / Trellis Overhang around Level 5
    const [tx0, ty0, tx1, ty1] = [54.2, 42.2, 125.8, 97.8];
    const pZ0 = upperRoofZ - 0.25;
    const pZ1 = upperRoofZ + 0.08;
    const pergolaBoxes = [
      // Outer fascia perimeter beams
      [tx0, ty0, pZ0, tx1, ty0 + 0.26, pZ1],
      [tx0, ty1 - 0.26, pZ0, tx1, ty1, pZ1],
      [tx0, ty0, pZ0, tx0 + 0.26, ty1, pZ1],
      [tx1 - 0.26, ty0, pZ0, tx1, ty1, pZ1]
    ];
    for (let x = tx0 + 0.8; x <= tx1 - 0.8; x += 1.15) {
      pergolaBoxes.push([x - 0.08, ty0 + 0.2, pZ0, x + 0.08, py0 + 0.2, pZ1]);
      pergolaBoxes.push([x - 0.08, py1 - 0.2, pZ0, x + 0.08, ty1 - 0.2, pZ1]);
    }
    for (let y = ty0 + 0.8; y <= ty1 - 0.8; y += 1.15) {
      pergolaBoxes.push([tx0 + 0.2, y - 0.08, pZ0, px0 + 0.2, y + 0.08, pZ1]);
      pergolaBoxes.push([px1 - 0.2, y - 0.08, pZ0, tx1 - 0.2, y + 0.08, pZ1]);
    }
    this.addInstancedBoxes({ layer: 'fac', storey: 5, material: timberMat, boxes: pergolaBoxes });

    // Main Flat Concrete Roof Deck Slab
    this.createBox({
      layer: 'str',
      name: 'Upper Rooftop Concrete Deck Slab',
      spec: 'Weatherproofed Insulated Concrete Roof Membrane',
      storey: 5,
      material: roofMembraneMat,
      bounds: [px0 - 0.3, py0 - 0.3, upperRoofZ, px1 + 0.3, py1 + 0.3, plantZ]
    });

    // Crisp White Upper Roof Parapet Coping
    const upperParapet = [
      [px0 - 0.35, py0 - 0.35, plantZ, px1 + 0.35, py0 + 0.25, plantZ + 0.65],
      [px0 - 0.35, py1 - 0.25, plantZ, px1 + 0.35, py1 + 0.35, plantZ + 0.65],
      [px0 - 0.35, py0 - 0.35, plantZ, px0 + 0.25, py1 + 0.35, plantZ + 0.65],
      [px1 - 0.25, py0 - 0.35, plantZ, px1 + 0.35, py1 + 0.35, plantZ + 0.65]
    ];
    this.addInstancedBoxes({ layer: 'fac', storey: 5, material: precastMat, boxes: upperParapet });

    const capTrim = [
      [px0 - 0.42, py0 - 0.42, plantZ + 0.65, px1 + 0.42, py0 + 0.32, plantZ + 0.78],
      [px0 - 0.42, py1 - 0.32, plantZ + 0.65, px1 + 0.42, py1 + 0.42, plantZ + 0.78],
      [px0 - 0.42, py0 - 0.42, plantZ + 0.65, px0 + 0.32, py1 + 0.42, plantZ + 0.78],
      [px1 - 0.32, py0 - 0.42, plantZ + 0.65, px1 + 0.42, py1 + 0.42, plantZ + 0.78]
    ];
    this.addInstancedBoxes({ layer: 'fac', storey: 5, material: parapetCapMat, boxes: capTrim });

    // 3 Architectural Louvered Rooftop Mechanical Penthouse Screens
    // (1) West-Central AHU Penthouse Enclosure (wraps existing AHU)
    this.createBox({
      layer: 'fac',
      name: 'West Rooftop Louvered AHU Penthouse Screen',
      spec: 'Acoustic Extruded Aluminum Horizontal Louver Enclosure',
      storey: 5,
      material: louverMat,
      bounds: [63.2, 61.2, plantZ, 82.8, 78.8, plantZ + 3.15]
    });
    this.createBox({
      layer: 'fac',
      name: 'West Penthouse Flat Concrete Roof Cap',
      spec: 'Insulated Roof Cap with Aluminum Coping',
      storey: 5,
      material: roofMembraneMat,
      bounds: [63.0, 61.0, plantZ + 3.15, 83.0, 79.0, plantZ + 3.45]
    });

    // (2) South-East Chiller Penthouse Enclosure (wraps existing Chiller)
    this.createBox({
      layer: 'fac',
      name: 'East Rooftop Louvered Chiller Penthouse Screen',
      spec: 'Acoustic Extruded Aluminum Horizontal Louver Enclosure',
      storey: 5,
      material: louverMat,
      bounds: [85.2, 47.2, plantZ, 104.8, 56.8, plantZ + 2.75]
    });
    this.createBox({
      layer: 'fac',
      name: 'East Penthouse Flat Concrete Roof Cap',
      spec: 'Insulated Roof Cap with Aluminum Coping',
      storey: 5,
      material: roofMembraneMat,
      bounds: [85.0, 47.0, plantZ + 2.75, 105.0, 57.0, plantZ + 3.05]
    });

    // (3) North-East Open-Top Louvered Mechanical Yard (wraps water tanks & condensers)
    const yardWallBoxes = [
      [96.0, 63.0, plantZ, 119.5, 63.45, plantZ + 2.95],  // South wall
      [96.0, 81.55, plantZ, 119.5, 82.0, plantZ + 2.95],  // North wall
      [96.0, 63.0, plantZ, 96.45, 82.0, plantZ + 2.95],   // West wall
      [119.05, 63.0, plantZ, 119.5, 82.0, plantZ + 2.95]  // East wall
    ];
    this.addInstancedBoxes({ layer: 'fac', storey: 5, material: louverMat, boxes: yardWallBoxes });
    // Secondary enclosed pump/control room inside the yard corner
    this.createBox({
      layer: 'fac',
      name: 'Rooftop Mechanical Pump Control Room',
      spec: 'Louvered Rooftop Equipment Shelter',
      storey: 5,
      material: louverMat,
      bounds: [100.5, 73.0, plantZ, 110.2, 80.5, plantZ + 3.35]
    });
    this.createBox({
      layer: 'fac',
      name: 'Rooftop Pump Room Roof Cap',
      spec: 'Insulated Metal Roof Cap',
      storey: 5,
      material: roofMembraneMat,
      bounds: [100.3, 72.8, plantZ + 3.35, 110.4, 80.7, plantZ + 3.60]
    });

    // Subtle protruding stainless chiller condenser boxes & tanks inside open yard
    [112.0, 116.8].forEach((tx, i) => {
      this.createCylinder({
        layer: 'pipe',
        name: `Rooftop Potable Cold Water Storage Tank #0${i + 1} (25,000L)`,
        spec: 'Insulated 316L Stainless Steel Sectional Water Tank',
        storey: 5,
        material: plantMat,
        x: tx,
        y: 75.8,
        z0: plantZ + 0.15,
        z1: plantZ + 3.45,
        radius: 1.95
      });
    });

    // Small condenser pods next to west penthouse (matching reference image)
    const rooftopPods = [
      [84.5, 74.0, plantZ, 87.2, 76.5, plantZ + 1.4],
      [88.2, 74.0, plantZ, 90.8, 76.5, plantZ + 1.4],
      [84.5, 77.4, plantZ, 87.8, 79.6, plantZ + 1.65],
      [98.0, 65.5, plantZ, 102.5, 70.0, plantZ + 1.9]
    ];
    this.addInstancedBoxes({ layer: 'hvac', storey: 5, material: plantMat, boxes: rooftopPods });

    // Vertical Cold & Hot Water Supply Risers connecting Roof Tanks down to Levels 0-4
    this.createCylinder({
      layer: 'pipe',
      name: 'Main Vertical Cold Water Riser (Tank to Bathrooms & Kitchen)',
      spec: 'Insulated Stainless Steel Riser DN100',
      storey: 5,
      material: coldWaterMat,
      x: 113.04,
      y: 71.15,
      z0: 0.5,
      z1: plantZ + 0.4,
      radius: 0.08
    });
    this.createCylinder({
      layer: 'pipe',
      name: 'Main Vertical Hot Water Riser (Roof Boiler to Bathrooms & Kitchen)',
      spec: 'Insulated Copper Hot Water Riser DN80',
      storey: 5,
      material: hotWaterMat,
      x: 115.03,
      y: 71.55,
      z0: 0.5,
      z1: plantZ + 0.4,
      radius: 0.065
    });

    // Rooftop Hot Water Calorifier, Central AHU & Chiller (inside louvered screens — visible in X-Ray / layer toggle!)
    this.createBox({
      layer: 'pipe',
      name: 'Rooftop Central Hot Water Calorifier & Heat Pump Plant',
      spec: 'High-Efficiency Commercial Hot Water Generator (65°C)',
      storey: 5,
      material: hotWaterMat,
      bounds: [111, 66.0, plantZ + 0.1, 118, 70.5, plantZ + 2.1]
    });
    this.createBox({
      layer: 'hvac',
      name: 'Rooftop Packaged Central AHU Plant (36,000 CFM)',
      spec: 'Heat-Recovery Air Handling Unit with Variable Speed Drives',
      storey: 5,
      material: plantMat,
      bounds: [64, 62, plantZ + 0.1, 82, 78, plantZ + 2.8]
    });
    this.createBox({
      layer: 'pipe',
      name: 'Rooftop Air-Cooled Magnetic-Bearing Water Chiller',
      spec: '850 kW High-Efficiency Chiller Plant',
      storey: 5,
      material: plantMat,
      bounds: [86, 48, plantZ + 0.1, 104, 56, plantZ + 2.5]
    });
  }

  // =========================================================================
  // 3D FLOATING LABELS FOR INTERIOR WALKTHROUGH (MEPF & CLASHES)
  // =========================================================================
  createTextSprite(text, bgColor = 'rgba(15, 23, 42, 0.9)', borderColor = '#38BDF8') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 110;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(8, 8, 496, 94, 16);
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 56);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(3.2, 0.7, 1);
    return sprite;
  }

  buildWalkthroughLabels() {
    const items = [
      { text: 'SUPPLY AIR DUCT (1400x650mm)', pos: [68, 70, 4.35], border: '#06B6D4' },
      { text: 'CLASH-03: FIRE MAIN vs LED LIGHT', pos: [74, 68.2, 4.65], bg: 'rgba(153, 27, 27, 0.95)', border: '#EF4444' },
      { text: 'FIREFIGHTING PIPE (DN150)', pos: [80, 68.4, 4.55], border: '#EF4444' },
      { text: 'PENDANT SPRINKLER HEAD', pos: [84, 68.4, 4.0], border: '#FBBF24' },
      { text: 'CABLE TRAY & WIRE BUNDLES', pos: [92, 67.7, 4.15], border: '#F59E0B' },
      { text: 'COLD WATER PIPE (DN100)', pos: [104, 71.15, 4.35], border: '#3B82F6' },
      { text: 'HOT WATER PIPE (DN80)', pos: [108, 71.55, 4.35], border: '#F97316' },
      { text: 'CONNECTED TO KITCHEN & WASHROOMS', pos: [114, 69.5, 3.4], border: '#10B981' },
      { text: 'CLASH-01: SUPPLY DUCT vs RC BEAM', pos: [84, 70, 8.85], bg: 'rgba(153, 27, 27, 0.95)', border: '#EF4444' },
      { text: 'CEILING CASSETTE AC UNIT', pos: [98, 90, 7.6], border: '#06B6D4' },
      { text: 'CLASH-02: HOT WATER vs CABLE TRAY', pos: [104, 72.5, 12.4], bg: 'rgba(153, 27, 27, 0.95)', border: '#EF4444' }
    ];

    items.forEach((it) => {
      const sp = this.createTextSprite(it.text, it.bg, it.border);
      sp.position.set(it.pos[0], it.pos[1], it.pos[2]);
      this.labelGroup.add(sp);
    });
  }

  setWalkthroughLabelsVisible(visible) {
    this.labelGroup.visible = visible;
  }

  createBox({ layer, name, spec, storey, material, bounds }) {
    const [x0, y0, z0, x1, y1, z1] = bounds;
    const geo = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    mesh.castShadow = layer !== 'arch';
    mesh.receiveShadow = true;

    const edgeGeo = new THREE.EdgesGeometry(geo, 24);
    const edgeLines = new THREE.LineSegments(edgeGeo, this.mats.getCadEdgeMaterial());
    edgeLines.raycast = () => {};
    edgeLines.visible = (this.renderMode === 'technical');
    mesh.add(edgeLines);

    const id = `bim-elem-${this.elements.length}`;
    const component = {
      id, name, spec, layer, storey, bounds, mesh, edges: edgeLines,
      realisticMat: material,
      cadMat: this.mats.getCad(material),
      baseZ: mesh.position.z,
      metadata: getBimElementMetadata({ id: this.elements.length, name, layer })
    };
    mesh.userData = component;
    this.elements.push(component);
    this.elementsById.set(id, component);
    this.storeyGroups[storey].add(mesh);
    return component;
  }

  createCylinder({ layer, name, spec, storey, material, x, y, z0, z1, radius }) {
    const h = Math.abs(z1 - z0);
    const geo = new THREE.CylinderGeometry(radius, radius, h, 20);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, (z0 + z1) / 2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const edgeGeo = new THREE.EdgesGeometry(geo, 28);
    const edgeLines = new THREE.LineSegments(edgeGeo, this.mats.getCadEdgeMaterial());
    edgeLines.raycast = () => {};
    edgeLines.visible = (this.renderMode === 'technical');
    mesh.add(edgeLines);

    const id = `bim-elem-${this.elements.length}`;
    const component = {
      id, name, spec, layer, storey,
      bounds: [x - radius, y - radius, z0, x + radius, y + radius, z1],
      mesh, edges: edgeLines,
      realisticMat: material,
      cadMat: this.mats.getCad(material),
      baseZ: mesh.position.z,
      metadata: getBimElementMetadata({ id: this.elements.length, name, layer })
    };
    mesh.userData = component;
    this.elements.push(component);
    this.elementsById.set(id, component);
    this.storeyGroups[storey].add(mesh);
    return component;
  }

  setStoreyFilter(storeyId, displayMode = null) {
    this.currentStorey = storeyId;
    if (displayMode) this.storeyDisplayMode = displayMode;
    this.refreshVisibilityAndMaterials();
  }

  setStoreyDisplayMode(displayMode) {
    this.storeyDisplayMode = displayMode;
    this.refreshVisibilityAndMaterials();
  }

  setLayerVisibility(layerId, isVisible) {
    this.layerVisibility[layerId] = isVisible;
    this.refreshVisibilityAndMaterials();
  }

  setGhostMode(enableGhost) {
    this.ghostMode = enableGhost;
    this.refreshVisibilityAndMaterials();
  }

  setRenderMode(mode) {
    this.renderMode = mode;
    this.refreshVisibilityAndMaterials();
  }

  refreshVisibilityAndMaterials() {
    const isCad = this.renderMode === 'technical';
    const ghostMat = this.mats.get('ghost');
    const storeyGhostMat = this.mats.get('storey_ghost') || ghostMat;
    const isAll = this.currentStorey === 'all';
    const targetStorey = isAll ? null : parseInt(this.currentStorey, 10);
    const isSolo = !isAll && this.storeyDisplayMode === 'solo';

    this.storeyGroups.forEach((group, idx) => {
      group.visible = isAll || !isSolo || idx === targetStorey;
    });

    this.elements.forEach((comp) => {
      const isLayerOn = this.layerVisibility[comp.layer] !== false;
      if (isAll || comp.storey === targetStorey) {
        comp.mesh.visible = isLayerOn;
        const isXRay = this.ghostMode && (comp.layer === 'fac' || comp.layer === 'arch');
        comp.mesh.material = isXRay ? ghostMat : (isCad ? comp.cadMat : comp.realisticMat);
        comp.edges.visible = !isXRay && isCad;
      } else if (isSolo) {
        comp.mesh.visible = false;
        comp.edges.visible = false;
      } else {
        const isShell = comp.layer === 'fac' || comp.layer === 'arch' || comp.layer === 'str';
        comp.mesh.visible = isShell && isLayerOn;
        comp.mesh.material = storeyGhostMat;
        comp.edges.visible = false;
      }
    });

    this.instancedItems.forEach((item) => {
      const isLayerOn = this.layerVisibility[item.layer] !== false;
      if (isAll || item.storey === targetStorey) {
        item.mesh.visible = isLayerOn;
        const isXRay = this.ghostMode && (item.layer === 'fac' || item.layer === 'arch');
        item.mesh.material = isXRay ? ghostMat : (isCad ? item.cadMat : item.realisticMat);
      } else if (isSolo) {
        item.mesh.visible = false;
      } else {
        const isShell = item.layer === 'fac' || item.layer === 'arch';
        item.mesh.visible = isShell && isLayerOn;
        item.mesh.material = storeyGhostMat;
      }
    });
  }

  setExplodeOffset(offset) {
    this.explodeDistance = offset;
    this.storeyGroups.forEach((group, idx) => { group.position.z = idx * offset; });
  }

  getStoreySummary(storeyId) {
    if (storeyId === 'all') {
      return { id: 'all', name: 'All Storeys (Unified Building · 6 Levels)', elevation: 0.0, height: 28.0, count: this.elements.length, layers: ['arch', 'fac', 'str', 'furn', 'hvac', 'pipe', 'fire', 'elec'] };
    }
    const idx = parseInt(storeyId, 10);
    const cfg = BIM_CONFIG.storeys.find((s) => s.id === idx);
    const elements = this.elements.filter((e) => e.storey === idx);
    return {
      id: idx,
      name: cfg ? cfg.name : `Level ${idx}`,
      elevation: cfg ? cfg.elevation : 0.0,
      height: cfg ? cfg.height : 4.0,
      count: elements.length,
      layers: [...new Set(elements.map((e) => e.layer))]
    };
  }
}