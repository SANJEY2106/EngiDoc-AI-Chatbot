export const STARTER_PROMPTS = [
  {
    id: 'prompt-battery',
    category: 'EV Powertrain',
    title: 'Thermal runaway & derating thresholds',
    query:
      'What are the cell temperature derating limits and cooling flow requirements for the 800V battery pack?',
  },
  {
    id: 'prompt-torque',
    category: 'Drivetrain',
    title: 'DCT mechatronic torque sequence',
    query:
      'Give me the bolt tightening sequence and fluid fill specification for the DCT750 mechatronic module.',
  },
  {
    id: 'prompt-asil',
    category: 'Compliance',
    title: 'ISO 26262 ASIL-D metrics',
    query:
      'What SPFM, LFM, and PMHF targets are required for an ASIL-D safety goal under ISO 26262?',
  },
  {
    id: 'prompt-canfd',
    category: 'E/E Architecture',
    title: 'CAN-FD backbone timing & termination',
    query:
      'What are the nominal and data-phase bitrates, sample points, and termination specs for the CAN-FD bus?',
  },
];

export const INITIAL_MESSAGES = [
  {
    id: 'msg-welcome-user',
    role: 'user',
    content:
      'What are the cell temperature derating limits and cooling flow requirements for the 800V battery pack?',
    timestamp: new Date(Date.now() - 1000 * 60 * 6).toISOString(),
    scopedDocIds: [],
  },
  {
    id: 'msg-welcome-assistant',
    role: 'assistant',
    content: {
      summary:
        'Based on the **800V Traction Battery Thermal Management Specification (Rev 3.2)**, continuous full-power discharge is allowed only when cell temperatures remain between `0°C` and `50°C` with sufficient coolant circulation.',
      bullets: [
        '**Normal envelope:** Continuous discharge permitted from `0°C` to `50°C` at pack inlet coolant flow `≥ 18 L/min` (50/50 glycol-water mixture).',
        '**Power derating ramp:** Above `55°C` peak cell temperature, torque output derates linearly to `0%` at `62°C` to protect cathode stability.',
        '**Fast-charge preconditioning:** Pack targets `28°C–34°C` cell median prior to accepting `> 250 kW` DC fast charge.',
        '**Thermal runaway venting:** Passive pressure-relief valves open at `1.8 ± 0.15 bar` gauge to divert gas away from cabin pass-through channels.',
      ],
      table: {
        headers: ['Parameter', 'Target / Limit', 'Condition'],
        rows: [
          ['Inlet coolant flow', '≥ 18 L/min', 'Continuous discharge'],
          ['Derating onset', '55 °C', 'Max cell NTC reading'],
          ['Zero-torque cutoff', '62 °C', 'Hard thermal protection'],
          ['Fast-charge window', '28 – 34 °C', 'DC charge > 250 kW'],
        ],
      },
      note: 'Verify delta-T across modules stays below `5°C` during endurance dynos; elevated variance triggers diagnostic trouble code `P0A7F-00`.',
    },
    sources: [
      {
        id: 'src-ev-43',
        docId: 'doc-ev-thermal',
        filename: 'EV_800V_Battery_Thermal_Spec_v3.2.pdf',
        section: 'Section 4.3 — Cell Temperature Operating Envelope',
        page: 38,
        relevance: 98,
        excerpt:
          'Continuous discharge is permitted between 0°C and 50°C at pack inlet coolant flow >= 18 L/min. Above 55°C peak cell temperature, derating ramps linearly to 0% torque at 62°C. A maximum inter-module delta-T of 5°C is enforced during sustained load.',
      },
      {
        id: 'src-ev-74',
        docId: 'doc-ev-thermal',
        filename: 'EV_800V_Battery_Thermal_Spec_v3.2.pdf',
        section: 'Section 7.4 — Fast-Charge Preconditioning Profile',
        page: 91,
        relevance: 91,
        excerpt:
          'Prior to DCFC sessions exceeding 250 kW, the thermal controller activates the PTC coolant heater until median cell temperature stabilizes inside the 28°C–34°C window.',
      },
      {
        id: 'src-ev-61',
        docId: 'doc-ev-thermal',
        filename: 'EV_800V_Battery_Thermal_Spec_v3.2.pdf',
        section: 'Section 6.1 — Thermal Runaway Mitigation & Venting',
        page: 67,
        relevance: 84,
        excerpt:
          'Enclosure burst-disc relief valves are calibrated to open at 1.8 ± 0.15 bar gauge, channeling off-gassing rearward past the rear subframe shield.',
      },
    ],
    timestamp: new Date(Date.now() - 1000 * 60 * 5.6).toISOString(),
  },
];

const KNOWLEDGE_BASE = [
  {
    keywords: ['battery', 'thermal', 'coolant', '800v', 'cell', 'runaway', 'derat', 'charge'],
    docIds: ['doc-ev-thermal'],
    response: {
      summary:
        'According to the **800V Traction Battery Thermal Management Specification (Rev 3.2)**, pack longevity and runaway containment depend on keeping cells inside strict thermal bands with active coolant loop monitoring.',
      bullets: [
        '**Normal envelope:** `0°C` to `50°C` continuous discharge with coolant flow rate `≥ 18 L/min`.',
        '**Derating curve:** Linear torque reduction starts at `55°C` peak cell reading and hits `0%` torque cutoff at `62°C`.',
        '**Fast-charge target:** Preconditioning warms or cools cells to `28°C–34°C` before allowing `> 250 kW` charging.',
        '**Containment:** Aero-gel inter-cell barriers delay adjacent propagation for at least `12 minutes` to exceed `GB 38031` evacuation requirements.',
      ],
      table: {
        headers: ['Metric', 'Specification', 'Standard Ref'],
        rows: [
          ['Coolant medium', '50/50 Low-Conductivity Glycol', 'Sec 2.1'],
          ['Max ΔT across pack', '≤ 5 °C', 'Sec 4.3'],
          ['Vent valve cracking', '1.8 ± 0.15 bar (g)', 'Sec 6.1'],
          ['Propagation delay', '≥ 12 min', 'GB 38031'],
        ],
      },
      note: 'All thresholds above are sourced from mock Phase 1 document data for UI demonstration.',
    },
    sources: [
      {
        id: 'src-kb-ev-1',
        docId: 'doc-ev-thermal',
        filename: 'EV_800V_Battery_Thermal_Spec_v3.2.pdf',
        section: 'Section 4.3 — Cell Temperature Operating Envelope',
        page: 38,
        relevance: 97,
        excerpt:
          'Continuous discharge is permitted between 0°C and 50°C at pack inlet coolant flow >= 18 L/min. Above 55°C peak cell temperature, derating ramps linearly to 0% torque at 62°C.',
      },
      {
        id: 'src-kb-ev-2',
        docId: 'doc-ev-thermal',
        filename: 'EV_800V_Battery_Thermal_Spec_v3.2.pdf',
        section: 'Section 6.1 — Thermal Runaway Mitigation & Venting',
        page: 67,
        relevance: 89,
        excerpt:
          'Mica-aerogel thermal barriers isolate adjacent prismatic cells, maintaining enclosure egress time above 12 minutes during single-cell nail penetration testing.',
      },
    ],
  },
  {
    keywords: ['dct', 'clutch', 'torque', 'mechatronic', 'bolt', 'transmission', 'fluid', 'p175e', 'gear'],
    docIds: ['doc-dct-manual'],
    response: {
      summary:
        'Per the **DCT750 Service and Torque Manual (Rev 2.0)**, reassembly of the mechatronic valve body requires two-stage torque-to-yield tightening and temperature-gated fluid leveling.',
      bullets: [
        '**Fastener preparation:** Discard all removed M6 aluminum housing bolts and install new bolts dry (no threadlocker).',
        '**Cross-pattern Stage 1:** Tighten all 11 bolts in a star pattern from center outward to `6 Nm`.',
        '**Cross-pattern Stage 2:** Finalize each bolt to `10 Nm + 45°` angular turn using a calibrated torque-angle wrench.',
        '**Fluid fill procedure:** Use approved synthetic DCTF-7 fluid; check overflow standpipe level strictly between `38°C` and `45°C` sump temperature.',
      ],
      table: {
        headers: ['Component', 'Spec / Procedure', 'Page'],
        rows: [
          ['M6 Mechatronic bolts', '6 Nm → 10 Nm + 45°', 'p. 62'],
          ['Sump drain plug', '22 Nm (new crush washer)', 'p. 88'],
          ['Fluid check temp', '38 °C – 45 °C', 'p. 88'],
          ['Wet clutch pack endplay', '0.18 – 0.32 mm', 'p. 29'],
        ],
      },
      note: 'After completing mechanical assembly, run the hydraulic kiss-point adaptation routine before returning the vehicle to service.',
    },
    sources: [
      {
        id: 'src-kb-dct-1',
        docId: 'doc-dct-manual',
        filename: 'DCT750_Service_and_Torque_Manual.pdf',
        section: 'Section 5.2 — Mechatronic Module Fasteners',
        page: 62,
        relevance: 98,
        excerpt:
          'Torque M6 housing bolts in cross-pattern sequence: Stage 1 to 6 Nm, Stage 2 to 10 Nm + 45° angular turn. Replace single-use aluminum bolts after removal.',
      },
      {
        id: 'src-kb-dct-2',
        docId: 'doc-dct-manual',
        filename: 'DCT750_Service_and_Torque_Manual.pdf',
        section: 'Section 6.4 — Hydraulic Fluid Specification & Level',
        page: 88,
        relevance: 92,
        excerpt:
          'With engine idling in Park and selector swept through R/D for 10 seconds each, verify sump oil temperature is 38°C–45°C before removing the level check plug.',
      },
    ],
  },
  {
    keywords: ['iso', '26262', 'asil', 'spfm', 'lfm', 'pmhf', 'hara', 'safety', 'ftti', 'decomposition'],
    docIds: ['doc-iso-26262'],
    response: {
      summary:
        'Under **ISO 26262:2018 (Part 5)**, an **ASIL-D** safety goal enforces the strictest quantitative hardware architectural targets to guard against random hardware faults.',
      bullets: [
        '**SPFM (Single-Point Fault Metric):** Must be `≥ 99%` to confirm residual and single-point faults are covered by safety mechanisms.',
        '**LFM (Latent-Fault Metric):** Must be `≥ 90%` ensuring dormant multiple-point faults are detected during key-on or periodic diagnostics.',
        '**PMHF (Probabilistic Metric for Random Hardware Failures):** Must remain `< 10⁻⁸ / hr` (`< 10 FIT`) over the operational lifecycle.',
        '**ASIL decomposition option:** An ASIL-D goal can be decomposed into `ASIL-B(D) + ASIL-B(D)`, `ASIL-C(D) + ASIL-A(D)`, or `ASIL-D(D) + QM(D)` only when sufficient independence is demonstrated.',
      ],
      table: {
        headers: ['ASIL Level', 'SPFM Target', 'LFM Target', 'PMHF Limit'],
        rows: [
          ['ASIL-B', '≥ 90%', '≥ 60%', '< 10⁻⁷ / hr'],
          ['ASIL-C', '≥ 97%', '≥ 80%', '< 10⁻⁷ / hr'],
          ['ASIL-D', '≥ 99%', '≥ 90%', '< 10⁻⁸ / hr'],
        ],
      },
      note: 'Diagnostic coverage claims must be verified against the Fault-Tolerant Time Interval (FTTI) of the target actuator domain.',
    },
    sources: [
      {
        id: 'src-kb-iso-1',
        docId: 'doc-iso-26262',
        filename: 'ISO_26262_Functional_Safety_Guide.pdf',
        section: 'Section 3.4 — Hardware Architectural Metrics',
        page: 44,
        relevance: 99,
        excerpt:
          'For ASIL-D safety goals, the Single-Point Fault Metric (SPFM) shall be >= 99%, Latent-Fault Metric (LFM) >= 90%, and PMHF < 10^-8 per hour.',
      },
      {
        id: 'src-kb-iso-2',
        docId: 'doc-iso-26262',
        filename: 'ISO_26262_Functional_Safety_Guide.pdf',
        section: 'Section 2.5 — ASIL Decomposition Rules',
        page: 24,
        relevance: 87,
        excerpt:
          'Decomposition requires freedom from interference (FFI) covering spatial, temporal, and communication channels between redundant elements.',
      },
    ],
  },
  {
    keywords: ['can', 'can-fd', 'canfd', 'bitrate', 'baud', 'termination', 'stub', 'secoc', 'sample', 'bus'],
    docIds: ['doc-can-fd'],
    response: {
      summary:
        'The **In-Vehicle CAN-FD Network Architecture & Timing Spec (Rev 4.1)** configures dual-bitrate operation across the powertrain backbone to support high-throughput ADAS and inverter telemetry.',
      bullets: [
        '**Nominal arbitration phase:** `500 kbps` with sample point configured at `80%` (tolerance `±1%`).',
        '**Fast data phase:** `2 Mbps` with sample point at `75%`; Transmitter Delay Compensation (TDC) is mandatory above `1 Mbps`.',
        '**Termination topology:** `120 Ω` split termination (`60 Ω + 60 Ω` with `4.7 nF` center capacitor to ground) placed exclusively at both physical backbone ends.',
        '**Stub length constraint:** Keep un-terminated ECU drop stubs `≤ 0.3 m` to minimize signal reflections during the data phase.',
      ],
      table: {
        headers: ['Bus Parameter', 'Nominal Value', 'Max / Tolerance'],
        rows: [
          ['Arbitration bitrate', '500 kbps', 'Sample point 80%'],
          ['Data-phase bitrate', '2 Mbps', 'Sample point 75%'],
          ['Split termination', '120 Ω total', '2 × 60 Ω ±1%'],
          ['ECU stub length', '≤ 0.3 m', 'Per ISO 11898-1'],
        ],
      },
      note: 'SecOC frames reserve 28 bits for the truncated MAC + 8 bits for freshness value counter inside the 64-byte CAN-FD payload.',
    },
    sources: [
      {
        id: 'src-kb-can-1',
        docId: 'doc-can-fd',
        filename: 'CAN_FD_Vehicle_Bus_Protocol_Rev4.pdf',
        section: 'Section 2.2 — Bitrate & Sample Point Configuration',
        page: 19,
        relevance: 97,
        excerpt:
          'Powertrain CAN-FD backbone operates at 500 kbps nominal arbitration phase (sample point 80%) and 2 Mbps data phase (sample point 75%) with 120 Ω split termination.',
      },
      {
        id: 'src-kb-can-2',
        docId: 'doc-can-fd',
        filename: 'CAN_FD_Vehicle_Bus_Protocol_Rev4.pdf',
        section: 'Section 1.4 — Bus Topology & Stub Length Limits',
        page: 11,
        relevance: 86,
        excerpt:
          'At 2 Mbps data phase signaling, drop stubs longer than 0.3 m introduce ringing that may exceed receiver hysteresis margins.',
      },
    ],
  },
];

export function generateMockResponse(query, documents, scopedDocIds = []) {
  const normalized = query.toLowerCase();
  const activeDocs =
    scopedDocIds.length > 0
      ? documents.filter((doc) => scopedDocIds.includes(doc.id))
      : documents;

  const activeIds = new Set(activeDocs.map((d) => d.id));

  // Find best keyword match among knowledge base entries
  let bestEntry = null;
  let bestScore = 0;

  for (const entry of KNOWLEDGE_BASE) {
    const score = entry.keywords.reduce(
      (acc, keyword) => acc + (normalized.includes(keyword) ? 1 : 0),
      0
    );
    if (score > bestScore) {
      bestScore = score;
      bestEntry = entry;
    }
  }

  // Filter matched entry sources to currently active documents if scoped
  if (bestEntry && bestScore > 0) {
    const matchingSources = bestEntry.sources.filter((src) =>
      activeIds.has(src.docId)
    );

    if (matchingSources.length > 0 || scopedDocIds.length === 0) {
      return {
        content: bestEntry.response,
        sources:
          matchingSources.length > 0 ? matchingSources : bestEntry.sources,
      };
    }

    // User scoped to a different doc than the matched topic
    const fallbackDoc = activeDocs[0];
    return {
      content: {
        summary: `No direct match for that specification was found within your selected document scope (**${activeDocs
          .map((d) => d.filename)
          .join(', ')}**).`,
        bullets: [
          'Clear the document filter in the sidebar or top bar to search across all indexed engineering PDFs.',
          fallbackDoc
            ? `In **${fallbackDoc.filename}**, the closest section covers **${fallbackDoc.sections?.[0]?.title || 'General Overview'}**.`
            : 'Upload a relevant automotive specification PDF to retrieve targeted answers.',
        ],
        note: 'Phase 1 uses simulated keyword matching — real vector retrieval and semantic chunking will be wired in Phase 2.',
      },
      sources: fallbackDoc
        ? [
            {
              id: `src-scope-${Date.now()}`,
              docId: fallbackDoc.id,
              filename: fallbackDoc.filename,
              section: fallbackDoc.sections?.[0]?.title || 'Overview',
              page: fallbackDoc.sections?.[0]?.page || 1,
              relevance: 62,
              excerpt: fallbackDoc.sampleExcerpt,
            },
          ]
        : [],
    };
  }

  // Generic mock response referencing active/uploaded documents
  const refDocs = activeDocs.slice(0, 2);
  const sources = refDocs.map((doc, idx) => ({
    id: `src-gen-${doc.id}-${Date.now()}-${idx}`,
    docId: doc.id,
    filename: doc.filename,
    section: doc.sections?.[0]?.title || 'Section 1 — Technical Summary',
    page: doc.sections?.[0]?.page || 1,
    relevance: 82 - idx * 7,
    excerpt: doc.sampleExcerpt,
  }));

  return {
    content: {
      summary: `I searched **${activeDocs.length}** indexed document${
        activeDocs.length === 1 ? '' : 's'
      } for **"${query.trim()}"**. Here is a synthesized summary based on the closest matching passages:`,
      bullets: [
        refDocs[0]
          ? `**${refDocs[0].title}** (${refDocs[0].standard}) provides baseline operating envelopes, revision controls (${refDocs[0].revision}), and compliance verification steps.`
          : 'No PDF documents are currently indexed in the workspace.',
        refDocs[1]
          ? `Cross-reference **${refDocs[1].title}** for related assembly limits, interface timing, or fault diagnostic codes.`
          : 'Try asking specifically about **800V battery thermal limits**, **DCT750 torque specs**, **ISO 26262 ASIL-D metrics**, or **CAN-FD bitrates**.',
        'Click any source citation card below to inspect the referenced PDF section and highlighted excerpt.',
      ],
      note: 'Phase 1 mock response — no backend or LLM API is connected yet.',
    },
    sources,
  };
}
