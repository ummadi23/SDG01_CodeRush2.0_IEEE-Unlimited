// Seed data for GramSeva demo
// All timestamps are real millisecond epoch values for SLA simulation

const now = Date.now()
const h = (n) => now - n * 3600000
const d = (n) => now - n * 86400000

export const ZONES = [
  { id: 'zone1', name: 'Zone 1 — Madhapur', nameTE: 'జోన్ 1 — మాధాపూర్', nameHI: 'क्षेत्र 1 — माधापुर', dept: 'dept-roads', lat: 17.44, lng: 78.38 },
  { id: 'zone2', name: 'Zone 2 — Banjara Hills', nameTE: 'జోన్ 2 — బంజారా హిల్స్', nameHI: 'क्षेत्र 2 — बंजारा हिल्स', dept: 'dept-water', lat: 17.42, lng: 78.44 },
  { id: 'zone3', name: 'Zone 3 — Kukatpally', nameTE: 'జోన్ 3 — కూకట్‌పల్లి', nameHI: 'क्षेत्र 3 — कुकटपल्ली', dept: 'dept-sewage', lat: 17.49, lng: 78.39 },
  { id: 'zone4', name: 'Zone 4 — Secunderabad', nameTE: 'జోన్ 4 — సికింద్రాబాద్', nameHI: 'क्षेत्र 4 — सिकंदराबाद', dept: 'dept-sewage', lat: 17.44, lng: 78.50 },
]

export const DEPARTMENTS = [
  { id: 'dept-roads', name: 'Roads & Infrastructure', nameTE: 'రోడ్లు & మౌలిక సదుపాయాలు', nameHI: 'सड़कें और बुनियादी ढांचा', slaRules: { critical: 24, high: 72, medium: 168, low: 336 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — Roads' },
  { id: 'dept-water', name: 'Water Supply', nameTE: 'నీటి సరఫరా', nameHI: 'पानी की आपूर्ति', slaRules: { critical: 24, high: 48, medium: 120, low: 240 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — Water' },
  { id: 'dept-sewage', name: 'Sewage & Drainage', nameTE: 'మురుగు & నీరుపారుదల', nameHI: 'सीवेज और नाली', slaRules: { critical: 24, high: 48, medium: 120, low: 240 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — Sewage' },
  { id: 'dept-electricity', name: 'Electricity', nameTE: 'విద్యుత్', nameHI: 'बिजली', slaRules: { critical: 12, high: 24, medium: 72, low: 168 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — Electricity' },
  { id: 'dept-health', name: 'Health & Sanitation', nameTE: 'ఆరోగ్యం & పరిశుభ్రత', nameHI: 'स्वास्थ्य और स्वच्छता', slaRules: { critical: 12, high: 24, medium: 72, low: 168 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — Health' },
  { id: 'dept-safety', name: 'Safety', nameTE: 'భద్రత', nameHI: 'सुरक्षा', slaRules: { critical: 6, high: 24, medium: 72, low: 168 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — Safety' },
  { id: 'dept-other', name: 'General', nameTE: 'సాధారణ', nameHI: 'सामान्य', slaRules: { critical: 24, high: 72, medium: 168, low: 336 }, escalateCritical: 'Commissioner', escalateHigh: 'Dept Head — General' },
  { id: 'dept-human-review', name: 'Human Review Queue', nameTE: 'మానవ సమీక్ష క్యూ', nameHI: 'मानव समीक्षा कतार', slaRules: { critical: 24, high: 72, medium: 168, low: 336 }, escalateCritical: 'Commissioner', escalateHigh: 'Supervisor' },
]

export const USERS = [
  { id: 'u1', name: 'Rajesh Kumar', role: 'resident', phone: '98765****0', zone: 'zone1', lang: 'te' },
  { id: 'u2', name: 'Priya Sharma', role: 'resident', phone: '87654****1', zone: 'zone2', lang: 'en' },
  { id: 'u3', name: 'Mohammed Imran', role: 'resident', phone: '76543****2', zone: 'zone4', lang: 'hi' },
  { id: 'u4', name: 'Lakshmi Devi', role: 'resident', phone: '65432****3', zone: 'zone3', lang: 'te' },
  { id: 'u5', name: 'Ravi Teja', role: 'resident', phone: '54321****4', zone: 'zone4', lang: 'te' },
  { id: 'op1', name: 'Suresh Operator', role: 'operator', phone: '11111****1', zone: 'zone1', lang: 'en' },
  { id: 'op2', name: 'Anita Singh', role: 'operator', phone: '22222****2', zone: 'zone4', lang: 'hi' },
  { id: 'mgr1', name: 'Dr. Venkat Rao', role: 'manager', phone: '33333****3', zone: 'all', lang: 'en' },
  { id: 'adm1', name: 'System Admin', role: 'admin', phone: '44444****4', zone: 'all', lang: 'en' },
]

export const SLA_RULES = {
  critical: { responseHours: 24, resolutionHours: 24, escalateTo: 'Commissioner' },
  high:     { responseHours: 72, resolutionHours: 72, escalateTo: 'Dept Head' },
  medium:   { responseHours: 168, resolutionHours: 168, escalateTo: 'Dept Head' },
  low:      { responseHours: 336, resolutionHours: 336, escalateTo: 'Supervisor' },
}

export const SEED_COMPLAINTS = [
  // --- ZONE 4 SEWAGE CLUSTER (12 complaints, hotspot demo) ---
  {
    id: 'c001', ticket_no: 'GS-1001', category: 'sewage', sub_category: 'overflow',
    description: 'మురుగు కాలువలు నిండిపోయి దుర్గంధం వస్తోంది. పిల్లలు ఆడలేకపోతున్నారు.',
    language: 'te', zone: 'zone4', ward: 'Ward-41', lat: 17.441, lng: 78.501,
    landmark: 'Near Secunderabad Station', image_urls: [],
    status: 'open', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(25)', sla_deadline: 'h(25-24)',
    confidence: 0.97, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(25)' },
      { actor: 'op2', action: 'Assigned', reason: 'Auto-routed to Sewage dept', timestamp: 'h(24.5)' },
      { actor: 'System', action: 'SLA_BREACHED', reason: 'Critical SLA exceeded 24h', timestamp: 'h(1)' },
      { actor: 'System', action: 'ESCALATED', reason: 'Auto-escalation: Critical breach → Commissioner', timestamp: 'h(1)' },
    ]
  },
  {
    id: 'c002', ticket_no: 'GS-1002', category: 'sewage', sub_category: 'blockage',
    description: 'నాలా పూర్తిగా మూసుకుపోయింది. వర్షం వస్తే రోడ్డుపై నీళ్ళు నిలుస్తాయి.',
    language: 'te', zone: 'zone4', ward: 'Ward-41', lat: 17.442, lng: 78.502,
    landmark: 'Gandhi Road Junction', image_urls: [],
    status: 'in_progress', priority: 'high', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(48)', sla_deadline: 'h(48-72)',
    confidence: 0.93, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(48)' },
      { actor: 'op2', action: 'Assigned', reason: 'Routed to Sewage', timestamp: 'h(47)' },
      { actor: 'op2', action: 'StatusUpdate', reason: 'Team dispatched', timestamp: 'h(10)' },
    ]
  },
  {
    id: 'c003', ticket_no: 'GS-1003', category: 'sewage', sub_category: 'smell',
    description: 'सीवेज लाइन टूट गई है, बहुत बदबू आ रही है। बच्चे बीमार पड़ रहे हैं।',
    language: 'hi', zone: 'zone4', ward: 'Ward-42', lat: 17.443, lng: 78.503,
    landmark: 'Near Parade Ground', image_urls: [],
    status: 'open', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(5)', sla_deadline: 'h(5-24)',
    confidence: 0.95, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(5)' }]
  },
  {
    id: 'c004', ticket_no: 'GS-1004', category: 'sewage', sub_category: 'overflow',
    description: 'Sewage overflowing onto main road near market. Health hazard for residents.',
    language: 'en', zone: 'zone4', ward: 'Ward-42', lat: 17.444, lng: 78.504,
    landmark: 'Secunderabad Market', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(10)', sla_deadline: 'h(10-72)',
    confidence: 0.91, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(10)' }]
  },
  {
    id: 'c005', ticket_no: 'GS-1005', category: 'sewage', sub_category: 'blockage',
    description: 'మురుగు నీళ్ళు ఇళ్ళలోకి వస్తున్నాయి. అత్యవసర పరిస్థితి.',
    language: 'te', zone: 'zone4', ward: 'Ward-43', lat: 17.445, lng: 78.505,
    landmark: 'Behind Bus Stand', image_urls: [],
    status: 'open', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(2)', sla_deadline: 'h(2-24)',
    confidence: 0.96, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(2)' }]
  },
  {
    id: 'c006', ticket_no: 'GS-1006', category: 'sewage', sub_category: 'overflow',
    description: 'नाली बंद है, पानी भर रहा है, बुजुर्गों को चलने में दिक्कत हो रही है।',
    language: 'hi', zone: 'zone4', ward: 'Ward-43', lat: 17.446, lng: 78.506,
    landmark: 'Clock Tower Area', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(8)', sla_deadline: 'h(8-72)',
    confidence: 0.89, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(8)' }]
  },
  {
    id: 'c007', ticket_no: 'GS-1007', category: 'sewage', sub_category: 'smell',
    description: 'Drain near school is blocked. Children complaining of smell. Urgent action needed.',
    language: 'en', zone: 'zone4', ward: 'Ward-44', lat: 17.447, lng: 78.507,
    landmark: 'Near Government School', image_urls: [],
    status: 'assigned', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(15)', sla_deadline: 'h(15-24)',
    confidence: 0.94, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(15)' },
      { actor: 'op2', action: 'Assigned', reason: 'Routed to Sewage dept', timestamp: 'h(14)' },
    ]
  },
  {
    id: 'c008', ticket_no: 'GS-1008', category: 'sewage', sub_category: 'pipe_burst',
    description: 'మురుగు పైపు పగిలింది. వీధి అంతా కలుషితం అయింది.',
    language: 'te', zone: 'zone4', ward: 'Ward-44', lat: 17.448, lng: 78.508,
    landmark: 'Near Temple Street', image_urls: [],
    status: 'in_progress', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(20)', sla_deadline: 'h(20-24)',
    confidence: 0.98, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(20)' },
      { actor: 'op2', action: 'Assigned', reason: 'Auto-routed', timestamp: 'h(19.5)' },
      { actor: 'op2', action: 'StatusUpdate', reason: 'Repair team on site', timestamp: 'h(5)' },
    ]
  },
  {
    id: 'c009', ticket_no: 'GS-1009', category: 'sewage', sub_category: 'overflow',
    description: 'Sewage water entering main road during rain. Road unusable for 2 days.',
    language: 'en', zone: 'zone4', ward: 'Ward-45', lat: 17.449, lng: 78.509,
    landmark: 'Market Road', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(30)', sla_deadline: 'h(30-72)',
    confidence: 0.87, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(30)' }]
  },
  {
    id: 'c010', ticket_no: 'GS-1010', category: 'sewage', sub_category: 'smell',
    description: 'गंदा पानी सड़क पर आ रहा है। मच्छर बढ़ रहे हैं, बुखार फैल रहा है।',
    language: 'hi', zone: 'zone4', ward: 'Ward-45', lat: 17.450, lng: 78.510,
    landmark: 'Hospital Road', image_urls: [],
    status: 'open', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(6)', sla_deadline: 'h(6-24)',
    confidence: 0.92, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(6)' }]
  },
  {
    id: 'c011', ticket_no: 'GS-1011', category: 'sewage', sub_category: 'blockage',
    description: 'మురుగు కాలువ 3 రోజులుగా నిండి ఉంది. పరిష్కరించలేదు.',
    language: 'te', zone: 'zone4', ward: 'Ward-46', lat: 17.451, lng: 78.511,
    landmark: 'Railway Colony', image_urls: [],
    status: 'open', priority: 'medium', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(72)', sla_deadline: 'h(72-120)',
    confidence: 0.85, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(72)' }]
  },
  {
    id: 'c012', ticket_no: 'GS-1012', category: 'sewage', sub_category: 'overflow',
    description: 'Sewage manhole open and overflowing near children playground.',
    language: 'en', zone: 'zone4', ward: 'Ward-46', lat: 17.452, lng: 78.512,
    landmark: 'Children Park', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-sewage', assigned_to: null,
    created_at: 'h(18)', sla_deadline: 'h(18-72)',
    confidence: 0.90, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(18)' }]
  },
  // --- NEAR-BREACH TICKET (18/24h SLA demo) ---
  {
    id: 'c013', ticket_no: 'GS-1013', category: 'roads', sub_category: 'pothole',
    description: 'రోడ్డు మీద పెద్ద గుంత ఉంది, రాత్రి ప్రమాదం. వాహనాలు దెబ్బతింటున్నాయి.',
    language: 'te', zone: 'zone1', ward: 'Ward-11', lat: 17.441, lng: 78.381,
    landmark: 'Madhapur Junction', image_urls: [],
    status: 'assigned', priority: 'high', assigned_dept: 'dept-roads', assigned_to: 'op1',
    created_at: 'h(18)', sla_deadline: 'h(18-72)',
    confidence: 0.94, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(18)' },
      { actor: 'op1', action: 'Assigned', reason: 'Routed to Roads dept', timestamp: 'h(17)' },
    ],
    _slaDemo: 'near_breach'
  },
  // --- DUPLICATE PAIR (same pothole, reported twice) ---
  {
    id: 'c014', ticket_no: 'GS-1014', category: 'roads', sub_category: 'pothole',
    description: 'Huge pothole near Madhapur IT Park. Vehicles getting damaged. Very dangerous at night.',
    language: 'en', zone: 'zone1', ward: 'Ward-11', lat: 17.4412, lng: 78.3812,
    landmark: 'Madhapur IT Park', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-roads', assigned_to: 'op1',
    created_at: 'h(17)', sla_deadline: 'h(17-72)',
    confidence: 0.92, duplicate_of: 'c013', similarity_score: 0.87,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(17)' },
      { actor: 'System', action: 'DuplicateDetected', reason: 'Geo+text similarity 87% with GS-1013', timestamp: 'h(17)' },
    ],
    _isDuplicate: true
  },
  // --- ALREADY BREACHED + ESCALATED ---
  {
    id: 'c015', ticket_no: 'GS-1015', category: 'sewage', sub_category: 'overflow',
    description: 'Critical sewage overflow near hospital. Breached 24h SLA. Escalated to Commissioner.',
    language: 'en', zone: 'zone4', ward: 'Ward-47', lat: 17.453, lng: 78.513,
    landmark: 'Near District Hospital', image_urls: [],
    status: 'in_progress', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(30)', sla_deadline: 'h(30-24)',
    confidence: 0.99, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(30)' },
      { actor: 'op2', action: 'Assigned', reason: 'Critical priority auto-assigned', timestamp: 'h(29)' },
      { actor: 'System', action: 'SLA_BREACHED', reason: 'Critical SLA 24h exceeded', timestamp: 'h(6)' },
      { actor: 'System', action: 'ESCALATED', reason: 'Auto-escalation: Critical → Commissioner Shri. Ramesh Babu', timestamp: 'h(6)' },
      { actor: 'Commissioner', action: 'Acknowledged', reason: 'Escalation received, emergency team dispatched', timestamp: 'h(5)' },
    ],
    _escalated: true, _slaDemo: 'breached'
  },
  // --- ZONE 1 ROADS (various statuses) ---
  {
    id: 'c016', ticket_no: 'GS-1016', category: 'roads', sub_category: 'pothole',
    description: 'सड़क पर बड़ा गड्ढा है। रात में बहुत खतरनाक है। दुर्घटना हो सकती है।',
    language: 'hi', zone: 'zone1', ward: 'Ward-12', lat: 17.442, lng: 78.382,
    landmark: 'Hi-Tech City Road', image_urls: [],
    status: 'open', priority: 'medium', assigned_dept: 'dept-roads', assigned_to: null,
    created_at: 'h(24)', sla_deadline: 'h(24-168)',
    confidence: 0.88, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(24)' }]
  },
  {
    id: 'c017', ticket_no: 'GS-1017', category: 'roads', sub_category: 'road_damage',
    description: 'Road completely broken after monsoon. No repair work done for 2 months.',
    language: 'en', zone: 'zone1', ward: 'Ward-12', lat: 17.443, lng: 78.383,
    landmark: 'Cyber Towers Area', image_urls: [],
    status: 'resolved', priority: 'medium', assigned_dept: 'dept-roads', assigned_to: 'op1',
    created_at: 'h(120)', sla_deadline: 'h(120-168)',
    resolved_at: 'h(12)', confidence: 0.86, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(120)' },
      { actor: 'op1', action: 'Assigned', reason: 'Auto-routed', timestamp: 'h(119)' },
      { actor: 'op1', action: 'Resolved', reason: 'Road patching completed', timestamp: 'h(12)' },
    ]
  },
  {
    id: 'c018', ticket_no: 'GS-1018', category: 'roads', sub_category: 'pothole',
    description: 'రోడ్డు మీద గుంతలు పడ్డాయి. వర్షాకాలంలో ప్రమాదకరంగా ఉంది.',
    language: 'te', zone: 'zone1', ward: 'Ward-13', lat: 17.444, lng: 78.384,
    landmark: 'Phase 2 IT Park', image_urls: [],
    status: 'in_progress', priority: 'medium', assigned_dept: 'dept-roads', assigned_to: 'op1',
    created_at: 'h(48)', sla_deadline: 'h(48-168)',
    confidence: 0.91, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(48)' },
      { actor: 'op1', action: 'Assigned', reason: 'Routed to Roads', timestamp: 'h(47)' },
      { actor: 'op1', action: 'StatusUpdate', reason: 'Contractor engaged', timestamp: 'h(24)' },
    ]
  },
  // --- WATER SUPPLY ZONE 2 (Zone 2 is clean/healthy contrast) ---
  {
    id: 'c019', ticket_no: 'GS-1019', category: 'water', sub_category: 'no_supply',
    description: 'No water supply for 3 days. Residents using tankers. Urgent resolution needed.',
    language: 'en', zone: 'zone2', ward: 'Ward-21', lat: 17.421, lng: 78.441,
    landmark: 'Road No. 12, Banjara Hills', image_urls: [],
    status: 'resolved', priority: 'high', assigned_dept: 'dept-water', assigned_to: 'op1',
    created_at: 'h(96)', sla_deadline: 'h(96-48)',
    resolved_at: 'h(30)', confidence: 0.93, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(96)' },
      { actor: 'op1', action: 'Assigned', reason: 'Routed to Water dept', timestamp: 'h(95)' },
      { actor: 'op1', action: 'Resolved', reason: 'Supply restored, pipe repaired', timestamp: 'h(30)' },
    ]
  },
  {
    id: 'c020', ticket_no: 'GS-1020', category: 'water', sub_category: 'low_pressure',
    description: 'నీటి ఒత్తిడి చాలా తక్కువగా ఉంది. పైపు నుండి నీళ్ళు రావడం లేదు.',
    language: 'te', zone: 'zone2', ward: 'Ward-21', lat: 17.422, lng: 78.442,
    landmark: 'Jubilee Hills Check Post', image_urls: [],
    status: 'resolved', priority: 'medium', assigned_dept: 'dept-water', assigned_to: 'op1',
    created_at: 'h(72)', sla_deadline: 'h(72-120)',
    resolved_at: 'h(20)', confidence: 0.89, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(72)' },
      { actor: 'op1', action: 'Resolved', reason: 'Pressure valve adjusted', timestamp: 'h(20)' },
    ]
  },
  // --- STREETLIGHTS ---
  {
    id: 'c021', ticket_no: 'GS-1021', category: 'streetlight', sub_category: 'not_working',
    description: 'వీధి దీపం వెలగడం లేదు. రాత్రి చీకటిగా ఉంది, మహిళలకు భయంగా ఉంది.',
    language: 'te', zone: 'zone3', ward: 'Ward-31', lat: 17.491, lng: 78.391,
    landmark: 'Kukatpally Housing Board', image_urls: [],
    status: 'open', priority: 'low', assigned_dept: 'dept-electricity', assigned_to: null,
    created_at: 'h(36)', sla_deadline: 'h(36-336)',
    confidence: 0.95, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(36)' }]
  },
  {
    id: 'c022', ticket_no: 'GS-1022', category: 'streetlight', sub_category: 'not_working',
    description: 'Street light not working for past 2 weeks near bus stop. Safety concern at night.',
    language: 'en', zone: 'zone3', ward: 'Ward-31', lat: 17.492, lng: 78.392,
    landmark: 'KPHB Bus Stop', image_urls: [],
    status: 'assigned', priority: 'low', assigned_dept: 'dept-electricity', assigned_to: 'op1',
    created_at: 'h(60)', sla_deadline: 'h(60-336)',
    confidence: 0.92, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(60)' },
      { actor: 'op1', action: 'Assigned', reason: 'Routed to Electricity', timestamp: 'h(59)' },
    ]
  },
  // --- GARBAGE ---
  {
    id: 'c023', ticket_no: 'GS-1023', category: 'garbage', sub_category: 'not_collected',
    description: 'कूड़ा 5 दिनों से नहीं उठाया गया। बदबू और मक्खियां फैल रही हैं।',
    language: 'hi', zone: 'zone3', ward: 'Ward-32', lat: 17.493, lng: 78.393,
    landmark: 'Phase 3 Colony', image_urls: [],
    status: 'open', priority: 'medium', assigned_dept: 'dept-health', assigned_to: null,
    created_at: 'h(72)', sla_deadline: 'h(72-168)',
    confidence: 0.88, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(72)' }]
  },
  {
    id: 'c024', ticket_no: 'GS-1024', category: 'garbage', sub_category: 'dumping',
    description: 'చెత్త డంపింగ్ నివాసాల పక్కన జరుగుతోంది. ఆరోగ్య సమస్యలు వస్తున్నాయి.',
    language: 'te', zone: 'zone3', ward: 'Ward-32', lat: 17.494, lng: 78.394,
    landmark: 'Near Water Tank', image_urls: [],
    status: 'in_progress', priority: 'medium', assigned_dept: 'dept-health', assigned_to: 'op2',
    created_at: 'h(96)', sla_deadline: 'h(96-168)',
    confidence: 0.84, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(96)' },
      { actor: 'op2', action: 'Assigned', reason: 'Routed to Health', timestamp: 'h(95)' },
      { actor: 'op2', action: 'StatusUpdate', reason: 'Sweeping team assigned', timestamp: 'h(48)' },
    ]
  },
  // --- HEALTH / SAFETY ---
  {
    id: 'c025', ticket_no: 'GS-1025', category: 'health', sub_category: 'sanitation',
    description: 'Open defecation near water source. Risk of waterborne disease. Urgent action.',
    language: 'en', zone: 'zone4', ward: 'Ward-48', lat: 17.454, lng: 78.514,
    landmark: 'Near Bore Well', image_urls: [],
    status: 'open', priority: 'critical', assigned_dept: 'dept-health', assigned_to: null,
    created_at: 'h(4)', sla_deadline: 'h(4-12)',
    confidence: 0.97, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(4)' }]
  },
  {
    id: 'c026', ticket_no: 'GS-1026', category: 'safety', sub_category: 'electric_hazard',
    description: 'Loose electric wire hanging over road. Touching trees. Extreme danger.',
    language: 'en', zone: 'zone1', ward: 'Ward-14', lat: 17.445, lng: 78.385,
    landmark: 'Near School Gate', image_urls: [],
    status: 'in_progress', priority: 'critical', assigned_dept: 'dept-safety', assigned_to: 'op1',
    created_at: 'h(6)', sla_deadline: 'h(6-6)',
    confidence: 0.99, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(6)' },
      { actor: 'op1', action: 'Assigned', reason: 'Critical safety — immediate dispatch', timestamp: 'h(5.9)' },
      { actor: 'op1', action: 'StatusUpdate', reason: 'Electrician team reached site', timestamp: 'h(3)' },
    ]
  },
  // --- MORE VARIETY (zones 1,2,3) ---
  {
    id: 'c027', ticket_no: 'GS-1027', category: 'water', sub_category: 'contamination',
    description: 'पानी में मिट्टी आ रही है। पीने के लिए उपयुक्त नहीं है।',
    language: 'hi', zone: 'zone1', ward: 'Ward-14', lat: 17.446, lng: 78.386,
    landmark: 'Ameerpet Colony', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-water', assigned_to: null,
    created_at: 'h(12)', sla_deadline: 'h(12-48)',
    confidence: 0.91, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(12)' }]
  },
  {
    id: 'c028', ticket_no: 'GS-1028', category: 'roads', sub_category: 'footpath',
    description: 'ఫుట్‌పాత్ పాడైపోయింది. వృద్ధులు నడవలేకపోతున్నారు. పడిపోయే ప్రమాదం ఉంది.',
    language: 'te', zone: 'zone2', ward: 'Ward-22', lat: 17.423, lng: 78.443,
    landmark: 'Somajiguda Circle', image_urls: [],
    status: 'open', priority: 'medium', assigned_dept: 'dept-roads', assigned_to: null,
    created_at: 'h(36)', sla_deadline: 'h(36-168)',
    confidence: 0.82, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(36)' }]
  },
  {
    id: 'c029', ticket_no: 'GS-1029', category: 'streetlight', sub_category: 'flickering',
    description: 'Street light flickering all night. Disturbing sleep. Please fix.',
    language: 'en', zone: 'zone2', ward: 'Ward-22', lat: 17.424, lng: 78.444,
    landmark: 'Road No. 3', image_urls: [],
    status: 'resolved', priority: 'low', assigned_dept: 'dept-electricity', assigned_to: 'op1',
    created_at: 'h(168)', sla_deadline: 'h(168-336)',
    resolved_at: 'h(72)', confidence: 0.90, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(168)' },
      { actor: 'op1', action: 'Resolved', reason: 'Replaced faulty ballast', timestamp: 'h(72)' },
    ]
  },
  {
    id: 'c030', ticket_no: 'GS-1030', category: 'garbage', sub_category: 'dumping',
    description: 'Illegal garbage dumping near residential park. Stray animals attracted.',
    language: 'en', zone: 'zone1', ward: 'Ward-15', lat: 17.447, lng: 78.387,
    landmark: 'Jubilee Park', image_urls: [],
    status: 'open', priority: 'low', assigned_dept: 'dept-health', assigned_to: null,
    created_at: 'h(48)', sla_deadline: 'h(48-336)',
    confidence: 0.79, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(48)' }]
  },
  {
    id: 'c031', ticket_no: 'GS-1031', category: 'water', sub_category: 'leakage',
    description: 'పైపు లీకేజ్. రోజూ వందల లీటర్ల నీళ్ళు వృధా అవుతున్నాయి.',
    language: 'te', zone: 'zone3', ward: 'Ward-33', lat: 17.495, lng: 78.395,
    landmark: 'JNTU Road', image_urls: [],
    status: 'assigned', priority: 'medium', assigned_dept: 'dept-water', assigned_to: 'op1',
    created_at: 'h(24)', sla_deadline: 'h(24-120)',
    confidence: 0.93, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(24)' },
      { actor: 'op1', action: 'Assigned', reason: 'Routed to Water dept', timestamp: 'h(23)' },
    ]
  },
  {
    id: 'c032', ticket_no: 'GS-1032', category: 'health', sub_category: 'mosquito',
    description: 'बरसात के पानी में मच्छर पनप रहे हैं। डेंगू का खतरा है।',
    language: 'hi', zone: 'zone4', ward: 'Ward-49', lat: 17.455, lng: 78.515,
    landmark: 'Near Waterlogged Area', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-health', assigned_to: null,
    created_at: 'h(20)', sla_deadline: 'h(20-24)',
    confidence: 0.87, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(20)' }]
  },
  {
    id: 'c033', ticket_no: 'GS-1033', category: 'roads', sub_category: 'pothole',
    description: 'Road dug up for pipe laying 3 months ago. Never restored properly. Dangerous.',
    language: 'en', zone: 'zone3', ward: 'Ward-33', lat: 17.496, lng: 78.396,
    landmark: 'KPHB Phase 5', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-roads', assigned_to: null,
    created_at: 'h(36)', sla_deadline: 'h(36-72)',
    confidence: 0.88, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(36)' }]
  },
  {
    id: 'c034', ticket_no: 'GS-1034', category: 'water', sub_category: 'no_supply',
    description: 'నీళ్ళు 2 రోజులు రాలేదు. బోరు వేస్తే నీళ్ళు కూడా వస్తేలేదు.',
    language: 'te', zone: 'zone4', ward: 'Ward-50', lat: 17.456, lng: 78.516,
    landmark: 'Trimulgherry Colony', image_urls: [],
    status: 'in_progress', priority: 'high', assigned_dept: 'dept-water', assigned_to: 'op2',
    created_at: 'h(28)', sla_deadline: 'h(28-48)',
    confidence: 0.94, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(28)' },
      { actor: 'op2', action: 'Assigned', reason: 'Routed to Water dept', timestamp: 'h(27)' },
      { actor: 'op2', action: 'StatusUpdate', reason: 'Tanker arranged as interim', timestamp: 'h(10)' },
    ]
  },
  // --- LOW CONFIDENCE → HUMAN REVIEW ---
  {
    id: 'c035', ticket_no: 'GS-1035', category: 'other', sub_category: 'unclassified',
    description: 'There is some problem near my house. Please help.',
    language: 'en', zone: 'zone2', ward: 'Ward-23', lat: 17.425, lng: 78.445,
    landmark: '', image_urls: [],
    status: 'open', priority: 'low', assigned_dept: 'dept-human-review', assigned_to: null,
    created_at: 'h(12)', sla_deadline: 'h(12-336)',
    confidence: 0.42, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(12)' },
      { actor: 'System', action: 'RouteToHumanReview', reason: 'Low AI confidence (0.42) — requires human triage', timestamp: 'h(12)' },
    ],
    _humanReview: true
  },
  // More open complaints filling zones
  {
    id: 'c036', ticket_no: 'GS-1036', category: 'roads', sub_category: 'pothole',
    description: 'गड्ढे की वजह से बाइक का एक्सीडेंट हुआ। तुरंत ठीक करें।',
    language: 'hi', zone: 'zone3', ward: 'Ward-34', lat: 17.497, lng: 78.397,
    landmark: 'Moosapet Cross Roads', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-roads', assigned_to: null,
    created_at: 'h(8)', sla_deadline: 'h(8-72)',
    confidence: 0.91, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(8)' }]
  },
  {
    id: 'c037', ticket_no: 'GS-1037', category: 'streetlight', sub_category: 'not_working',
    description: 'Street light pole fallen. Road blocked partially. Urgent removal needed.',
    language: 'en', zone: 'zone1', ward: 'Ward-15', lat: 17.448, lng: 78.388,
    landmark: 'Film Nagar Area', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-electricity', assigned_to: null,
    created_at: 'h(6)', sla_deadline: 'h(6-24)',
    confidence: 0.95, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(6)' }]
  },
  {
    id: 'c038', ticket_no: 'GS-1038', category: 'water', sub_category: 'leakage',
    description: 'Water pipe burst at main junction. Road waterlogged and traffic jammed.',
    language: 'en', zone: 'zone2', ward: 'Ward-23', lat: 17.426, lng: 78.446,
    landmark: 'Punjagutta Signal', image_urls: [],
    status: 'resolved', priority: 'critical', assigned_dept: 'dept-water', assigned_to: 'op1',
    created_at: 'h(48)', sla_deadline: 'h(48-24)',
    resolved_at: 'h(20)', confidence: 0.98, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(48)' },
      { actor: 'op1', action: 'Assigned', reason: 'Critical — immediate dispatch', timestamp: 'h(47.9)' },
      { actor: 'op1', action: 'Resolved', reason: 'Pipe repaired, road cleared', timestamp: 'h(20)' },
    ]
  },
  {
    id: 'c039', ticket_no: 'GS-1039', category: 'health', sub_category: 'stray_animals',
    description: 'ఆవురు కుక్కలు పిల్లలను కరుస్తున్నాయి. ప్రమాదకరమైన పరిస్థితి.',
    language: 'te', zone: 'zone3', ward: 'Ward-34', lat: 17.498, lng: 78.398,
    landmark: 'Near Playground', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-health', assigned_to: null,
    created_at: 'h(14)', sla_deadline: 'h(14-24)',
    confidence: 0.83, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(14)' }]
  },
  {
    id: 'c040', ticket_no: 'GS-1040', category: 'roads', sub_category: 'divider',
    description: 'Road divider broken. Vehicles going wrong way. Multiple near-miss accidents reported.',
    language: 'en', zone: 'zone1', ward: 'Ward-16', lat: 17.449, lng: 78.389,
    landmark: 'Outer Ring Road Exit', image_urls: [],
    status: 'open', priority: 'medium', assigned_dept: 'dept-roads', assigned_to: null,
    created_at: 'h(60)', sla_deadline: 'h(60-168)',
    confidence: 0.79, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(60)' }]
  },
  {
    id: 'c041', ticket_no: 'GS-1041', category: 'garbage', sub_category: 'not_collected',
    description: 'पार्क में कूड़ा भरा हुआ है। बच्चे खेल नहीं सकते।',
    language: 'hi', zone: 'zone2', ward: 'Ward-24', lat: 17.427, lng: 78.447,
    landmark: 'Necklace Road Area', image_urls: [],
    status: 'resolved', priority: 'low', assigned_dept: 'dept-health', assigned_to: 'op1',
    created_at: 'h(96)', sla_deadline: 'h(96-336)',
    resolved_at: 'h(48)', confidence: 0.85, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(96)' },
      { actor: 'op1', action: 'Resolved', reason: 'Cleaned by sanitation team', timestamp: 'h(48)' },
    ]
  },
  {
    id: 'c042', ticket_no: 'GS-1042', category: 'sewage', sub_category: 'overflow',
    description: 'Manhole cover missing. Sewage smell and safety risk. Someone could fall in.',
    language: 'en', zone: 'zone3', ward: 'Ward-35', lat: 17.499, lng: 78.399,
    landmark: 'Near College Road', image_urls: [],
    status: 'in_progress', priority: 'critical', assigned_dept: 'dept-sewage', assigned_to: 'op2',
    created_at: 'h(10)', sla_deadline: 'h(10-24)',
    confidence: 0.96, duplicate_of: null,
    audit_trail: [
      { actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(10)' },
      { actor: 'op2', action: 'Assigned', reason: 'Critical — immediate response', timestamp: 'h(9.5)' },
      { actor: 'op2', action: 'StatusUpdate', reason: 'Team dispatched, temporary barricading done', timestamp: 'h(3)' },
    ]
  },
  {
    id: 'c043', ticket_no: 'GS-1043', category: 'water', sub_category: 'no_supply',
    description: 'నీళ్ళు వారంగా రావడం లేదు. పంచాయతీ పట్టించుకోవడం లేదు.',
    language: 'te', zone: 'zone3', ward: 'Ward-35', lat: 17.500, lng: 78.400,
    landmark: 'Near Primary School', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-water', assigned_to: null,
    created_at: 'h(48)', sla_deadline: 'h(48-48)',
    confidence: 0.88, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(48)' }],
    _slaDemo: 'near_breach'
  },
  {
    id: 'c044', ticket_no: 'GS-1044', category: 'safety', sub_category: 'construction',
    description: 'Unsafe construction debris on footpath. Blocking pedestrian movement.',
    language: 'en', zone: 'zone1', ward: 'Ward-16', lat: 17.450, lng: 78.390,
    landmark: 'Gachibowli Stadium Road', image_urls: [],
    status: 'open', priority: 'medium', assigned_dept: 'dept-safety', assigned_to: null,
    created_at: 'h(30)', sla_deadline: 'h(30-72)',
    confidence: 0.81, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(30)' }]
  },
  {
    id: 'c045', ticket_no: 'GS-1045', category: 'health', sub_category: 'water_quality',
    description: 'खुले में जमा पानी से मलेरिया का खतरा। नगरपालिका को तुरंत कार्रवाई करनी चाहिए।',
    language: 'hi', zone: 'zone4', ward: 'Ward-51', lat: 17.457, lng: 78.517,
    landmark: 'Near Bus Depot', image_urls: [],
    status: 'open', priority: 'high', assigned_dept: 'dept-health', assigned_to: null,
    created_at: 'h(16)', sla_deadline: 'h(16-24)',
    confidence: 0.90, duplicate_of: null,
    audit_trail: [{ actor: 'System', action: 'Created', reason: 'New complaint', timestamp: 'h(16)' }]
  },
]

// Process seed data — replace string timestamp expressions with real values
function processTimestamps(complaints) {
  return complaints.map(c => {
    const process = (val) => {
      if (typeof val === 'string' && val.startsWith('h(')) {
        try {
          const expr = val.slice(2, -1)
          const result = Function('"use strict"; const h=(n)=>Date.now()-n*3600000; return ' + expr)()
          return Math.floor(result)
        } catch { return Date.now() }
      }
      return val
    }
    return {
      ...c,
      created_at: process(c.created_at),
      sla_deadline: process(c.sla_deadline),
      resolved_at: c.resolved_at ? process(c.resolved_at) : null,
      audit_trail: c.audit_trail.map(a => ({ ...a, timestamp: process(a.timestamp) })),
    }
  })
}

export const COMPLAINTS = processTimestamps(SEED_COMPLAINTS)

export const ESCALATIONS = COMPLAINTS
  .filter(c => c.audit_trail.some(a => a.action === 'ESCALATED'))
  .map(c => {
    const escalation = c.audit_trail.find(a => a.action === 'ESCALATED')
    return {
      id: `esc-${c.id}`,
      complaint_id: c.id,
      ticket_no: c.ticket_no,
      level: c.priority,
      triggered_at: escalation.timestamp,
      reason: escalation.reason,
      notified_to: c.priority === 'critical' ? 'Commissioner' : 'Dept Head',
      dept: c.assigned_dept,
    }
  })

export const AUDIT_LOG = COMPLAINTS.flatMap(c =>
  c.audit_trail.map((a, i) => ({
    id: `al-${c.id}-${i}`,
    complaint_id: c.id,
    ticket_no: c.ticket_no,
    actor: a.actor,
    action: a.action,
    reason: a.reason,
    timestamp: a.timestamp,
  }))
).sort((a, b) => b.timestamp - a.timestamp)
