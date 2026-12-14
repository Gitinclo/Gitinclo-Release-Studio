import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  GitMerge,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type {
  MonetizationModel,
  ProductCategory,
  ProductLine,
  ReleaseStage,
} from '../types/portfolio';
import {
  calculateUnitEconomics,
  computeReadiness,
  formatCompactNumber,
  formatCurrency,
} from '../utils/economics';

interface PortfolioViewProps {
  products: ProductLine[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onNavigateTab: (tab: 'monetization' | 'gates' | 'launch-kit') => void;
  onUpdateStage: (productId: string, stage: ReleaseStage) => void;
  onAddProduct: (product: ProductLine) => void;
  addModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAddModal: () => void;
}

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Utilities & Mobile',
  'AI & MLOps',
  'Media & XR',
  'Games & Worlds',
  'Developer Tools',
];

const STAGES: Array<'All' | ReleaseStage> = [
  'All',
  'Release Candidate',
  'Hardening',
  'Consolidating',
  'Draft',
];

export function PortfolioView({
  products,
  selectedProductId,
  onSelectProduct,
  onNavigateTab,
  onUpdateStage,
  onAddProduct,
  addModalOpen,
  onCloseAddModal,
  onOpenAddModal,
}: PortfolioViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ProductCategory>('All');
  const [stageFilter, setStageFilter] = useState<'All' | ReleaseStage>('All');

  // Add repository modal form state
  const [newName, setNewName] = useState('');
  const [newRepo, setNewRepo] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<ProductCategory>('Developer Tools');
  const [newModel, setNewModel] = useState<MonetizationModel>('Open-Core Freemium');
  const [newStack, setNewStack] = useState('TypeScript · React · Vite');
  const [newLicense, setNewLicense] = useState('Apache-2.0');
  const [formError, setFormError] = useState<string | null>(null);

  const portfolioStats = useMemo(() => {
    const totalAliases = products.reduce((acc, p) => acc + p.aliases.length, 0);
    const duplicatesToArchive = products.reduce(
      (acc, p) => acc + p.aliases.filter((a) => a.role === 'archive-candidate').length,
      0,
    );
    const totalMrr = products.reduce(
      (acc, p) => acc + calculateUnitEconomics(p.assumptions).totalMrrUsd,
      0,
    );
    const readyCount = products.filter((p) => computeReadiness(p.gates).canPublish).length;
    return {
      canonicalCount: products.length,
      totalAliases,
      duplicatesToArchive,
      totalMrr,
      readyCount,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) {
        return false;
      }
      if (stageFilter !== 'All' && p.stage !== stageFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      const inAliases = p.aliases.some((a) => a.name.toLowerCase().includes(q));
      return (
        p.name.toLowerCase().includes(q) ||
        p.canonicalRepo.toLowerCase().includes(q) ||
        p.stack.toLowerCase().includes(q) ||
        inAliases
      );
    });
  }, [products, searchQuery, categoryFilter, stageFilter]);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0];

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const trimmedRepo = newRepo.trim();
    const trimmedUrl = newUrl.trim() || `https://github.com/Gitinclo/${trimmedRepo}`;

    if (!trimmedName || !trimmedRepo) {
      setFormError('Product name and repository slug are required.');
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setFormError('Repository URL must use https:// or http://.');
        return;
      }
    } catch {
      setFormError('Enter a valid repository URL.');
      return;
    }

    const id = `${trimmedRepo.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    const created: ProductLine = {
      id,
      name: trimmedName,
      canonicalRepo: trimmedRepo,
      repoUrl: trimmedUrl,
      category: newCategory,
      stack: newStack.trim() || 'TypeScript',
      license: newLicense.trim() || 'Apache-2.0',
      stage: 'Draft',
      monetizationModel: newModel,
      distributionChannel: 'GitHub Releases & SaaS Web App',
      summary: `Public release and monetization plan for ${trimmedName} (${trimmedRepo}).`,
      aliases: [
        {
          name: trimmedRepo,
          url: trimmedUrl,
          role: 'canonical',
          note: 'Added via Release Studio workspace.',
        },
      ],
      tiers: [
        {
          id: 'community',
          name: `${trimmedName} Core`,
          audience: 'For individual adopters',
          monthlyPriceUsd: 0,
          billingNote: `${newLicense.trim() || 'Apache-2.0'} free edition`,
          limits: ['Self-hosted local execution', 'Core repository features', 'Community issue support'],
        },
        {
          id: 'pro',
          name: `${trimmedName} Pro`,
          audience: 'For active professionals',
          monthlyPriceUsd: 15,
          billingNote: 'Monthly subscription · 20% off annual',
          limits: ['Managed cloud sync & backups', 'Priority updates & templates', 'Commercial usage license'],
        },
        {
          id: 'enterprise',
          name: `${trimmedName} Team`,
          audience: 'For organizations',
          monthlyPriceUsd: 59,
          billingNote: 'Per team seat / month',
          limits: ['SSO & role-based permissions', 'Audit export & SLA', 'Dedicated onboarding support'],
        },
      ],
      assumptions: {
        monthlyActiveUsers: 2500,
        paidConversionPct: 3.0,
        proMonthlyUsd: 15,
        annualDiscountPct: 20,
        annualMixPct: 30,
        enterpriseSeats: 2,
        enterpriseSeatUsd: 59,
        cogsPerActiveUserUsd: 0.05,
        paymentFeePct: 2.9,
        fixedMonthlyOpsUsd: 100,
        monthlyGrowthPct: 6,
      },
      gates: [
        {
          id: `${id}-secrets`,
          category: 'Security & Privacy',
          title: 'Secret scan & .env.example verification',
          detail: 'Verify zero live keys, tokens, or credentials in repository history.',
          severity: 'blocker',
          status: 'pending',
        },
        {
          id: `${id}-license`,
          category: 'Billing & Legal',
          title: 'Add LICENSE & billing terms',
          detail: 'Publish explicit open-source license and commercial terms in root.',
          severity: 'blocker',
          status: 'pending',
        },
        {
          id: `${id}-build`,
          category: 'Build & CI/CD',
          title: 'Verify lint, tests & clean production build',
          detail: 'Run clean build and document exact CLI commands in README.md.',
          severity: 'blocker',
          status: 'pending',
        },
      ],
      releaseNotes: `Initial release plan for ${trimmedName}.`,
    };

    onAddProduct(created);
    onSelectProduct(created.id);
    setNewName('');
    setNewRepo('');
    setNewUrl('');
    setFormError(null);
    onCloseAddModal();
  };

  const selectedReadiness = selectedProduct ? computeReadiness(selectedProduct.gates) : null;
  const selectedEconomics = selectedProduct
    ? calculateUnitEconomics(selectedProduct.assumptions)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
            Portfolio Consolidation &amp; Release Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Consolidate duplicate Gitinclo repositories into canonical product lines, model pricing, and verify public release gates.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Repository</span>
        </button>
      </div>

      {/* 4-column executive KPI strip */}
      <section aria-label="Portfolio summary metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Canonical Products</div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {portfolioStats.canonicalCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            From {portfolioStats.totalAliases} linked repositories
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Duplicate Repos to Archive</div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-amber-700">
            {portfolioStats.duplicatesToArchive}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Consolidation queue before public push
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Modeled Portfolio MRR</div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {formatCurrency(portfolioStats.totalMrr)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            ARR {formatCurrency(portfolioStats.totalMrr * 12)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Release-Ready Products</div>
          <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {portfolioStats.readyCount} / {portfolioStats.canonicalCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            All blocker gates passed
          </div>
        </div>
      </section>

      {/* Filter bar + Data Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="portfolio-search" className="sr-only">
              Search repositories or stacks
            </label>
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="portfolio-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product, repo slug, alias, or stack..."
              className="w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | ProductCategory)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <label htmlFor="stage-filter" className="sr-only">
              Filter by release stage
            </label>
            <select
              id="stage-filter"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as 'All' | ReleaseStage)}
              className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-blue-700 focus:outline-none"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Stages' : st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-900">No matching repositories found</p>
            <p className="mt-1 text-xs text-slate-500">
              Clear your search filter or add a new repository to track.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
                setStageFilter('All');
              }}
              className="mt-4 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Product &amp; Canonical Repo</th>
                  <th className="py-2.5 px-3">Monetization</th>
                  <th className="py-2.5 px-3">Stage</th>
                  <th className="py-2.5 px-3 text-right">Repos</th>
                  <th className="py-2.5 px-3 text-right">Modeled MRR</th>
                  <th className="py-2.5 px-4 text-right">Readiness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredProducts.map((product) => {
                  const isSelected = product.id === selectedProduct?.id;
                  const econ = calculateUnitEconomics(product.assumptions);
                  const readiness = computeReadiness(product.gates);
                  const dupCount = product.aliases.filter(
                    (a) => a.role === 'archive-candidate',
                  ).length;

                  return (
                    <tr
                      key={product.id}
                      onClick={() => onSelectProduct(product.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectProduct(product.id);
                            }}
                            className="font-semibold text-slate-900 hover:text-blue-700 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-700"
                          >
                            {product.name}
                          </button>
                          <span
                            title={product.canonicalRepo}
                            className="text-xs font-mono text-slate-500 truncate max-w-[220px]"
                          >
                            {product.canonicalRepo}
                          </span>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          <span>{product.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{product.license}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-700 whitespace-nowrap">
                        {product.monetizationModel}
                      </td>
                      <td className="py-2.5 px-3 text-xs whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            product.stage === 'Release Candidate'
                              ? 'text-emerald-700'
                              : product.stage === 'Consolidating'
                                ? 'text-amber-700'
                                : 'text-slate-700'
                          }`}
                        >
                          {product.stage}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                        {product.aliases.length}
                        {dupCount > 0 && (
                          <span className="ml-1 text-amber-700">({dupCount} dup)</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs font-medium text-slate-900">
                        {formatCurrency(econ.totalMrrUsd)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums text-xs">
                        <span
                          className={`inline-flex items-center justify-end gap-1 font-medium ${
                            readiness.canPublish
                              ? 'text-emerald-700'
                              : readiness.blockedCount > 0
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {readiness.canPublish ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5" />
                          )}
                          <span>{readiness.readinessPct}%</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Selected Product Detail & Consolidation Inspector */}
      {selectedProduct && selectedReadiness && selectedEconomics && (
        <section
          aria-label="Selected product consolidation detail"
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-5"
        >
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="space-y-1 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono">{selectedProduct.canonicalRepo}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProduct.stack}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={selectedProduct.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-blue-700 hover:underline font-medium"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{selectedProduct.name}</h2>
              <p className="text-sm text-slate-600">{selectedProduct.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <label htmlFor="detail-stage-select" className="sr-only">
                Release stage
              </label>
              <select
                id="detail-stage-select"
                value={selectedProduct.stage}
                onChange={(e) =>
                  onUpdateStage(selectedProduct.id, e.target.value as ReleaseStage)
                }
                className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-700 focus:outline-none"
              >
                <option value="Release Candidate">Release Candidate</option>
                <option value="Hardening">Hardening</option>
                <option value="Consolidating">Consolidating</option>
                <option value="Draft">Draft</option>
              </select>

              <button
                type="button"
                onClick={() => onNavigateTab('monetization')}
                className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                Model Pricing ({formatCurrency(selectedEconomics.totalMrrUsd)}/mo)
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('gates')}
                className="rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                Review Release Gates ({selectedReadiness.passedCount}/{selectedReadiness.totalApplicable})
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <GitMerge className="h-4 w-4 text-slate-500" />
                <span>Repository Consolidation Map ({selectedProduct.aliases.length})</span>
              </div>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {formatCompactNumber(selectedProduct.assumptions.monthlyActiveUsers)} est. MAU
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-medium">
                    <th className="py-2 px-3">Repository Name</th>
                    <th className="py-2 px-3">Action</th>
                    <th className="py-2 px-3">Engineering Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedProduct.aliases.map((alias) => (
                    <tr key={alias.name}>
                      <td className="py-2 px-3 font-mono text-slate-900">{alias.name}</td>
                      <td className="py-2 px-3 whitespace-nowrap">
                        {alias.role === 'canonical' ? (
                          <span className="font-medium text-emerald-700">Keep Canonical</span>
                        ) : (
                          <span className="font-medium text-amber-700">Merge &amp; Archive</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-slate-600">{alias.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Add Repository Modal */}
      {addModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-repo-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
        >
          <div className="w-full max-w-lg rounded-lg bg-white border border-slate-200 p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h2 id="add-repo-title" className="text-base font-bold text-slate-900">
                Add Repository to Portfolio
              </h2>
              <button
                type="button"
                onClick={onCloseAddModal}
                aria-label="Close modal"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="mt-4 space-y-4">
              {formError && (
                <div
                  role="alert"
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-prod-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name
                  </label>
                  <input
                    id="new-prod-name"
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., PulseNet Desktop"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-repo-slug" className="block text-xs font-medium text-slate-700 mb-1">
                    Repository Slug
                  </label>
                  <input
                    id="new-repo-slug"
                    type="text"
                    value={newRepo}
                    onChange={(e) => setNewRepo(e.target.value)}
                    placeholder="e.g., Speed-test-cli"
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-repo-url" className="block text-xs font-medium text-slate-700 mb-1">
                  Repository URL (optional)
                </label>
                <input
                  id="new-repo-url"
                  type="url"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://github.com/Gitinclo/Speed-test-cli"
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-prod-cat" className="block text-xs font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    id="new-prod-cat"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="new-prod-model" className="block text-xs font-medium text-slate-700 mb-1">
                    Monetization Model
                  </label>
                  <select
                    id="new-prod-model"
                    value={newModel}
                    onChange={(e) => setNewModel(e.target.value as MonetizationModel)}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  >
                    <option value="Open-Core Freemium">Open-Core Freemium</option>
                    <option value="Consumer Subscription">Consumer Subscription</option>
                    <option value="Usage-Based Cloud">Usage-Based Cloud</option>
                    <option value="Dual-License Enterprise">Dual-License Enterprise</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-prod-stack" className="block text-xs font-medium text-slate-700 mb-1">
                    Tech Stack
                  </label>
                  <input
                    id="new-prod-stack"
                    type="text"
                    value={newStack}
                    onChange={(e) => setNewStack(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-prod-license" className="block text-xs font-medium text-slate-700 mb-1">
                    License Strategy
                  </label>
                  <input
                    id="new-prod-license"
                    type="text"
                    value={newLicense}
                    onChange={(e) => setNewLicense(e.target.value)}
                    className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onCloseAddModal}
                  className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  Save Repository
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
