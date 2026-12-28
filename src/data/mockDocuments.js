export const INITIAL_DOCUMENTS = [
  {
    id: 'doc-ev-thermal',
    filename: 'EV_800V_Battery_Thermal_Spec_v3.2.pdf',
    title: '800V Traction Battery Thermal Management Specification',
    category: 'EV Powertrain',
    standard: 'UN 38.3 / GB 38031',
    pages: 112,
    sizeMB: 6.4,
    uploadedAt: '2026-12-20',
    status: 'indexed',
    revision: 'Rev 3.2',
    summary:
      'Defines liquid-cooling loop architecture, cell-level temperature limits, runaway propagation containment, and cold-soak preconditioning logic for 800V NMC 811 battery packs.',
    sampleExcerpt:
      'Section 4.3 — Cell Temperature Operating Envelope: Continuous discharge is permitted between 0°C and 50°C at pack inlet coolant flow >= 18 L/min. Above 55°C peak cell temperature, derating ramps linearly to 0% torque at 62°C.',
    sections: [
      { title: '2.1 Coolant Loop Topology', page: 14 },
      { title: '4.3 Cell Temperature Operating Envelope', page: 38 },
      { title: '6.1 Thermal Runaway Mitigation & Venting', page: 67 },
      { title: '7.4 Fast-Charge Preconditioning Profile', page: 91 },
    ],
  },
  {
    id: 'doc-dct-manual',
    filename: 'DCT750_Service_and_Torque_Manual.pdf',
    title: '7-Speed Wet Dual-Clutch Transmission Service Manual',
    category: 'Drivetrain',
    standard: 'OEM-TSB-2025-14',
    pages: 148,
    sizeMB: 9.8,
    uploadedAt: '2026-12-18',
    status: 'indexed',
    revision: 'Rev 2.0',
    summary:
      'Workshop repair manual covering clutch pack endplay calibration, mechatronic valve body torque sequences, fluid fill temperatures, and NVH diagnostic flowcharts.',
    sampleExcerpt:
      'Section 5.2 — Mechatronic Module Fasteners: Torque M6 housing bolts in cross-pattern sequence: Stage 1 to 6 Nm, Stage 2 to 10 Nm + 45° angular turn. Replace single-use aluminum bolts after removal.',
    sections: [
      { title: '3.1 Clutch Pack Clearance Inspection', page: 29 },
      { title: '5.2 Mechatronic Module Fasteners', page: 62 },
      { title: '6.4 Hydraulic Fluid Specification & Level', page: 88 },
      { title: '8.2 Fault Code P175E / P175F Diagnostics', page: 121 },
    ],
  },
  {
    id: 'doc-iso-26262',
    filename: 'ISO_26262_Functional_Safety_Guide.pdf',
    title: 'Road Vehicles — Functional Safety Engineering Summary',
    category: 'Compliance',
    standard: 'ISO 26262:2018',
    pages: 76,
    sizeMB: 3.1,
    uploadedAt: '2026-12-15',
    status: 'indexed',
    revision: 'Ed. 2',
    summary:
      'Engineering reference mapping HARA severity/exposure/controllability matrices, ASIL decomposition patterns, FTTI budgets, and hardware architectural metrics (SPFM, LFM, PMHF).',
    sampleExcerpt:
      'Section 3.4 — Hardware Architectural Metrics: For ASIL-D safety goals, the Single-Point Fault Metric (SPFM) shall be >= 99%, Latent-Fault Metric (LFM) >= 90%, and PMHF < 10^-8 per hour.',
    sections: [
      { title: '1.2 Hazard Analysis & Risk Assessment (HARA)', page: 9 },
      { title: '2.5 ASIL Decomposition Rules', page: 24 },
      { title: '3.4 Hardware Architectural Metrics', page: 44 },
      { title: '5.1 Fault-Tolerant Time Interval (FTTI)', page: 61 },
    ],
  },
  {
    id: 'doc-can-fd',
    filename: 'CAN_FD_Vehicle_Bus_Protocol_Rev4.pdf',
    title: 'In-Vehicle CAN-FD Network Architecture & Timing Spec',
    category: 'E/E Architecture',
    standard: 'ISO 11898-1:2015',
    pages: 48,
    sizeMB: 2.3,
    uploadedAt: '2026-12-12',
    status: 'indexed',
    revision: 'Rev 4.1',
    summary:
      'Physical layer termination requirements, arbitration vs. data-phase bitrate budgets, stub length limits, and SecOC message authentication frame overhead for chassis/ADAS domains.',
    sampleExcerpt:
      'Section 2.2 — Bitrate & Sample Point: Powertrain CAN-FD backbone operates at 500 kbps nominal arbitration phase (sample point 80%) and 2 Mbps data phase (sample point 75%) with 120 Ω split termination.',
    sections: [
      { title: '1.4 Bus Topology & Stub Length Limits', page: 11 },
      { title: '2.2 Bitrate & Sample Point Configuration', page: 19 },
      { title: '3.3 Error Frames & Bus-Off Recovery', page: 31 },
      { title: '4.1 SecOC Freshness Value Truncation', page: 40 },
    ],
  },
];

export const CATEGORY_OPTIONS = [
  'All',
  'EV Powertrain',
  'Drivetrain',
  'Compliance',
  'E/E Architecture',
  'Uploaded PDF',
];

export function formatFileSize(sizeMB) {
  if (sizeMB < 1) {
    return `${Math.round(sizeMB * 1024)} KB`;
  }
  return `${sizeMB.toFixed(1)} MB`;
}

export function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
