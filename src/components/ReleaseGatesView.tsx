import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Plus, ShieldAlert } from 'lucide-react';
import type {
  GateCategory,
  GateSeverity,
  GateStatus,
  ProductLine,
  ReleaseGate,
} from '../types/portfolio';
import { computeReadiness } from '../utils/economics';

interface ReleaseGatesViewProps {
  product: ProductLine;
  onUpdateGateStatus: (productId: string, gateId: string, status: GateStatus) => void;
  onAddGate: (productId: string, gate: ReleaseGate) => void;
  onUpdateReleaseNotes: (productId: string, notes: string) => void;
}

const CATEGORIES: Array<'All' | GateCategory> = [
  'All',
  'Security & Privacy',
  'Billing & Legal',
  'Build & CI/CD',
  'Distribution & Docs',
];

const STATUS_OPTIONS: Array<{ value: GateStatus; label: string }> = [
  { value: 'passed', label: 'Passed' },
  { value: 'pending', label: 'Pending' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'na', label: 'N/A' },
];

export function ReleaseGatesView({
  product,
  onUpdateGateStatus,
  onAddGate,
  onUpdateReleaseNotes,
}: ReleaseGatesViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'All' | GateCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | GateStatus>('all');
  const [gateTitle, setGateTitle] = useState('');
  const [gateDetail, setGateDetail] = useState('');
  const [gateCategory, setGateCategory] = useState<GateCategory>('Security & Privacy');
  const [gateSeverity, setGateSeverity] = useState<GateSeverity>('blocker');
  const [gateError, setGateError] = useState<string | null>(null);

  const summary = useMemo(() => computeReadiness(product.gates), [product.gates]);

  const filteredGates = useMemo(() => {
    return product.gates.filter((g) => {
      if (categoryFilter !== 'All' && g.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'all' && g.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [product.gates, categoryFilter, statusFilter]);

  const handleCreateGate = (e: React.FormEvent) => {
    e.preventDefault();
    const title = gateTitle.trim();
    const detail = gateDetail.trim();
    if (!title || !detail) {
      setGateError('Provide both a gate title and verification detail.');
      return;
    }
    onAddGate(product.id, {
      id: `gate-${Date.now()}`,
      category: gateCategory,
      title,
      detail,
      severity: gateSeverity,
      status: 'pending',
    });
    setGateTitle('');
    setGateDetail('');
    setGateError(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-slate-500">
            {product.canonicalRepo} · {product.distributionChannel}
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {product.name} — Public Release Gates
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Verify security, billing acknowledgement, privacy redaction, and build hygiene before switching repositories public.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs text-slate-500">Readiness</div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900">
              {summary.readinessPct}%
            </div>
          </div>
          <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
          <div>
            <div className="text-xs text-slate-500">Publish Status</div>
            {summary.canPublish ? (
              <div className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>Eligible for Public Release</span>
              </div>
            ) : (
              <div className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                <ShieldAlert className="h-4 w-4" />
                <span>{summary.blockerPendingCount} Blocker(s) Open</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white border border-slate-200 rounded-lg p-3">
        <div className="flex flex-wrap items-center gap-1">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="gate-status-filter" className="text-xs text-slate-500">
            Status:
          </label>
          <select
            id="gate-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | GateStatus)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-700 focus:outline-none"
          >
            <option value="all">All ({product.gates.length})</option>
            <option value="pending">Pending ({summary.pendingCount})</option>
            <option value="blocked">Blocked ({summary.blockedCount})</option>
            <option value="passed">Passed ({summary.passedCount})</option>
            <option value="na">N/A</option>
          </select>
        </div>
      </div>

      {/* Gates Checklist */}
      <section className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        {filteredGates.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No gates match the selected category and status filter.
          </div>
        ) : (
          filteredGates.map((gate) => (
            <div
              key={gate.id}
              className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-medium text-slate-500">{gate.category}</span>
                  <span aria-hidden="true">·</span>
                  {gate.severity === 'blocker' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                      <AlertTriangle className="h-3 w-3" />
                      <span>Release Blocker</span>
                    </span>
                  ) : (
                    <span className="font-medium text-slate-600">Recommended</span>
                  )}
                </div>
                <h2 className="text-sm font-semibold text-slate-900">{gate.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{gate.detail}</p>
              </div>

              <div
                role="group"
                aria-label={`Status for ${gate.title}`}
                className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start lg:self-center shrink-0"
              >
                {STATUS_OPTIONS.map((opt) => {
                  const active = gate.status === opt.value;
                  let activeClass = 'bg-white text-slate-900 shadow-xs';
                  if (active && opt.value === 'passed') {
                    activeClass = 'bg-emerald-600 text-white';
                  } else if (active && opt.value === 'blocked') {
                    activeClass = 'bg-red-600 text-white';
                  } else if (active && opt.value === 'pending') {
                    activeClass = 'bg-amber-600 text-white';
                  }

                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateGateStatus(product.id, gate.id, opt.value)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active ? activeClass : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </section>

      {/* Bottom Grid: Add Custom Gate + Release Strategy Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            Add Custom Release Gate
          </h2>
          <form onSubmit={handleCreateGate} className="space-y-3">
            {gateError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                {gateError}
              </div>
            )}

            <div>
              <label htmlFor="gate-title-input" className="block text-xs font-medium text-slate-700 mb-1">
                Gate Title
              </label>
              <input
                id="gate-title-input"
                type="text"
                value={gateTitle}
                onChange={(e) => setGateTitle(e.target.value)}
                placeholder="e.g., Verify Play Console Data Safety form"
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="gate-cat-input" className="block text-xs font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  id="gate-cat-input"
                  value={gateCategory}
                  onChange={(e) => setGateCategory(e.target.value as GateCategory)}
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
                <label htmlFor="gate-sev-input" className="block text-xs font-medium text-slate-700 mb-1">
                  Severity
                </label>
                <select
                  id="gate-sev-input"
                  value={gateSeverity}
                  onChange={(e) => setGateSeverity(e.target.value as GateSeverity)}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
                >
                  <option value="blocker">Release Blocker</option>
                  <option value="recommended">Recommended</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="gate-detail-input" className="block text-xs font-medium text-slate-700 mb-1">
                Verification Criteria
              </label>
              <textarea
                id="gate-detail-input"
                rows={2}
                value={gateDetail}
                onChange={(e) => setGateDetail(e.target.value)}
                placeholder="Exact evidence or command required to mark this gate passed..."
                className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-700 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Gate</span>
            </button>
          </form>
        </section>

        <section className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col">
          <label htmlFor="release-notes-editor" className="text-base font-semibold text-slate-900 mb-1">
            Release Strategy &amp; Go-To-Market Notes
          </label>
          <p className="text-xs text-slate-500 mb-3">
            Included verbatim in exported RELEASE_CHECKLIST.md and release manifests.
          </p>
          <textarea
            id="release-notes-editor"
            rows={7}
            value={product.releaseNotes}
            onChange={(e) => onUpdateReleaseNotes(product.id, e.target.value)}
            className="flex-1 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm text-slate-900 leading-relaxed focus:border-blue-700 focus:outline-none"
          />
        </section>
      </div>
    </div>
  );
}
