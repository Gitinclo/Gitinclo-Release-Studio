import { useMemo, useState } from 'react';
import type {
  MonetizationModel,
  PricingAssumptions,
  ProductLine,
} from '../types/portfolio';
import {
  calculateUnitEconomics,
  formatCompactNumber,
  formatCurrency,
  roundCurrency,
  validateAssumptions,
} from '../utils/economics';

interface MonetizationViewProps {
  product: ProductLine;
  onUpdateAssumptions: (productId: string, assumptions: PricingAssumptions) => void;
  onUpdateModel: (productId: string, model: MonetizationModel) => void;
  onUpdateTierLimit: (
    productId: string,
    tierId: 'community' | 'pro' | 'enterprise',
    limits: string[],
  ) => void;
}

const MODELS: MonetizationModel[] = [
  'Open-Core Freemium',
  'Consumer Subscription',
  'Usage-Based Cloud',
  'Dual-License Enterprise',
];

export function MonetizationView({
  product,
  onUpdateAssumptions,
  onUpdateModel,
  onUpdateTierLimit,
}: MonetizationViewProps) {
  const [billingPreview, setBillingPreview] = useState<'monthly' | 'annual'>('monthly');
  const [editingTier, setEditingTier] = useState<'community' | 'pro' | 'enterprise' | null>(null);
  const [newLimitText, setNewLimitText] = useState('');

  const errors = useMemo(() => validateAssumptions(product.assumptions), [product.assumptions]);
  const economics = useMemo(
    () => calculateUnitEconomics(product.assumptions),
    [product.assumptions],
  );

  const handleNumericChange = (field: keyof PricingAssumptions, raw: string) => {
    const parsed = raw === '' ? 0 : Number(raw);
    onUpdateAssumptions(product.id, {
      ...product.assumptions,
      [field]: Number.isNaN(parsed) ? 0 : parsed,
    });
  };

  const maxChartMrr = Math.max(
    100,
    ...economics.projections.map((p) => p.mrrUsd),
  );

  const handleAddLimit = (tierId: 'community' | 'pro' | 'enterprise') => {
    const clean = newLimitText.trim();
    if (!clean) return;
    const tier = product.tiers.find((t) => t.id === tierId);
    if (!tier) return;
    onUpdateTierLimit(product.id, tierId, [...tier.limits, clean]);
    setNewLimitText('');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div>
          <div className="text-xs font-mono text-slate-500">
            {product.canonicalRepo} · {product.license}
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {product.name} — Monetization &amp; Unit Economics
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure commercial tiers, conversion assumptions, and infrastructure margins before public launch.
          </p>
        </div>

        <div className="inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 max-w-full overflow-x-auto">
          {MODELS.map((model) => {
            const active = product.monetizationModel === model;
            return (
              <button
                key={model}
                type="button"
                onClick={() => onUpdateModel(product.id, model)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {model}
              </button>
            );
          })}
        </div>
      </div>

      {/* Output KPI strip */}
      <section aria-label="Unit economics output" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Projected MRR</div>
          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
            {formatCurrency(economics.totalMrrUsd)}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            {formatCompactNumber(economics.proSubscribers)} Pro + {product.assumptions.enterpriseSeats} Team
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Projected ARR</div>
          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
            {formatCurrency(economics.arrUsd)}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Effective ARPU {formatCurrency(economics.effectiveProArpuUsd)}/mo
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Gross Margin</div>
          <div
            className={`mt-1 text-xl font-bold font-mono tabular-nums ${
              economics.grossMarginPct >= 70
                ? 'text-emerald-700'
                : economics.grossMarginPct >= 40
                  ? 'text-amber-700'
                  : 'text-red-700'
            }`}
          >
            {economics.grossMarginPct.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Fees {formatCurrency(economics.paymentFeesUsd)} · COGS {formatCurrency(economics.variableCogsUsd)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Net Contribution / mo</div>
          <div
            className={`mt-1 text-xl font-bold font-mono tabular-nums ${
              economics.netMonthlyContributionUsd >= 0 ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {formatCurrency(economics.netMonthlyContributionUsd)}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            After {formatCurrency(product.assumptions.fixedMonthlyOpsUsd)} fixed ops
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Break-Even Pro Users</div>
          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
            {economics.breakEvenProUsers === null
              ? 'Unreachable'
              : formatCompactNumber(economics.breakEvenProUsers)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {economics.breakEvenProUsers === null
              ? 'Raise price or lower COGS'
              : 'Covers fixed ops + fees'}
          </div>
        </div>
      </section>

      {/* Main Split: Assumptions Form + 12-Month Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-4">
            Funnel &amp; Pricing Parameters
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="input-mau" className="block text-xs font-medium text-slate-700 mb-1">
                Monthly Active Users
              </label>
              <input
                id="input-mau"
                type="number"
                min={0}
                step={100}
                value={product.assumptions.monthlyActiveUsers}
                onChange={(e) => handleNumericChange('monthlyActiveUsers', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.monthlyActiveUsers && (
                <p className="mt-1 text-xs text-red-700">{errors.monthlyActiveUsers}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-conv" className="block text-xs font-medium text-slate-700 mb-1">
                Paid Conversion (%)
              </label>
              <input
                id="input-conv"
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={product.assumptions.paidConversionPct}
                onChange={(e) => handleNumericChange('paidConversionPct', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.paidConversionPct && (
                <p className="mt-1 text-xs text-red-700">{errors.paidConversionPct}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-pro-price" className="block text-xs font-medium text-slate-700 mb-1">
                Pro Monthly Price ($)
              </label>
              <input
                id="input-pro-price"
                type="number"
                min={0}
                step={0.5}
                value={product.assumptions.proMonthlyUsd}
                onChange={(e) => handleNumericChange('proMonthlyUsd', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.proMonthlyUsd && (
                <p className="mt-1 text-xs text-red-700">{errors.proMonthlyUsd}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-annual-disc" className="block text-xs font-medium text-slate-700 mb-1">
                Annual Discount (%)
              </label>
              <input
                id="input-annual-disc"
                type="number"
                min={0}
                max={80}
                step={5}
                value={product.assumptions.annualDiscountPct}
                onChange={(e) => handleNumericChange('annualDiscountPct', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.annualDiscountPct && (
                <p className="mt-1 text-xs text-red-700">{errors.annualDiscountPct}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-ent-seats" className="block text-xs font-medium text-slate-700 mb-1">
                Enterprise / Team Seats
              </label>
              <input
                id="input-ent-seats"
                type="number"
                min={0}
                step={1}
                value={product.assumptions.enterpriseSeats}
                onChange={(e) => handleNumericChange('enterpriseSeats', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.enterpriseSeats && (
                <p className="mt-1 text-xs text-red-700">{errors.enterpriseSeats}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-ent-price" className="block text-xs font-medium text-slate-700 mb-1">
                Enterprise Price / Seat ($)
              </label>
              <input
                id="input-ent-price"
                type="number"
                min={0}
                step={5}
                value={product.assumptions.enterpriseSeatUsd}
                onChange={(e) => handleNumericChange('enterpriseSeatUsd', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.enterpriseSeatUsd && (
                <p className="mt-1 text-xs text-red-700">{errors.enterpriseSeatUsd}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-cogs" className="block text-xs font-medium text-slate-700 mb-1">
                COGS / Active User ($)
              </label>
              <input
                id="input-cogs"
                type="number"
                min={0}
                step={0.01}
                value={product.assumptions.cogsPerActiveUserUsd}
                onChange={(e) => handleNumericChange('cogsPerActiveUserUsd', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.cogsPerActiveUserUsd && (
                <p className="mt-1 text-xs text-red-700">{errors.cogsPerActiveUserUsd}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-fee" className="block text-xs font-medium text-slate-700 mb-1">
                Store / Card Fee (%)
              </label>
              <input
                id="input-fee"
                type="number"
                min={0}
                max={50}
                step={0.1}
                value={product.assumptions.paymentFeePct}
                onChange={(e) => handleNumericChange('paymentFeePct', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.paymentFeePct && (
                <p className="mt-1 text-xs text-red-700">{errors.paymentFeePct}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-fixed-ops" className="block text-xs font-medium text-slate-700 mb-1">
                Fixed Monthly Ops ($)
              </label>
              <input
                id="input-fixed-ops"
                type="number"
                min={0}
                step={10}
                value={product.assumptions.fixedMonthlyOpsUsd}
                onChange={(e) => handleNumericChange('fixedMonthlyOpsUsd', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.fixedMonthlyOpsUsd && (
                <p className="mt-1 text-xs text-red-700">{errors.fixedMonthlyOpsUsd}</p>
              )}
            </div>

            <div>
              <label htmlFor="input-growth" className="block text-xs font-medium text-slate-700 mb-1">
                Monthly MAU Growth (%)
              </label>
              <input
                id="input-growth"
                type="number"
                min={-50}
                max={100}
                step={1}
                value={product.assumptions.monthlyGrowthPct}
                onChange={(e) => handleNumericChange('monthlyGrowthPct', e.target.value)}
                className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-700 focus:outline-none"
              />
              {errors.monthlyGrowthPct && (
                <p className="mt-1 text-xs text-red-700">{errors.monthlyGrowthPct}</p>
              )}
            </div>
          </div>
        </section>

        {/* 12-Month Revenue Projection Chart & Ledger */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  12-Month MRR vs. Gross Profit Projection
                </h2>
                <p className="text-xs text-slate-500">
                  Month 12 projected MRR:{' '}
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(economics.projections[11]?.mrrUsd ?? 0)}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-blue-700" aria-hidden="true" />
                  <span>MRR</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
                  <span>Gross Profit</span>
                </span>
              </div>
            </div>

            {/* Crisp bar comparison chart */}
            <div
              className="h-52 flex items-end gap-2 pt-4 pb-2 border-b border-slate-200"
              role="img"
              aria-label="12-month MRR and gross profit bar chart"
            >
              {economics.projections.map((pt) => {
                const mrrHeight = Math.max(4, Math.round((pt.mrrUsd / maxChartMrr) * 100));
                const gpHeight = Math.max(
                  0,
                  Math.round((Math.max(0, pt.grossProfitUsd) / maxChartMrr) * 100),
                );
                return (
                  <div
                    key={pt.month}
                    className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                  >
                    <div className="w-full h-full flex items-end justify-center gap-0.5">
                      <div
                        style={{ height: `${mrrHeight}%` }}
                        title={`${pt.label} MRR: ${formatCurrency(pt.mrrUsd)}`}
                        className="w-2.5 sm:w-3 bg-blue-700 rounded-t-xs transition-all"
                      />
                      <div
                        style={{ height: `${gpHeight}%` }}
                        title={`${pt.label} Gross Profit: ${formatCurrency(pt.grossProfitUsd)}`}
                        className="w-2.5 sm:w-3 bg-emerald-600 rounded-t-xs transition-all"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 pt-1.5 text-[11px] font-mono tabular-nums text-slate-500">
              {economics.projections.map((pt) => (
                <div key={pt.month} className="flex-1 text-center">
                  {pt.label}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 overflow-x-auto border border-slate-200 rounded-md">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium">
                  <th className="py-2 px-3">Quarter</th>
                  <th className="py-2 px-3 text-right">Active Users</th>
                  <th className="py-2 px-3 text-right">Pro Users</th>
                  <th className="py-2 px-3 text-right">MRR</th>
                  <th className="py-2 px-3 text-right">Net Contribution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
                {[0, 2, 5, 11].map((idx) => {
                  const pt = economics.projections[idx];
                  if (!pt) return null;
                  return (
                    <tr key={pt.month}>
                      <td className="py-2 px-3 text-slate-700 font-sans font-medium">
                        Month {pt.month}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700">
                        {formatCompactNumber(pt.activeUsers)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700">
                        {formatCompactNumber(pt.proSubscribers)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-900 font-medium">
                        {formatCurrency(pt.mrrUsd)}
                      </td>
                      <td
                        className={`py-2 px-3 text-right font-medium ${
                          pt.netContributionUsd >= 0 ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {formatCurrency(pt.netContributionUsd)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Pricing Tier Matrix Preview */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Public Pricing &amp; Plan Limits Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Plan copy updates live from your unit-economics inputs and feeds directly into PRICING.md.
            </p>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setBillingPreview('monthly')}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                billingPreview === 'monthly'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly Billing
            </button>
            <button
              type="button"
              onClick={() => setBillingPreview('annual')}
              className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                billingPreview === 'annual'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Annual ({product.assumptions.annualDiscountPct}% off)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {product.tiers.map((tier) => {
            const rawMonthly =
              tier.id === 'community'
                ? 0
                : tier.id === 'pro'
                  ? product.assumptions.proMonthlyUsd
                  : product.assumptions.enterpriseSeatUsd;

            const displayMonthly =
              billingPreview === 'annual' && tier.id === 'pro'
                ? roundCurrency(rawMonthly * (1 - product.assumptions.annualDiscountPct / 100))
                : rawMonthly;

            return (
              <div
                key={tier.id}
                className={`bg-white rounded-lg p-5 flex flex-col justify-between ${
                  tier.id === 'pro'
                    ? 'border border-blue-700'
                    : 'border border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900">{tier.name}</h3>
                    {tier.id === 'pro' && (
                      <span className="text-xs font-semibold text-blue-700">Primary Revenue</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">{tier.audience}</p>

                  <div className="mt-4 pb-4 border-b border-slate-200">
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                        {displayMonthly === 0 ? '$0' : `$${displayMonthly.toFixed(2)}`}
                      </span>
                      <span className="text-xs text-slate-500">
                        {tier.id === 'enterprise' ? '/ seat / mo' : '/ month'}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {billingPreview === 'annual' && tier.id === 'pro' && displayMonthly > 0
                        ? `Billed $${(displayMonthly * 12).toFixed(2)}/yr (${product.assumptions.annualDiscountPct}% annual discount)`
                        : tier.billingNote}
                    </div>
                  </div>

                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    {tier.limits.map((limit, idx) => (
                      <li key={`${tier.id}-${idx}`} className="flex items-start justify-between gap-2">
                        <span>{limit}</span>
                        {editingTier === tier.id && tier.limits.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateTierLimit(
                                product.id,
                                tier.id,
                                tier.limits.filter((_, i) => i !== idx),
                              )
                            }
                            aria-label={`Remove ${limit}`}
                            className="text-slate-400 hover:text-red-700 shrink-0"
                          >
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200">
                  {editingTier === tier.id ? (
                    <div className="space-y-2">
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={newLimitText}
                          onChange={(e) => setNewLimitText(e.target.value)}
                          placeholder="Add concrete plan limit..."
                          className="flex-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-700 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddLimit(tier.id)}
                          className="rounded-md bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                        >
                          Add
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingTier(null)}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900"
                      >
                        Done editing
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTier(tier.id);
                        setNewLimitText('');
                      }}
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      Edit plan limits
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
