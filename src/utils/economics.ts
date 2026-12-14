import type {
  MonthlyProjectionPoint,
  PricingAssumptions,
  ProductLine,
  ReadinessSummary,
  ReleaseGate,
  UnitEconomicsResult,
} from '../types/portfolio';

export interface AssumptionValidationErrors {
  monthlyActiveUsers?: string;
  paidConversionPct?: string;
  proMonthlyUsd?: string;
  annualDiscountPct?: string;
  annualMixPct?: string;
  enterpriseSeats?: string;
  enterpriseSeatUsd?: string;
  cogsPerActiveUserUsd?: string;
  paymentFeePct?: string;
  fixedMonthlyOpsUsd?: string;
  monthlyGrowthPct?: string;
}

export function validateAssumptions(a: PricingAssumptions): AssumptionValidationErrors {
  const errors: AssumptionValidationErrors = {};
  if (!Number.isFinite(a.monthlyActiveUsers) || a.monthlyActiveUsers < 0) {
    errors.monthlyActiveUsers = 'Active users must be 0 or greater.';
  }
  if (!Number.isFinite(a.paidConversionPct) || a.paidConversionPct < 0 || a.paidConversionPct > 100) {
    errors.paidConversionPct = 'Conversion rate must be between 0% and 100%.';
  }
  if (!Number.isFinite(a.proMonthlyUsd) || a.proMonthlyUsd < 0) {
    errors.proMonthlyUsd = 'Pro monthly price cannot be negative.';
  }
  if (!Number.isFinite(a.annualDiscountPct) || a.annualDiscountPct < 0 || a.annualDiscountPct > 80) {
    errors.annualDiscountPct = 'Annual discount must be between 0% and 80%.';
  }
  if (!Number.isFinite(a.annualMixPct) || a.annualMixPct < 0 || a.annualMixPct > 100) {
    errors.annualMixPct = 'Annual subscriber mix must be between 0% and 100%.';
  }
  if (!Number.isFinite(a.enterpriseSeats) || a.enterpriseSeats < 0) {
    errors.enterpriseSeats = 'Enterprise seats cannot be negative.';
  }
  if (!Number.isFinite(a.enterpriseSeatUsd) || a.enterpriseSeatUsd < 0) {
    errors.enterpriseSeatUsd = 'Enterprise seat price cannot be negative.';
  }
  if (!Number.isFinite(a.cogsPerActiveUserUsd) || a.cogsPerActiveUserUsd < 0) {
    errors.cogsPerActiveUserUsd = 'COGS per user cannot be negative.';
  }
  if (!Number.isFinite(a.paymentFeePct) || a.paymentFeePct < 0 || a.paymentFeePct > 50) {
    errors.paymentFeePct = 'Payment processing fee must be between 0% and 50%.';
  }
  if (!Number.isFinite(a.fixedMonthlyOpsUsd) || a.fixedMonthlyOpsUsd < 0) {
    errors.fixedMonthlyOpsUsd = 'Fixed monthly ops cost cannot be negative.';
  }
  if (!Number.isFinite(a.monthlyGrowthPct) || a.monthlyGrowthPct < -50 || a.monthlyGrowthPct > 100) {
    errors.monthlyGrowthPct = 'Monthly growth must be between -50% and 100%.';
  }
  return errors;
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateUnitEconomics(assumptions: PricingAssumptions): UnitEconomicsResult {
  const safeMau = Math.max(0, assumptions.monthlyActiveUsers);
  const safeConv = Math.min(100, Math.max(0, assumptions.paidConversionPct)) / 100;
  const safeProPrice = Math.max(0, assumptions.proMonthlyUsd);
  const safeAnnualDiscount = Math.min(80, Math.max(0, assumptions.annualDiscountPct)) / 100;
  const safeAnnualMix = Math.min(100, Math.max(0, assumptions.annualMixPct)) / 100;
  const safeEnterpriseSeats = Math.max(0, Math.round(assumptions.enterpriseSeats));
  const safeEnterprisePrice = Math.max(0, assumptions.enterpriseSeatUsd);
  const safeCogs = Math.max(0, assumptions.cogsPerActiveUserUsd);
  const safeFeeRate = Math.min(50, Math.max(0, assumptions.paymentFeePct)) / 100;
  const safeFixedOps = Math.max(0, assumptions.fixedMonthlyOpsUsd);
  const safeGrowthRate = Math.min(100, Math.max(-50, assumptions.monthlyGrowthPct)) / 100;

  const proSubscribers = Math.round(safeMau * safeConv);
  const effectiveProArpuUsd = roundCurrency(
    safeProPrice * (1 - safeAnnualMix) + safeProPrice * (1 - safeAnnualDiscount) * safeAnnualMix,
  );

  const proMrrUsd = roundCurrency(proSubscribers * effectiveProArpuUsd);
  const enterpriseMrrUsd = roundCurrency(safeEnterpriseSeats * safeEnterprisePrice);
  const totalMrrUsd = roundCurrency(proMrrUsd + enterpriseMrrUsd);
  const arrUsd = roundCurrency(totalMrrUsd * 12);

  const paymentFeesUsd = roundCurrency(totalMrrUsd * safeFeeRate);
  const variableCogsUsd = roundCurrency(safeMau * safeCogs);
  const grossProfitUsd = roundCurrency(totalMrrUsd - paymentFeesUsd - variableCogsUsd);
  const grossMarginPct = totalMrrUsd > 0 ? Math.round((grossProfitUsd / totalMrrUsd) * 1000) / 10 : 0;
  const netMonthlyContributionUsd = roundCurrency(grossProfitUsd - safeFixedOps);

  const netPerProUser =
    effectiveProArpuUsd * (1 - safeFeeRate) - (safeConv > 0 ? safeCogs / safeConv : 0);
  const remainingFixedAfterEnterprise = Math.max(
    0,
    safeFixedOps - enterpriseMrrUsd * (1 - safeFeeRate),
  );
  const breakEvenProUsers =
    remainingFixedAfterEnterprise === 0
      ? 0
      : netPerProUser > 0
        ? Math.ceil(remainingFixedAfterEnterprise / netPerProUser)
        : null;

  const projections: MonthlyProjectionPoint[] = [];
  for (let m = 1; m <= 12; m += 1) {
    const factor = Math.pow(1 + safeGrowthRate, m - 1);
    const activeUsers = Math.round(safeMau * factor);
    const monthProSubs = Math.round(activeUsers * safeConv);
    const monthMrr = roundCurrency(monthProSubs * effectiveProArpuUsd + enterpriseMrrUsd);
    const monthFees = roundCurrency(monthMrr * safeFeeRate);
    const monthVarCogs = roundCurrency(activeUsers * safeCogs);
    const monthGrossProfit = roundCurrency(monthMrr - monthFees - monthVarCogs);
    const monthNet = roundCurrency(monthGrossProfit - safeFixedOps);

    projections.push({
      month: m,
      label: `M${m}`,
      activeUsers,
      proSubscribers: monthProSubs,
      mrrUsd: monthMrr,
      grossProfitUsd: monthGrossProfit,
      netContributionUsd: monthNet,
    });
  }

  return {
    proSubscribers,
    effectiveProArpuUsd,
    proMrrUsd,
    enterpriseMrrUsd,
    totalMrrUsd,
    arrUsd,
    paymentFeesUsd,
    variableCogsUsd,
    grossMarginPct,
    netMonthlyContributionUsd,
    breakEvenProUsers,
    projections,
  };
}

export function computeReadiness(gates: ReleaseGate[]): ReadinessSummary {
  const applicable = gates.filter((g) => g.status !== 'na');
  const passedCount = applicable.filter((g) => g.status === 'passed').length;
  const pendingCount = applicable.filter((g) => g.status === 'pending').length;
  const blockedCount = applicable.filter((g) => g.status === 'blocked').length;
  const blockerPendingCount = applicable.filter(
    (g) => g.severity === 'blocker' && g.status !== 'passed',
  ).length;
  const readinessPct =
    applicable.length === 0 ? 100 : Math.round((passedCount / applicable.length) * 100);

  return {
    totalApplicable: applicable.length,
    passedCount,
    pendingCount,
    blockedCount,
    blockerPendingCount,
    readinessPct,
    canPublish: applicable.length > 0 && blockerPendingCount === 0,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function generatePricingMarkdown(product: ProductLine): string {
  const econ = calculateUnitEconomics(product.assumptions);
  const annualProPrice = roundCurrency(
    product.assumptions.proMonthlyUsd * 12 * (1 - product.assumptions.annualDiscountPct / 100),
  );

  const tierBlocks = product.tiers
    .map((tier) => {
      const priceLine =
        tier.monthlyPriceUsd === 0
          ? '$0 / month'
          : tier.id === 'pro'
            ? `$${product.assumptions.proMonthlyUsd.toFixed(2)} / month ($${annualProPrice.toFixed(2)} / year with ${product.assumptions.annualDiscountPct}% annual discount)`
            : `$${product.assumptions.enterpriseSeatUsd.toFixed(2)} / seat / month`;

      const limits = tier.limits.map((l) => `- ${l}`).join('\n');
      return `### ${tier.name} — ${priceLine}\n_${tier.audience}_\n\n${limits}`;
    })
    .join('\n\n');

  return `# ${product.name} — Monetization & Pricing Specification

- **Canonical Repository:** \`${product.canonicalRepo}\` (${product.repoUrl})
- **Monetization Model:** ${product.monetizationModel}
- **Distribution Channel:** ${product.distributionChannel}
- **License Strategy:** ${product.license}

## Plans & Concrete Limits

${tierBlocks}

## Unit Economics Baseline

| Metric | Value |
| --- | --- |
| Monthly Active Users | ${formatCompactNumber(product.assumptions.monthlyActiveUsers)} |
| Paid Conversion Rate | ${product.assumptions.paidConversionPct.toFixed(1)}% (${formatCompactNumber(econ.proSubscribers)} Pro users) |
| Effective Pro ARPU | ${formatCurrency(econ.effectiveProArpuUsd)} / mo |
| Projected Monthly Recurring Revenue (MRR) | ${formatCurrency(econ.totalMrrUsd)} |
| Projected Annual Recurring Revenue (ARR) | ${formatCurrency(econ.arrUsd)} |
| Gross Margin | ${econ.grossMarginPct.toFixed(1)}% |
| Break-Even Pro Users | ${econ.breakEvenProUsers === null ? 'Not reachable at current COGS' : formatCompactNumber(econ.breakEvenProUsers)} |
`;
}

export function generateReleaseChecklistMarkdown(product: ProductLine): string {
  const summary = computeReadiness(product.gates);
  const archiveAliases = product.aliases.filter((a) => a.role === 'archive-candidate');

  const gateLines = product.gates
    .map((gate) => {
      const mark =
        gate.status === 'passed'
          ? '[x]'
          : gate.status === 'blocked'
            ? '[!]'
            : gate.status === 'na'
              ? '[-]'
              : '[ ]';
      const sev = gate.severity === 'blocker' ? 'BLOCKER' : 'RECOMMENDED';
      return `- ${mark} **${gate.title}** (${gate.category} · ${sev} · status: ${gate.status})\n  ${gate.detail}`;
    })
    .join('\n');

  const consolidationSection =
    archiveAliases.length === 0
      ? '_No duplicate repositories to archive._'
      : archiveAliases.map((a) => `- \`${a.name}\` — ${a.note}`).join('\n');

  return `# ${product.name} — Public Release Readiness Checklist

- **Canonical Repository:** \`${product.canonicalRepo}\`
- **Release Stage:** ${product.stage}
- **Readiness:** ${summary.readinessPct}% (${summary.passedCount}/${summary.totalApplicable} applicable gates passed)
- **Public Release Eligible:** ${summary.canPublish ? 'YES — all blocker gates passed' : `NO — ${summary.blockerPendingCount} blocker gate(s) remaining`}

## Release Gates

${gateLines}

## Repository Consolidation Queue

${consolidationSection}

## Release Notes & Go-To-Market Guidance

${product.releaseNotes}
`;
}

export function generatePublicReadmeBlock(product: ProductLine): string {
  const archiveAliases = product.aliases.filter((a) => a.role === 'archive-candidate');
  const aliasNotice =
    archiveAliases.length > 0
      ? `\n> **Repository Notice:** Consolidated from ${archiveAliases.map((a) => `\`${a.name}\``).join(', ')}. Use this canonical repository for all releases, issues, and pull requests.\n`
      : '';

  return `## ${product.name}

${product.summary}
${aliasNotice}
- **Stack:** ${product.stack}
- **License:** ${product.license}
- **Distribution:** ${product.distributionChannel}

### Editions

| Plan | Price | Highlights |
| --- | --- | --- |
${product.tiers
  .map((t) => {
    const price =
      t.id === 'community'
        ? 'Free'
        : t.id === 'pro'
          ? `$${product.assumptions.proMonthlyUsd.toFixed(2)}/mo`
          : `$${product.assumptions.enterpriseSeatUsd.toFixed(2)}/seat/mo`;
    return `| **${t.name}** | ${price} | ${t.limits.slice(0, 2).join('; ')} |`;
  })
  .join('\n')}
`;
}
