// Content for the Investment Partnership service pages.
// Figures are indicative market ranges, not promises — the page shows a disclaimer.

export type ServiceCategory =
  | 'PLOT_DEVELOPMENT'
  | 'JOINT_VENTURE'
  | 'FARMHOUSE'
  | 'COMMERCIAL'
  | 'WAREHOUSE'
  | 'HOSPITALITY'
  | 'OTHER';

export interface InvestmentCategory {
  id: ServiceCategory;
  slug: string;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  howItWorks: string[];
  idealFor: string;
  horizon: string;
  riskLevel: 'Low' | 'Moderate' | 'Moderate–High' | 'High';
  keyChecks: string[];
  projectType: string; // maps to Investment.projectPreferences.projectType
  accent: string;
}

export const INVESTMENT_CATEGORIES: InvestmentCategory[] = [
  {
    id: 'PLOT_DEVELOPMENT',
    slug: 'plot-development',
    name: 'Plot Development',
    emoji: '🗺️',
    tagline: 'Turn raw land into approved, saleable plots',
    description:
      'Fund the conversion of land into a planned layout: NA conversion, layout approval, internal roads, drainage, electricity and boundary work, then sale of individual plots.',
    howItWorks: [
      'We identify land with clear title and development potential',
      'Approvals: NA conversion, layout sanction and RERA registration where applicable',
      'Infrastructure is built in phases and plots are sold',
      'Proceeds are distributed as per the signed agreement'
    ],
    idealFor: 'Investors looking for medium-term land appreciation with on-ground development',
    horizon: '2–4 years',
    riskLevel: 'Moderate',
    keyChecks: ['7/12 extract and title chain', 'NA order and layout approval', 'RERA registration (if applicable)', 'Road access and zoning'],
    projectType: 'RESIDENTIAL',
    accent: '#6366f1'
  },
  {
    id: 'JOINT_VENTURE',
    slug: 'joint-venture',
    name: 'Joint Venture (JV)',
    emoji: '🤝',
    tagline: 'Landowner + developer + investor, one shared project',
    description:
      'A Joint Development Agreement (JDA) where the landowner contributes land, the developer builds, and returns are shared either as built-up area or as a share of sale revenue.',
    howItWorks: [
      'Landowner and developer agree on the sharing model (area or revenue)',
      'JDA and Power of Attorney are drafted, stamped and registered',
      'Developer obtains approvals and constructs as per milestones',
      'Units or revenue are shared in the agreed ratio'
    ],
    idealFor: 'Landowners who want to develop without selling, and investors who want project-level exposure',
    horizon: '3–5 years',
    riskLevel: 'Moderate–High',
    keyChecks: ['Clear, marketable title', 'Sharing ratio and delay penalties in the JDA', 'Stamp duty and registration', 'GST and capital-gains tax impact'],
    projectType: 'MIXED_USE',
    accent: '#8b5cf6'
  },
  {
    id: 'FARMHOUSE',
    slug: 'farmhouse',
    name: 'Farmhouse',
    emoji: '🌾',
    tagline: 'Weekend homes and managed farmland near the city',
    description:
      'Invest in farmhouse plots and managed farmland projects, including plantation, fencing, water and caretaking, with an option to build a farmhouse after permissions.',
    howItWorks: [
      'Shortlist land with water, road access and clear records',
      'Verify agricultural eligibility and any conversion needed to build',
      'Develop: fencing, plantation, borewell, internal roads',
      'Ongoing management or resale as per the plan'
    ],
    idealFor: 'Lifestyle buyers and long-term land investors',
    horizon: '3–7 years',
    riskLevel: 'Moderate',
    keyChecks: ['Buyer eligibility for agricultural land (varies by state)', 'Building permission / NA conversion', 'Undivided-share structures', 'Water source and access road'],
    projectType: 'AGRICULTURAL',
    accent: '#10b981'
  },
  {
    id: 'COMMERCIAL',
    slug: 'commercial',
    name: 'Commercial',
    emoji: '🏢',
    tagline: 'Shops, offices and showrooms with rental income',
    description:
      'Co-invest in commercial units such as shops, office space and showrooms, either pre-leased for rental income or under construction for capital growth.',
    howItWorks: [
      'Choose pre-leased (income) or under-construction (growth) assets',
      'Check tenant quality, lease tenure and escalation clauses',
      'Purchase or co-own through a registered agreement',
      'Rent is collected and shared; exit through resale'
    ],
    idealFor: 'Investors wanting regular rental income',
    horizon: '5+ years',
    riskLevel: 'Moderate',
    keyChecks: ['Occupancy certificate and approvals', 'Tenant profile and lease lock-in', 'Location footfall and demand', 'Maintenance and property tax'],
    projectType: 'COMMERCIAL',
    accent: '#3b82f6'
  },
  {
    id: 'WAREHOUSE',
    slug: 'warehouse',
    name: 'Warehouse',
    emoji: '🏭',
    tagline: 'Logistics and warehousing near highways and industrial belts',
    description:
      'Develop or acquire warehouses for logistics, e-commerce and manufacturing tenants. Demand is driven by e-commerce and industrial growth around major cities.',
    howItWorks: [
      'Identify land near highways, ports or industrial corridors',
      'Obtain industrial / warehousing zoning and building approvals',
      'Build to tenant specifications (built-to-suit) or speculative',
      'Lease to logistics or manufacturing tenants on long leases'
    ],
    idealFor: 'Larger investors seeking long-lease, stable income',
    horizon: '5–10 years',
    riskLevel: 'Moderate',
    keyChecks: ['Industrial zoning and access for heavy vehicles', 'Tenant demand in the micro-market', 'Fire and safety approvals', 'Lease tenure and escalation'],
    projectType: 'WAREHOUSING',
    accent: '#f59e0b'
  },
  {
    id: 'HOSPITALITY',
    slug: 'hospitality',
    name: 'Hotel / Hospitality',
    emoji: '🏨',
    tagline: 'Resorts, hotels, homestays and banquet properties',
    description:
      'Partner in hospitality projects such as boutique hotels, resorts, homestays and banquet halls, run directly or by an operator under a management or lease agreement.',
    howItWorks: [
      'Assess tourism demand, location and seasonality',
      'Decide the model: owner-operated, management contract or lease',
      'Build or renovate with hospitality licences in place',
      'Operating income is shared as per the agreement'
    ],
    idealFor: 'Investors comfortable with business-linked (operational) returns',
    horizon: '5–8 years',
    riskLevel: 'High',
    keyChecks: ['Tourism and occupancy demand', 'Operator track record', 'Trade, fire, FSSAI and liquor licences as applicable', 'Seasonality of cash flows'],
    projectType: 'HOSPITALITY',
    accent: '#ec4899'
  },
  {
    id: 'OTHER',
    slug: 'other',
    name: 'Other Eligible Projects',
    emoji: '✨',
    tagline: 'Have something different in mind? Tell us',
    description:
      'Schools, clinics, co-living, mixed-use or any other eligible property project. Share your idea and our team will assess its feasibility.',
    howItWorks: [
      'Share your project idea or investment requirement',
      'Our team does an initial feasibility review',
      'If viable, we structure the partnership and due diligence',
      'Agreement, execution and regular progress updates'
    ],
    idealFor: 'Investors and project owners with custom requirements',
    horizon: 'Depends on project',
    riskLevel: 'Moderate–High',
    keyChecks: ['Feasibility and approvals', 'Clear ownership and permissions', 'Funding plan', 'Exit route'],
    projectType: 'MIXED_USE',
    accent: '#14b8a6'
  }
];

export const findCategory = (slugOrId?: string | null) =>
  INVESTMENT_CATEGORIES.find((c) => c.slug === slugOrId || c.id === slugOrId);

export const PARTNERSHIP_MODELS = [
  {
    title: 'Capital Partnership',
    icon: '💰',
    text: 'You invest money in a specific project. Your share, timelines and exit are written into a registered agreement.'
  },
  {
    title: 'Area Sharing (JDA)',
    icon: '📐',
    text: 'Landowner gives land for development and receives an agreed share of the built-up area or plots.'
  },
  {
    title: 'Revenue Sharing (JDA)',
    icon: '📊',
    text: 'Sale proceeds are split between landowner and developer in an agreed ratio.'
  }
];

export const PROCESS_STEPS = [
  { title: 'Share your requirement', text: 'Fill the short enquiry form: category, budget or land details.' },
  { title: 'Consultation call', text: 'Our team calls you to understand your goals, budget and timeline.' },
  { title: 'Project matching', text: 'We shortlist projects or partners that fit your profile.' },
  { title: 'Due diligence', text: 'Legal title check, approvals, site visit and financial review.' },
  { title: 'Agreement', text: 'Partnership deed or JDA is drafted, stamped and registered.' },
  { title: 'Execution & updates', text: 'Regular progress reports until completion and exit.' }
];

export const DUE_DILIGENCE = [
  'Title search and 7/12 / property card verification',
  'Encumbrance and litigation check',
  'NA conversion, layout and building approvals',
  'RERA registration where applicable',
  'Site visit and physical survey',
  'Developer / partner background check',
  'Financial feasibility and cash-flow plan',
  'Tax review (GST, capital gains, stamp duty)'
];

export const DOCUMENTS_NEEDED = [
  { who: 'Investors', items: ['PAN card', 'Aadhaar / address proof', 'Bank details (at agreement stage)', 'Company / firm documents if investing as an entity'] },
  { who: 'Landowners', items: ['7/12 extract or property card', 'Title deeds and mutation entries', 'NA order (if any)', 'Survey map and ID proof of all owners'] }
];

export const FAQS = [
  {
    q: 'Do you guarantee returns?',
    a: 'No. Property investments carry market, approval and execution risk. Any figures we share are estimates based on the project plan, never guaranteed returns.'
  },
  {
    q: 'What is the minimum investment?',
    a: 'It depends on the project. Share your budget in the form and we will only suggest options that fit it.'
  },
  {
    q: 'I own land. Can I partner without selling it?',
    a: 'Yes. Through a Joint Development Agreement you keep ownership while a developer builds, and you receive an agreed share of the area or revenue.'
  },
  {
    q: 'Is my money pooled with other investors?',
    a: 'Every partnership is structured around a specific, identified project with a registered agreement. We do not run pooled investment schemes.'
  },
  {
    q: 'Can NRIs invest?',
    a: 'NRIs can generally invest in residential and commercial property, but agricultural land and farmhouses have restrictions under FEMA. Our team will advise based on your status.'
  },
  {
    q: 'What happens after I submit the enquiry?',
    a: 'You receive a case ID immediately. Our team reviews it and calls you, usually within 1–2 working days.'
  }
];

export const INVESTMENT_RANGES = [
  { label: 'Under ₹10 Lakh', min: 100000, max: 1000000 },
  { label: '₹10 – 25 Lakh', min: 1000000, max: 2500000 },
  { label: '₹25 – 50 Lakh', min: 2500000, max: 5000000 },
  { label: '₹50 Lakh – 1 Cr', min: 5000000, max: 10000000 },
  { label: '₹1 – 5 Cr', min: 10000000, max: 50000000 },
  { label: '₹5 Cr+', min: 50000000, max: undefined as number | undefined }
];

export const HORIZONS = ['1–2 years', '2–3 years', '3–5 years', '5+ years', 'Flexible'];
