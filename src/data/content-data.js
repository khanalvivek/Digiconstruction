export const siteContent = {
  meta: {
    title: "Digiconstruction — Digital Engineering & 3D Building Information Modeling",
    description: "An interactive digital engineering platform for architects, structural engineers, and MEP specialists: explore building information modeling, spatial coordination, clash detection, and digital twins."
  },
  hero: {
    kicker: "BIM awareness for engineers",
    title: "Build it twice.\nOnce in the model, once on site.",
    lead: "Digiconstruction is an educational initiative for architecture, engineering, and construction (AEC) professionals. Discover how federated 3D models, data-rich schemas, and clash coordination prevent multimillion-dollar rework before ground is broken.",
    primaryCta: { text: "Explore 3D Building Model", href: "#model" },
    secondaryCta: { text: "Why BIM matters →", href: "#why" }
  },
  whyBim: {
    kicker: "Why BIM",
    title: "On a drawing set, the problem is invisible.\nIn the model, it is impossible to miss.",
    lead: "Traditional 2D drawing workflows force disparate disciplines to spot complex spatial interferences across hundreds of isolated sheets. BIM unites the entire project team around a single source of geometric and parametric truth.",
    comparisons: [
      {
        aspect: "Coordination & Clashes",
        traditional: "Disciplines overlay disparate 2D CAD sheets and attempt to spot interferences manually; undetected clashes become emergency site RFIs.",
        bim: "Disciplines federate multidisciplinary models (IFC/RVT) to execute automated automated spatial clash detection before fabrication.",
        benefit: "Up to 80% reduction in uncoordinated site clashes"
      },
      {
        aspect: "Quantities & Estimation",
        traditional: "Estimators count lengths and areas from static PDFs, manually recounting every time an architect or engineer issues an addendum.",
        bim: "Bill of Quantities (BoQ) is derived parametrically from actual 3D solids and schedules dynamically update in real time with design revisions.",
        benefit: "Instant, auditable 5D quantity takeoffs"
      },
      {
        aspect: "Design Changes",
        traditional: "A column relocation requires manually tracking down and re-drafting plans, sections, elevations, and structural schedules.",
        bim: "Modify a BIM element once. Every plan, elevation, section, callout, schedule, and 3D visualization reflects the revision automatically.",
        benefit: "100% document consistency across all deliverables"
      },
      {
        aspect: "Handover & Operations",
        traditional: "As-built data sits in scattered lever-arch files, obsolete PDFs, and unindexed equipment manuals that facility teams rarely open.",
        bim: "A verified digital twin with embedded COBie asset data, maintenance intervals, and warranty records passes directly to CAFM systems.",
        benefit: "Streamlined facility lifecycle operations"
      }
    ]
  },
  dimensions: {
    kicker: "What a model carries",
    title: "Beyond 3D: The Dimensions of BIM",
    lead: "BIM is far more than 3D geometry. Each dimension binds specialized engineering parameters to physical elements throughout the asset lifecycle.",
    tabs: [
      {
        id: "d3",
        code: "3D",
        name: "Geometry",
        title: "3D: Parametric Geometry & Spatial Coordination",
        body: "Physical building elements—slabs, columns, curtain walls, ducts, valves, and cable trays—exist as intelligent parametric solids containing exact dimensions, materials, and spatial relationships.",
        points: [
          "Eliminates spatial guesswork with millimetric tolerance verification.",
          "Automated multidisciplinary clash detection between Architecture, Structure, and MEP.",
          "Visual communication that bridges client stakeholders, engineers, and trade contractors."
        ]
      },
      {
        id: "d4",
        code: "4D",
        name: "Time",
        title: "4D: Time, Sequencing & Logistics Simulation",
        body: "By linking 3D elements to the construction programme (Primavera P6 or MS Project), 4D BIM produces step-by-step digital rehearsals of the erection sequence.",
        points: [
          "Simulate crane radiuses, laydown zones, and formwork cycles before site mobilization.",
          "Identify temporary works clashes, site access bottlenecks, and trade stacking hazards.",
          "Compare planned schedule against actual laser-scanned site progress in real time."
        ]
      },
      {
        id: "d5",
        code: "5D",
        name: "Cost",
        title: "5D: Cost Estimation & Dynamic Budgeting",
        body: "Quantities are extracted directly from model objects and mapped to composite unit rates, transforming static estimates into living cost models.",
        points: [
          "Instant Quantity Takeoff (QTO) derived straight from structural and architectural volumes.",
          "Real-time cost feedback during value engineering and design option comparisons.",
          "Accurate valuation of progress claims against verified installed components."
        ]
      },
      {
        id: "d6",
        code: "6D",
        name: "Operation",
        title: "6D: Facility Management & Digital Twins",
        body: "During handover, the federated model evolves into an operational asset information model (AIM) connected to building management systems (BMS) and IoT sensors.",
        points: [
          "COBie (Construction Operations Building Information Exchange) data structured for CAFM.",
          "Instant access to maintenance schedules, serial numbers, manuals, and warranty dates.",
          "Predictive maintenance through real-time telemetry mapped to 3D equipment."
        ]
      },
      {
        id: "d7",
        code: "7D",
        name: "Sustainability",
        title: "7D: Embodied Carbon & Operational Energy",
        body: "Evaluates environmental impact by tracking embodied carbon in concrete and steel, daylight analysis, solar gain, and operational energy lifecycle performance.",
        points: [
          "Whole-life carbon assessments (WLC) calculated directly from material volume takeoffs.",
          "Dynamic thermal modeling and compliance verification with building codes.",
          "Circular economy passports documenting material deconstructability and recycling potential."
        ]
      }
    ]
  },
  disciplines: {
    kicker: "Disciplines",
    title: "How Engineering Disciplines Connect",
    lead: "In a Common Data Environment (CDE), each discipline authors its own native domain model, federated weekly to ensure seamless multidisciplinary coordination.",
    cards: [
      {
        code: "ARCH",
        title: "Architecture & Facades",
        badge: "Architectural",
        description: "Establishes spatial planning, envelope performance, monumental portico articulation, acoustic partitions, fire compartments, and egress corridors.",
        focus: "LOD 350 / Space planning, envelope thermal performance, aesthetic detailing"
      },
      {
        code: "STR",
        title: "Structural Engineering",
        badge: "Structural",
        description: "Models load-bearing reinforced concrete shear walls, post-tensioned slabs, beams, columns, foundation piles, and precast stair flights.",
        focus: "LOD 400 / Structural framing, rebar detailing, load paths, deflection tolerances"
      },
      {
        code: "MEP",
        title: "Building Services (MEPF)",
        badge: "Mechanical, Electrical, Plumbing, Fire",
        description: "Routes supply and return air ductwork, chilled water loops, fire suppression sprinkler grids, acoustic risers, cable trays, and roof plant machinery.",
        focus: "LOD 350 / Spatial headroom, service corridors, riser shafts, maintenance access"
      },
      {
        code: "CIVIL",
        title: "Civil & Infrastructure",
        badge: "Site & Utilities",
        description: "Coordinates existing site topography, subterranean utility tie-ins, storm drainage, pedestrian walkways, street furniture, and landscape grading.",
        focus: "LOD 300 / GIS alignment, earthworks, stormwater retention, site access"
      }
    ]
  },
  lifecycle: {
    kicker: "Lifecycle",
    title: "ISO 19650 Project Delivery Workflow",
    lead: "Information flows progressively through structured lifecycle gates in accordance with international standards.",
    stages: [
      {
        num: "01",
        name: "Strategic Brief",
        role: "Client & Project Management",
        desc: "Define Organizational Information Requirements (OIR) and Exchange Information Requirements (EIR)."
      },
      {
        num: "02",
        name: "Concept & Planning",
        role: "Architectural & Civil",
        desc: "Test massing, zoning, solar orientation, and structural feasibility options."
      },
      {
        num: "03",
        name: "Detailed Design",
        role: "All Disciplines Federated",
        desc: "LOD 350 design freeze with weekly automated clash detection runs in the CDE."
      },
      {
        num: "04",
        name: "Construction & 4D",
        role: "General Contractor & Trades",
        desc: "Fabrication-level LOD 400 modeling, procurement integration, and 4D crane logistics."
      },
      {
        num: "05",
        name: "Handover & COBie",
        role: "Commissioning & Asset Owners",
        desc: "Point-cloud laser verified as-built digital twin handed over with structured COBie data."
      },
      {
        num: "06",
        name: "Digital Twin Ops",
        role: "Facility Management",
        desc: "Real-time IoT telemetry, preventive asset maintenance, and carbon tracking."
      }
    ]
  },
  standards: {
    kicker: "Standards",
    title: "Open Standards: No Vendor Lock-In",
    lead: "Modern digital engineering relies on open, international standards maintained by buildingSMART and ISO.",
    items: [
      {
        code: "ISO 19650",
        title: "Information Management",
        desc: "The global benchmark governing the organization, digitization, and governance of building information across design and asset management."
      },
      {
        code: "IFC 4.3",
        title: "Industry Foundation Classes",
        desc: "An open, neutral ISO 16739 data schema that enables cross-platform geometry and property exchange without proprietary CAD software dependency."
      },
      {
        code: "BCF 3.0",
        title: "BIM Collaboration Format",
        desc: "An open XML/REST standard for tracking design issues, clash camera coordinates, and responsibility workflows between distinct authoring tools."
      },
      {
        code: "COBie",
        title: "Asset Operations Exchange",
        desc: "A structured relational dataset capturing equipment spaces, manuals, serial numbers, and maintenance schedules for immediate CAFM integration."
      }
    ]
  },
  scanToBim: {
    kicker: "Reality Capture",
    title: "Scan-to-BIM & As-Built Verification",
    lead: "Terrestrial LiDAR and photogrammetric point clouds capture reality down to 2-millimeter accuracy. Comparing the as-built scan against the federated BIM model detects construction deviations before finishes are applied.",
    points: [
      "Overcomes missing historic drawings in retrofit and adaptive reuse projects.",
      "Identifies concrete slab level variances and column plumb tolerances before curtain wall installation.",
      "Generates permanent millimeter-accurate photographic and geometric archival records."
    ]
  },
  myths: {
    kicker: "Myths vs Reality",
    title: "Four Misconceptions Engineers Still Hold",
    items: [
      {
        myth: "“BIM is just 3D Revit or ArchiCAD software.”",
        reality: "BIM is a collaborative information management process. 3D geometry is merely the spatial container for data, workflows, and lifecycle decision-making."
      },
      {
        myth: "“BIM is only cost-effective on mega-projects.”",
        reality: "On small and medium buildings, a single prevented clash between a primary duct and transfer girder easily saves thousands in crane downtime and structural remedial engineering."
      },
      {
        myth: "“BIM increases early engineering costs.”",
        reality: "The MacLeamy curve proves that shifting engineering decisions earlier in the design timeline lowers the cost of change exponentially compared to resolving mistakes on the construction site."
      },
      {
        myth: "“All stakeholders must use the identical software vendor.”",
        reality: "OpenBIM standards (IFC and BCF) allow structural engineers, MEP consultants, and architects to work in their specialized tools while federating smoothly."
      }
    ]
  },
  contact: {
    kicker: "Connect With Us",
    title: "Start Your Digital Engineering Transformation",
    lead: "Have questions about implementing ISO 19650 protocols, setting up an openBIM Common Data Environment, or arranging an institutional technical seminar? Connect directly with our engineering advisory panel.",
    details: [
      {
        label: "Direct Inquiries",
        value: "info.Digiconstruction@gmail.com",
        note: "Typical response within 24 business hours"
      },
      {
        label: "Engineering Advisory",
        value: "OpenBIM & ISO 19650 Guidance",
        note: "Vendor-neutral consulting & masterclasses"
      },
      {
        label: "Academic & Institutional",
        value: "Keynotes & Workshop Delivery",
        note: "University seminars & professional CPD credits"
      }
    ],
    disciplines: [
      "Structural Engineering",
      "Architecture & Envelope",
      "Mechanical & HVAC",
      "Electrical & Systems",
      "Plumbing & Public Health",
      "Fire Protection & Life Safety",
      "General Contracting / VDC",
      "Academic / Research / Student"
    ],
    topics: [
      "ISO 19650 Information Management",
      "Multidisciplinary Spatial Clash Detection",
      "OpenBIM & IFC 4.3 Data Workflows",
      "Scan-to-BIM & Laser Reality Capture",
      "4D Sequencing & 5D Cost Takeoff",
      "Institutional Guest Lecture / Keynote"
    ]
  },
  join: {
    kicker: "Join the Programme",
    title: "Ready to advance your digital engineering practice?",
    lead: "Connect with our community of structural engineers, MEP specialists, architects, and BIM managers. Receive monthly case studies, open-source IFC datasets, and practical coordination guides.",
    buttonText: "Subscribe for Engineering Insights",
    disclaimer: "Free educational resource. No commercial solicitations or spam."
  }
};
