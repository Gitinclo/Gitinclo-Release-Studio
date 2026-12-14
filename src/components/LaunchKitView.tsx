import { useMemo, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import type { ProductLine } from '../types/portfolio';
import {
  calculateUnitEconomics,
  computeReadiness,
  generatePricingMarkdown,
  generatePublicReadmeBlock,
  generateReleaseChecklistMarkdown,
} from '../utils/economics';

interface LaunchKitViewProps {
  product: ProductLine;
}

type KitDoc = 'pricing' | 'checklist' | 'readme' | 'manifest';

export function LaunchKitView({ product }: LaunchKitViewProps) {
  const [activeDoc, setActiveDoc] = useState<KitDoc>('pricing');
  const [copied, setCopied] = useState(false);

  const generated = useMemo(() => {
    const economics = calculateUnitEconomics(product.assumptions);
    const readiness = computeReadiness(product.gates);

    const manifestJson = JSON.stringify(
      {
        product: product.name,
        canonicalRepo: product.canonicalRepo,
        repoUrl: product.repoUrl,
        stage: product.stage,
        monetizationModel: product.monetizationModel,
        license: product.license,
        readiness,
        economics: {
          proSubscribers: economics.proSubscribers,
          totalMrrUsd: economics.totalMrrUsd,
          arrUsd: economics.arrUsd,
          grossMarginPct: economics.grossMarginPct,
          breakEvenProUsers: economics.breakEvenProUsers,
        },
        archiveCandidates: product.aliases
          .filter((a) => a.role === 'archive-candidate')
          .map((a) => a.name),
      },
      null,
      2,
    );

    return {
      pricing: {
        filename: `${product.canonicalRepo}-PRICING.md`,
        content: generatePricingMarkdown(product),
      },
      checklist: {
        filename: `${product.canonicalRepo}-RELEASE_CHECKLIST.md`,
        content: generateReleaseChecklistMarkdown(product),
      },
      readme: {
        filename: `${product.canonicalRepo}-README_SECTION.md`,
        content: generatePublicReadmeBlock(product),
      },
      manifest: {
        filename: `${product.canonicalRepo}-release-manifest.json`,
        content: manifestJson,
      },
    };
  }, [product]);

  const currentFile = generated[activeDoc];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([currentFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-slate-500">
            {product.canonicalRepo} · Export Artifacts
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {product.name} — Public Launch Kit
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Deterministic Markdown specifications and JSON release manifests generated directly from your modeled pricing and readiness gates.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Output</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download {currentFile.filename.endsWith('.json') ? 'JSON' : 'Markdown'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                { id: 'pricing', label: 'PRICING.md' },
                { id: 'checklist', label: 'RELEASE_CHECKLIST.md' },
                { id: 'readme', label: 'README Block' },
                { id: 'manifest', label: 'release-manifest.json' },
              ] as const
            ).map((tab) => {
              const active = activeDoc === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveDoc(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs font-mono text-slate-500">{currentFile.filename}</span>
        </div>

        <pre className="p-5 text-xs font-mono leading-relaxed text-slate-800 overflow-x-auto whitespace-pre-wrap">
          {currentFile.content}
        </pre>
      </div>
    </div>
  );
}
