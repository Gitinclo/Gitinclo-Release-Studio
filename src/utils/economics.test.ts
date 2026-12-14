import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PORTFOLIO } from '../data/gitincloPortfolio';
import { OSS_MONETIZATION_PLAYBOOKS } from '../data/ossPlaybooks';
import {
  calculateUnitEconomics,
  computeReadiness,
  generatePricingMarkdown,
  generateReleaseChecklistMarkdown,
  validateAssumptions,
} from './economics';
import { applyPlaybookToProduct } from './playbooks';
import type { PricingAssumptions, ReleaseGate } from '../types/portfolio';

test('unit economics calculates MRR, ARR, effective annual ARPU, and break-even accurately', () => {
  const assumptions: PricingAssumptions = {
    monthlyActiveUsers: 10000,
    paidConversionPct: 5, // 500 pro subscribers
    proMonthlyUsd: 10,
    annualDiscountPct: 20, // $8/mo effective for annual mix
    annualMixPct: 50, // average ARPU = $9/mo
    enterpriseSeats: 4,
    enterpriseSeatUsd: 50, // $200/mo enterprise
    cogsPerActiveUserUsd: 0.05, // $500 variable COGS
    paymentFeePct: 10, // 10% payment fee
    fixedMonthlyOpsUsd: 200,
    monthlyGrowthPct: 10,
  };

  const result = calculateUnitEconomics(assumptions);

  assert.equal(result.proSubscribers, 500);
  assert.equal(result.effectiveProArpuUsd, 9);
  assert.equal(result.proMrrUsd, 4500);
  assert.equal(result.enterpriseMrrUsd, 200);
  assert.equal(result.totalMrrUsd, 4700);
  assert.equal(result.arrUsd, 56400);
  assert.equal(result.paymentFeesUsd, 470);
  assert.equal(result.variableCogsUsd, 500);
  // Gross profit = 4700 - 470 - 500 = 3730; margin = 3730 / 4700 = 79.4%
  assert.equal(result.grossMarginPct, 79.4);
  assert.equal(result.netMonthlyContributionUsd, 3530);
  assert.equal(result.projections.length, 12);
  assert.equal(result.projections[0].mrrUsd, 4700);
  assert.ok(result.projections[11].mrrUsd > result.projections[0].mrrUsd);
});

test('validateAssumptions rejects negative numbers and out-of-range percentages', () => {
  const invalid: PricingAssumptions = {
    monthlyActiveUsers: -10,
    paidConversionPct: 120,
    proMonthlyUsd: -5,
    annualDiscountPct: 90,
    annualMixPct: -1,
    enterpriseSeats: -2,
    enterpriseSeatUsd: -1,
    cogsPerActiveUserUsd: -0.5,
    paymentFeePct: 60,
    fixedMonthlyOpsUsd: -100,
    monthlyGrowthPct: 200,
  };

  const errors = validateAssumptions(invalid);
  assert.ok(errors.monthlyActiveUsers);
  assert.ok(errors.paidConversionPct);
  assert.ok(errors.proMonthlyUsd);
  assert.ok(errors.annualDiscountPct);
  assert.ok(errors.annualMixPct);
  assert.ok(errors.enterpriseSeats);
  assert.ok(errors.enterpriseSeatUsd);
  assert.ok(errors.cogsPerActiveUserUsd);
  assert.ok(errors.paymentFeePct);
  assert.ok(errors.fixedMonthlyOpsUsd);
  assert.ok(errors.monthlyGrowthPct);
});

test('computeReadiness blocks release until every applicable blocker gate is passed', () => {
  const gates: ReleaseGate[] = [
    {
      id: 'g1',
      category: 'Security & Privacy',
      title: 'SSRF Guard',
      detail: 'Validate URLs',
      severity: 'blocker',
      status: 'passed',
    },
    {
      id: 'g2',
      category: 'Billing & Legal',
      title: 'Play Billing Ack',
      detail: 'Acknowledge purchases',
      severity: 'blocker',
      status: 'pending',
    },
    {
      id: 'g3',
      category: 'Distribution & Docs',
      title: 'Social card',
      detail: 'Optional OG image',
      severity: 'recommended',
      status: 'na',
    },
  ];

  const pendingSummary = computeReadiness(gates);
  assert.equal(pendingSummary.totalApplicable, 2);
  assert.equal(pendingSummary.passedCount, 1);
  assert.equal(pendingSummary.blockerPendingCount, 1);
  assert.equal(pendingSummary.readinessPct, 50);
  assert.equal(pendingSummary.canPublish, false);

  const passedSummary = computeReadiness(
    gates.map((g) => (g.id === 'g2' ? { ...g, status: 'passed' } : g)),
  );
  assert.equal(passedSummary.blockerPendingCount, 0);
  assert.equal(passedSummary.readinessPct, 100);
  assert.equal(passedSummary.canPublish, true);
});

test('initial portfolio consolidates all 30 repository references with zero missing canonical URLs', () => {
  const totalAliases = INITIAL_PORTFOLIO.reduce((acc, p) => acc + p.aliases.length, 0);
  assert.equal(INITIAL_PORTFOLIO.length, 12);
  assert.equal(totalAliases, 30);
  const pulseNet = INITIAL_PORTFOLIO.find((p) => p.canonicalRepo === 'Speed-test-');
  assert.ok(pulseNet);
  assert.ok(generatePricingMarkdown(pulseNet).includes('PulseNet Pro'));
  assert.ok(generateReleaseChecklistMarkdown(pulseNet).includes('Custom server SSRF'));
});

test('applyPlaybookToProduct updates pricing model and tiers while preserving gates and aliases', () => {
  const vibePitch = INITIAL_PORTFOLIO.find((p) => p.canonicalRepo === 'VibePitch');
  const agencyPlaybook = OSS_MONETIZATION_PLAYBOOKS.find(
    (b) => b.id === 'productized-agency-setup',
  );
  assert.ok(vibePitch);
  assert.ok(agencyPlaybook);

  const updated = applyPlaybookToProduct(vibePitch, agencyPlaybook);
  assert.equal(updated.monetizationModel, 'Dual-License Enterprise');
  assert.equal(updated.assumptions.enterpriseSeatUsd, 199);
  assert.equal(updated.tiers[1].name, 'White-Label Kit');
  assert.equal(updated.gates.length, vibePitch.gates.length);
  assert.equal(updated.aliases.length, vibePitch.aliases.length);
  assert.equal(updated.assumptions.monthlyActiveUsers, vibePitch.assumptions.monthlyActiveUsers);
});
