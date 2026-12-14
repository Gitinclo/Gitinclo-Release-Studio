export type ProductCategory =
  | 'Utilities & Mobile'
  | 'AI & MLOps'
  | 'Media & XR'
  | 'Games & Worlds'
  | 'Developer Tools';

export type MonetizationModel =
  | 'Open-Core Freemium'
  | 'Consumer Subscription'
  | 'Usage-Based Cloud'
  | 'Dual-License Enterprise';

export type ReleaseStage = 'Release Candidate' | 'Hardening' | 'Consolidating' | 'Draft';

export type GateCategory =
  | 'Security & Privacy'
  | 'Billing & Legal'
  | 'Build & CI/CD'
  | 'Distribution & Docs';

export type GateStatus = 'passed' | 'pending' | 'blocked' | 'na';

export type GateSeverity = 'blocker' | 'recommended';

export interface RepoAlias {
  name: string;
  url: string;
  role: 'canonical' | 'archive-candidate';
  note: string;
}

export interface PricingTier {
  id: 'community' | 'pro' | 'enterprise';
  name: string;
  audience: string;
  monthlyPriceUsd: number;
  billingNote: string;
  limits: string[];
}

export interface PricingAssumptions {
  monthlyActiveUsers: number;
  paidConversionPct: number;
  proMonthlyUsd: number;
  annualDiscountPct: number;
  annualMixPct: number;
  enterpriseSeats: number;
  enterpriseSeatUsd: number;
  cogsPerActiveUserUsd: number;
  paymentFeePct: number;
  fixedMonthlyOpsUsd: number;
  monthlyGrowthPct: number;
}

export interface ReleaseGate {
  id: string;
  category: GateCategory;
  title: string;
  detail: string;
  severity: GateSeverity;
  status: GateStatus;
}

export interface ProductLine {
  id: string;
  name: string;
  canonicalRepo: string;
  repoUrl: string;
  category: ProductCategory;
  stack: string;
  license: string;
  stage: ReleaseStage;
  monetizationModel: MonetizationModel;
  distributionChannel: string;
  summary: string;
  aliases: RepoAlias[];
  tiers: PricingTier[];
  assumptions: PricingAssumptions;
  gates: ReleaseGate[];
  releaseNotes: string;
}

export interface MonthlyProjectionPoint {
  month: number;
  label: string;
  activeUsers: number;
  proSubscribers: number;
  mrrUsd: number;
  grossProfitUsd: number;
  netContributionUsd: number;
}

export interface UnitEconomicsResult {
  proSubscribers: number;
  effectiveProArpuUsd: number;
  proMrrUsd: number;
  enterpriseMrrUsd: number;
  totalMrrUsd: number;
  arrUsd: number;
  paymentFeesUsd: number;
  variableCogsUsd: number;
  grossMarginPct: number;
  netMonthlyContributionUsd: number;
  breakEvenProUsers: number | null;
  projections: MonthlyProjectionPoint[];
}

export interface ReadinessSummary {
  totalApplicable: number;
  passedCount: number;
  pendingCount: number;
  blockedCount: number;
  blockerPendingCount: number;
  readinessPct: number;
  canPublish: boolean;
}
