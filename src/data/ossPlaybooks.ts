import type { MonetizationModel, PricingAssumptions, PricingTier } from '../types/portfolio';

export interface OssPlaybook {
  id: string;
  title: string;
  archetype: string;
  referenceRepos: string;
  monetizationModel: MonetizationModel;
  distributionChannel: string;
  bestForRepos: string[];
  setupOffer: string;
  recurringOffer: string;
  assumptionsPatch: Partial<PricingAssumptions>;
  tierOverrides: Array<{
    id: PricingTier['id'];
    name: string;
    audience: string;
    monthlyPriceUsd: number;
    billingNote: string;
    limits: string[];
  }>;
  executionSteps: string[];
}

export const OSS_MONETIZATION_PLAYBOOKS: OssPlaybook[] = [
  {
    id: 'managed-open-core',
    title: 'Managed Hosting + Open-Core SaaS',
    archetype: 'Self-Hosted OSS -> Zero-Ops Cloud',
    referenceRepos: 'Dify · Activepieces · Uptime Kuma · Chatwoot · Metabase',
    monetizationModel: 'Open-Core Freemium',
    distributionChannel: 'GitHub Open Source + Managed Cloud SaaS',
    bestForRepos: ['LoRAFlow-Spatial-MLOps-Bioscience-Suite', 'LEO-assistant-', 'GitHub-successors-'],
    setupOffer: '$0 self-serve / optional $1,500 VPC onboarding',
    recurringOffer: '$18–$39/mo Cloud Pro + $89–$199/mo Team RBAC',
    assumptionsPatch: {
      paidConversionPct: 4.2,
      proMonthlyUsd: 29,
      annualDiscountPct: 20,
      annualMixPct: 45,
      enterpriseSeats: 6,
      enterpriseSeatUsd: 129,
      paymentFeePct: 2.9,
    },
    tierOverrides: [
      {
        id: 'community',
        name: 'Community Self-Hosted',
        audience: 'For developers running locally',
        monthlyPriceUsd: 0,
        billingNote: 'Open-source license · Bring your own infra',
        limits: [
          'Full core source code & Docker / Vite local setup',
          'Single-workspace local configuration',
          'Community GitHub discussions support',
        ],
      },
      {
        id: 'pro',
        name: 'Managed Cloud Pro',
        audience: 'For solo operators & small teams',
        monthlyPriceUsd: 29,
        billingNote: 'Hosted zero-ops · 20% off annual',
        limits: [
          'Managed database, backups & automatic updates',
          'Encrypted cross-device state & webhook triggers',
          'Scheduled background sync & SLA monitoring',
        ],
      },
      {
        id: 'enterprise',
        name: 'Team & VPC Governance',
        audience: 'For engineering organizations',
        monthlyPriceUsd: 129,
        billingNote: 'Per workspace seat / month',
        limits: [
          'SSO, RBAC permissions & immutable audit exports',
          'Private VPC deployment templates & security SLA',
          'Dedicated migration & release support',
        ],
      },
    ],
    executionSteps: [
      'Keep the local self-hosted core 100% functional so GitHub adoption compounds.',
      'Gate multi-user RBAC, hosted sync, backups, and compliance logs in the paid cloud tier.',
      'Add a one-click "Deploy to Cloud" CTA in the root README above the manual setup instructions.',
    ],
  },
  {
    id: 'productized-agency-setup',
    title: 'Productized Agency Setup & Retainer',
    archetype: 'OSS Repo -> Done-For-You B2B System',
    referenceRepos: 'Paperless-ngx · Invoice Ninja · Twenty CRM · n8n / Activepieces',
    monetizationModel: 'Dual-License Enterprise',
    distributionChannel: 'B2B Client Retainers & White-Label Deployments',
    bestForRepos: ['VibePitch', 'LoRAFlow-Spatial-MLOps-Bioscience-Suite', 'GitHub-successors-', 'LEO-assistant-'],
    setupOffer: '$1,500–$3,500 implementation & custom branding',
    recurringOffer: '$199/mo managed hosting, updates & monitoring retainer',
    assumptionsPatch: {
      paidConversionPct: 1.5,
      proMonthlyUsd: 49,
      annualDiscountPct: 15,
      annualMixPct: 30,
      enterpriseSeats: 10,
      enterpriseSeatUsd: 199,
      cogsPerActiveUserUsd: 0.25,
      paymentFeePct: 2.9,
      fixedMonthlyOpsUsd: 250,
    },
    tierOverrides: [
      {
        id: 'community',
        name: 'Open Blueprint',
        audience: 'For technical DIY teams',
        monthlyPriceUsd: 0,
        billingNote: 'Public GitHub repository',
        limits: [
          'Base workflow templates & config schema',
          'Self-managed deployment & secret rotation',
          'Standard documentation & examples',
        ],
      },
      {
        id: 'pro',
        name: 'White-Label Kit',
        audience: 'For consultants & agencies',
        monthlyPriceUsd: 49,
        billingNote: 'Per active client workspace / month',
        limits: [
          'Custom domain, logo & client portal branding',
          'Automated backup snapshots & uptime alerts',
          'Exportable client ROI & audit reports',
        ],
      },
      {
        id: 'enterprise',
        name: 'Managed Client Retainer',
        audience: 'For B2B operations teams',
        monthlyPriceUsd: 199,
        billingNote: 'Includes hosting, upgrades & support',
        limits: [
          'Turnkey private instance provisioned in 48 hours',
          'Custom API / CRM / Workspace integrations',
          'Priority incident response & monthly tuning',
        ],
      },
    ],
    executionSteps: [
      'Package the repository with a clean .env.example, single-command deploy script, and client branding config.',
      'Sell a fixed-scope implementation fee plus a recurring hosting and maintenance retainer.',
      'Document verifiable ROI metrics (hours saved or throughput gained) in your outreach pitch.',
    ],
  },
  {
    id: 'consumer-store-pro',
    title: 'Consumer Freemium + Store Billing',
    archetype: 'High-Volume Utility -> Mobile / Extension Pro',
    referenceRepos: 'Speed-test- (PulseNet) · Ad-blocker- · Voice Studio',
    monetizationModel: 'Consumer Subscription',
    distributionChannel: 'Google Play Store, Chrome Web Store & GitHub Releases',
    bestForRepos: ['Speed-test-', 'Ad-blocker-'],
    setupOffer: 'Free core utility · Zero-friction install',
    recurringOffer: '$4.99/mo Pro Diagnostics or DNS+ ($47.90/yr)',
    assumptionsPatch: {
      paidConversionPct: 3.0,
      proMonthlyUsd: 4.99,
      annualDiscountPct: 20,
      annualMixPct: 40,
      enterpriseSeats: 12,
      enterpriseSeatUsd: 29,
      cogsPerActiveUserUsd: 0.01,
      paymentFeePct: 15,
      fixedMonthlyOpsUsd: 180,
    },
    tierOverrides: [
      {
        id: 'community',
        name: 'Core Utility',
        audience: 'For everyday privacy-conscious users',
        monthlyPriceUsd: 0,
        billingNote: 'Free forever · Local-only storage',
        limits: [
          'Full baseline diagnostics or local rule filtering',
          'Zero telemetry & local-only history window',
          'Redacted text/CSV export',
        ],
      },
      {
        id: 'pro',
        name: 'Pro Automation',
        audience: 'For power users & remote workers',
        monthlyPriceUsd: 4.99,
        billingNote: 'Store Billing · 20% off annual',
        limits: [
          'Unlimited local retention & historical trend charts',
          'Scheduled background checks or multi-device DNS sync',
          'Custom endpoint profiles (SSRF-guarded)',
        ],
      },
      {
        id: 'enterprise',
        name: 'Fleet / MSP Seat',
        audience: 'For field engineers & small IT teams',
        monthlyPriceUsd: 29,
        billingNote: 'Per engineer seat / month',
        limits: [
          'Signed audit exports for SLA escalations',
          'MDM / enterprise policy configuration presets',
          'Commercial redistribution rights',
        ],
      },
    ],
    executionSteps: [
      'Keep the core utility accurate, fast, and genuinely useful with zero dark patterns.',
      'Enforce Google Play Billing purchase acknowledgement, restoration, and debug-only preview gating.',
      'Monetize automation (background schedules, unlimited history, multi-device sync, fleet exports).',
    ],
  },
  {
    id: 'credit-metered-ai-media',
    title: 'Credit-Metered AI & Media Studio',
    archetype: 'Compute-Heavy OSS -> Margin-Protected Credits',
    referenceRepos: 'ComfyUI · OpenShorts · MemeForge · Firecrawl · GeminIsland',
    monetizationModel: 'Usage-Based Cloud',
    distributionChannel: 'Web Studio SaaS + Top-Up Render Credit Packs',
    bestForRepos: ['MemeForge-AI-Sora-Video-Studio', 'GeminIsland'],
    setupOffer: '10 free monthly credits (watermarked / rate-limited)',
    recurringOffer: '$19/mo Creator Studio (250 credits) + $79/mo Team',
    assumptionsPatch: {
      paidConversionPct: 3.8,
      proMonthlyUsd: 19,
      annualDiscountPct: 20,
      annualMixPct: 30,
      enterpriseSeats: 8,
      enterpriseSeatUsd: 79,
      cogsPerActiveUserUsd: 0.42,
      paymentFeePct: 2.9,
      fixedMonthlyOpsUsd: 480,
    },
    tierOverrides: [
      {
        id: 'community',
        name: 'Sandbox Free',
        audience: 'For evaluation & BYO-key devs',
        monthlyPriceUsd: 0,
        billingNote: 'Free quota or BYO API key',
        limits: [
          '10 hosted monthly credits or local BYO-key mode',
          'Standard 720p export with attribution watermark',
          'Per-session rate & upload size guardrails',
        ],
      },
      {
        id: 'pro',
        name: 'Creator Studio',
        audience: 'For social creators & indie teams',
        monthlyPriceUsd: 19,
        billingNote: '250 monthly credits · Top-ups available',
        limits: [
          'Watermark-free 1080p / 4K exports',
          'Priority render queue & saved brand presets',
          'Server-verified credit ledger & webhook billing',
        ],
      },
      {
        id: 'enterprise',
        name: 'Studio Team Queue',
        audience: 'For media networks & cohorts',
        monthlyPriceUsd: 79,
        billingNote: '1,500 shared credits / seat / month',
        limits: [
          'Batch render API & webhook delivery',
          'Shared asset vault & team moderation rules',
          'Dedicated compute worker concurrency',
        ],
      },
    ],
    executionSteps: [
      'Never offer unlimited AI/GPU generation on flat-rate consumer plans—bind every action to server-side credits.',
      'Move large binary sample assets into Git LFS or CDN storage so clones stay fast.',
      'Validate MIME magic bytes, upload sizes, and webhook signatures server-side.',
    ],
  },
  {
    id: 'private-realms-and-licensing',
    title: 'Private Hosted Realms + Commercial Kit',
    archetype: '3D / Game Repo -> Player Passes + Dedicated Worlds',
    referenceRepos: 'Voxel-Realms · ShadowRealm-3D · Primordial-earth-heaven · OmniStream-XR',
    monetizationModel: 'Dual-License Enterprise',
    distributionChannel: 'Itch.io / Web Portal + Private Hosted Server Hosting',
    bestForRepos: [
      'Voxel-Realms-RPG-Open-World-MMORPG-Castle-Warfare',
      'ShadowRealm-3D-v3.0-Ascendant-',
      'Primordial-earth-heaven',
      'OmniStream-XR-Studio',
    ],
    setupOffer: 'Consolidate duplicate forks -> Single playable web demo',
    recurringOffer: '$8–$10/mo Supporter Pass + $24–$149/mo Private Realm / Studio Seat',
    assumptionsPatch: {
      paidConversionPct: 3.1,
      proMonthlyUsd: 9.99,
      annualDiscountPct: 15,
      annualMixPct: 30,
      enterpriseSeats: 12,
      enterpriseSeatUsd: 39,
      cogsPerActiveUserUsd: 0.12,
      paymentFeePct: 3.5,
      fixedMonthlyOpsUsd: 320,
    },
    tierOverrides: [
      {
        id: 'community',
        name: 'Public Web Edition',
        audience: 'For browser players & evaluators',
        monthlyPriceUsd: 0,
        billingNote: 'Free public access · Non-P2W',
        limits: [
          'Playable public realms or chapter 1 WebGL build',
          'Local browser save state',
          'Zero pay-to-win mechanics',
        ],
      },
      {
        id: 'pro',
        name: 'Patron / Ascendant Pass',
        audience: 'For active community supporters',
        monthlyPriceUsd: 9.99,
        billingNote: 'Monthly pass · Cosmetic & save perks',
        limits: [
          'Cloud cross-device saves & extra character slots',
          'Seasonal non-combat cosmetics & emblem packs',
          'Downloadable desktop build access',
        ],
      },
      {
        id: 'enterprise',
        name: 'Dedicated Realm / Studio License',
        audience: 'For guilds, streamers & indie studios',
        monthlyPriceUsd: 39,
        billingNote: 'Private hosted server or commercial kit',
        limits: [
          'Private persistent multiplayer instance (64 players)',
          'Server-authoritative moderation & hourly backups',
          'Commercial asset/shader kit reuse license',
        ],
      },
    ],
    executionSteps: [
      'Archive duplicate/numbered repository variants first so players and contributors find one canonical release.',
      'Keep gameplay server-authoritative so client edits cannot forge combat or inventory state.',
      'Monetize dedicated guild hosting and commercial engine licensing rather than pay-to-win gates.',
    ],
  },
];
