export const BIM_CONFIG = {
  H: 4.0,
  H_LOBBY: 4.8,
  campusWidth: 72,
  campusDepth: 56,
  totalStoreys: 6,
  totalGfa: '24,192 m²',
  centerPoint: [90.0, 70.0, 12.0],

  blocks: [
    { id: 'main_building', code: 'SF-HQ', name: 'Digiconstruction Unified Headquarters Building', storeys: 6, gfa: '24,192 m²', bounds: [54, 42, 126, 98] }
  ],

  storeys: [
    { id: 'all', name: 'All Storeys (Unified Building · 6 Levels)', elevation: 0.0, height: 24.8 },
    { id: 0, name: 'Level 0 — Grand Lobby, Reception & Cafeteria Kitchen', elevation: 0.0, height: 4.8 },
    { id: 1, name: 'Level 1 — Engineering Studio & Washrooms', elevation: 4.8, height: 4.0 },
    { id: 2, name: 'Level 2 — Collaborative Workspaces & Server Room', elevation: 8.8, height: 4.0 },
    { id: 3, name: 'Level 3 — Architectural Design & Pantry Floor', elevation: 12.8, height: 4.0 },
    { id: 4, name: 'Level 4 — Executive Suites & Boardrooms', elevation: 16.8, height: 4.0 },
    { id: 5, name: 'Level 5 — Rooftop Plant, Water Tanks & Chillers', elevation: 20.8, height: 4.0 }
  ],

  layers: [
    { id: 'arch', name: 'Architecture & Envelope', color: '#4DA2EC', defaultOn: true },
    { id: 'fac', name: 'Facade & Masonry', color: '#C8644A', defaultOn: true },
    { id: 'str', name: 'Structural Frame', color: '#8899AA', defaultOn: true },
    { id: 'furn', name: 'Interiors, Furniture & Lighting', color: '#A855F7', defaultOn: true },
    { id: 'hvac', name: 'HVAC Ducts & AC Units', color: '#06B6D4', defaultOn: true },
    { id: 'pipe', name: 'Cold/Hot Water & Drainage Pipes', color: '#3B82F6', defaultOn: true },
    { id: 'fire', name: 'Firefighting Pipes & Sprinklers', color: '#EF4444', defaultOn: true },
    { id: 'elec', name: 'Cable Trays & Wire Bundles', color: '#F59E0B', defaultOn: true },
    { id: 'site', name: 'Topography, Roads, Cars & People', color: '#10B981', defaultOn: true }
  ],

  clashes: [
    {
      id: 'clash-0',
      code: 'CLASH-01',
      title: 'Primary Supply Duct vs RC Transfer Beam (Level 1)',
      storey: 1,
      storeyName: 'Level 1 — Engineering Studio & Washrooms',
      grid: 'Grid C-3 (Central Corridor)',
      location: [84.0, 70.0, 8.2],
      bb: [83.2, 69.3, 7.8, 84.8, 70.7, 8.6],
      severity: 'Critical Hard Clash',
      status: 'Open / Assigned to HVAC Lead',
      disciplines: ['HVAC', 'Structure'],
      elementA: {
        name: 'Primary Supply Air Duct (1400 x 650 mm)',
        ifcClass: 'IfcDuctSegment',
        spec: 'Galvanized Sheet Steel 1400 x 650 mm',
        guid: '3aB8xQ2Z18vP9eKm_L0114',
        system: 'HVAC Supply Air Header'
      },
      elementB: {
        name: 'Reinforced Concrete Transfer Girder',
        ifcClass: 'IfcBeam',
        spec: 'Post-Tensioned RC Beam 450 x 700 mm (C40/50)',
        guid: '1fG7kL9W02rT5vBn_S0883',
        system: 'Structural Primary Framing'
      },
      description: 'The main supply duct intersects the lower flange of the concrete transfer beam along the central service spine.',
      recommendation: 'Transition duct to twin 800x450mm shallow ducts beneath girder soffit.'
    },
    {
      id: 'clash-1',
      code: 'CLASH-02',
      title: 'Hot Water Riser vs HV Electrical Cable Tray (Level 2)',
      storey: 2,
      storeyName: 'Level 2 — Collaborative Workspaces',
      grid: 'Grid D-3 (East Wet Core)',
      location: [104.0, 72.5, 11.9],
      bb: [103.4, 72.0, 11.6, 104.6, 73.0, 12.2],
      severity: 'Major Clearance Clash',
      status: 'Open / Requires RFI #108',
      disciplines: ['Plumbing', 'Electrical'],
      elementA: {
        name: 'Insulated Hot Water Supply Pipe (DN80)',
        ifcClass: 'IfcPipeSegment',
        spec: 'Insulated Copper/PPR DN80 Hot Water Line (65°C)',
        guid: '9qR4mP8X33vC1wTn_P0452',
        system: 'Domestic Hot Water Distribution'
      },
      elementB: {
        name: 'HV Power Cable Containment Tray (600 x 100 mm)',
        ifcClass: 'IfcCableCarrierSegment',
        spec: 'Perforated Galvanized Steel Cable Tray',
        guid: '2kH6vT5Q88yM3xPz_S0120',
        system: 'Electrical Power Distribution'
      },
      description: 'Hot water distribution pipe crosses directly over the high-voltage cable tray with less than 50mm clearance.',
      recommendation: 'Offset hot water pipe 350mm north and install thermal/moisture drip shield.'
    },
    {
      id: 'clash-2',
      code: 'CLASH-03',
      title: 'Firefighting Main Pipe vs Recessed LED Troffer (Level 0)',
      storey: 0,
      storeyName: 'Level 0 — Grand Lobby & Cafeteria',
      grid: 'Grid B-2 (Lobby Ceiling)',
      location: [74.0, 68.2, 4.15],
      bb: [73.4, 67.8, 3.9, 74.6, 68.6, 4.4],
      severity: 'Moderate Coordination Clash',
      status: 'Pending MEP Signoff',
      disciplines: ['Fire Protection', 'Architecture'],
      elementA: {
        name: 'Firefighting Sprinkler Main Pipe (DN150)',
        ifcClass: 'IfcPipeSegment',
        spec: 'Schedule 40 Seamless Steel Fire Main DN150',
        guid: '7yU3eW5R91bV8mKx_E0772',
        system: 'Wet Fire Suppression System'
      },
      elementB: {
        name: 'Architectural Recessed LED Ceiling Luminaire',
        ifcClass: 'IfcLightFixture',
        spec: '1200 x 300 mm Recessed Architectural Linear LED',
        guid: '4tO9iU2A11nE7rQw_F0338',
        system: 'Interior Lighting'
      },
      description: 'Firefighting header conflicts with the upper housing depth of the suspended lobby LED luminaire.',
      recommendation: 'Shift luminaire grid 400mm south or raise fire main offset by 180mm.'
    }
  ]
};

export function getBimElementMetadata(component) {
  const defaults = {
    guid: '2bX9kM4Z18vT9eQm_' + Math.abs(component.id || 100).toString(36),
    lod: 'LOD 400',
    phase: 'New Construction',
    status: 'Design Verified',
    fireRating: '120 Minutes (REI 120)',
    omniClass: '23-13 00 00 Building Element',
    uValue: 'N/A'
  };

  switch (component.layer) {
    case 'str':
      return { ...defaults, ifcClass: component.name.includes('Column') ? 'IfcColumn' : component.name.includes('Beam') ? 'IfcBeam' : 'IfcSlab', concreteGrade: 'C40/50 Reinforced Concrete' };
    case 'fac':
      return { ...defaults, ifcClass: 'IfcCovering', uValue: '0.16 W/m²·K' };
    case 'arch':
      return { ...defaults, ifcClass: component.name.includes('Glazing') ? 'IfcCurtainWall' : 'IfcBuildingElementProxy', uValue: '1.0 W/m²·K' };
    case 'furn':
      return { ...defaults, ifcClass: component.name.includes('LED') || component.name.includes('Light') ? 'IfcLightFixture' : component.name.includes('Monitor') || component.name.includes('Server') ? 'IfcElectricAppliance' : 'IfcFurniture' };
    case 'hvac':
      return { ...defaults, ifcClass: component.name.includes('AC') || component.name.includes('AHU') ? 'IfcUnitaryEquipment' : 'IfcDuctSegment' };
    case 'pipe':
      return { ...defaults, ifcClass: component.name.includes('Tank') ? 'IfcTank' : component.name.includes('Chiller') ? 'IfcChiller' : 'IfcPipeSegment' };
    case 'fire':
      return { ...defaults, ifcClass: component.name.includes('Sprinkler') ? 'IfcFireSuppressionTerminal' : 'IfcPipeSegment' };
    case 'elec':
      return { ...defaults, ifcClass: component.name.includes('Tray') ? 'IfcCableCarrierSegment' : 'IfcCableSegment' };
    case 'site':
      return { ...defaults, ifcClass: 'IfcGeographicElement' };
    default:
      return defaults;
  }
}