import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { OSS_MONETIZATION_PLAYBOOKS, type OssPlaybook } from '../data/ossPlaybooks';
import type { ProductLine } from '../types/portfolio';
import { calculateUnitEconomics, formatCurrency } from '../utils/economics';
import { applyPlaybookToProduct } from '../utils/playbooks';

interface PlaybooksViewProps {
  product: ProductLine;
  onApplyPlaybook: (productId: string, playbook: OssPlaybook) => void;
  onOpenMonetization: () => void;
}

const REFERENCE_VIDEO_URL = 'https://youtu.be/Vp_4em-d7SE?si=Uzse-fCj6k1MUYP1';

export function PlaybooksView({
  product,
  onApplyPlaybook,
  onOpenMonetization,
}: PlaybooksViewProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'matched'>('all');
  const [appliedPlaybookId, setAppliedPlaybookId] = useState<string | null>(null);

  const visiblePlaybooks = useMemo(() => {
    if (filterMode === 'all') {
      return OSS_MONETIZATION_PLAYBOOKS;
    }
    const matched = OSS_MONETIZATION_PLAYBOOKS.filter((pb) =>
      pb.bestForRepos.includes(product.canonicalRepo),
    );
    return matched.length > 0 ? matched : OSS_MONETIZATION_PLAYBOOKS;
  }, [filterMode, product.canonicalRepo]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-slate-500">
            {product.canonicalRepo} · Open-Source Monetization Models
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            OSS Monetization Playbooks
          </h1>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Proven packaging patterns for turning open-source GitHub repositories into managed cloud SaaS, productized agency retainers, store subscriptions, and commercial licenses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                filterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Playbooks ({OSS_MONETIZATION_PLAYBOOKS.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('matched')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                filterMode === 'matched'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Best Fit for {product.name}
            </button>
          </div>

          <a
            href={REFERENCE_VIDEO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <span>Reference Video Breakdown</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {visiblePlaybooks.map((playbook) => {
          const isRecommended = playbook.bestForRepos.includes(product.canonicalRepo);
          const previewEcon = calculateUnitEconomics(
            applyPlaybookToProduct(product, playbook).assumptions,
          );
          const wasJustApplied = appliedPlaybookId === playbook.id;

          return (
            <section
              key={playbook.id}
              className={`bg-white rounded-lg p-5 flex flex-col justify-between gap-5 ${
                isRecommended ? 'border border-blue-700' : 'border border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span>{playbook.archetype}</span>
                    <span aria-hidden="true">·</span>
                    <span>{playbook.monetizationModel}</span>
                  </div>
                  {isRecommended && (
                    <span className="text-xs font-semibold text-blue-700">
                      Recommended for {product.name}
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">{playbook.title}</h2>
                  <p className="mt-1 text-xs font-mono text-slate-500">
                    OSS Benchmarks: {playbook.referenceRepos}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 border-y border-slate-200 text-xs">
                  <div>
                    <div className="text-slate-500">Setup / Entry Offer</div>
                    <div className="mt-0.5 font-medium text-slate-900">{playbook.setupOffer}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Recurring Offer</div>
                    <div className="mt-0.5 font-medium text-slate-900">{playbook.recurringOffer}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">Modeled MRR ({product.name})</div>
                    <div className="mt-0.5 font-mono tabular-nums font-bold text-slate-900">
                      {formatCurrency(previewEcon.totalMrrUsd)} / mo
                    </div>
                  </div>
                </div>

                <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside">
                  {playbook.executionSteps.map((step, idx) => (
                    <li key={`${playbook.id}-step-${idx}`}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
                <span className="text-xs text-slate-500 truncate max-w-xs">
                  Channel: {playbook.distributionChannel}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  {wasJustApplied && (
                    <button
                      type="button"
                      onClick={onOpenMonetization}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      <span>Open Monetization</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onApplyPlaybook(product.id, playbook);
                      setAppliedPlaybookId(playbook.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      wasJustApplied
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {wasJustApplied ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Applied to {product.name}</span>
                      </>
                    ) : (
                      <span>Apply to {product.name}</span>
                    )}
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
