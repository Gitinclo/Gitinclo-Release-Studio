import {
  BookOpen,
  CheckSquare,
  DollarSign,
  FileText,
  FolderGit2,
  RotateCcw,
  X,
} from 'lucide-react';
import type { ProductLine } from '../types/portfolio';
import { computeReadiness } from '../utils/economics';

export type WorkspaceTab = 'portfolio' | 'monetization' | 'playbooks' | 'gates' | 'launch-kit';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  products: ProductLine[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onResetDefaults: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: WorkspaceTab; label: string; icon: typeof FolderGit2 }> = [
  { id: 'portfolio', label: 'Portfolio', icon: FolderGit2 },
  { id: 'monetization', label: 'Monetization', icon: DollarSign },
  { id: 'playbooks', label: 'Playbooks', icon: BookOpen },
  { id: 'gates', label: 'Release Gates', icon: CheckSquare },
  { id: 'launch-kit', label: 'Launch Kit', icon: FileText },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  products,
  selectedProductId,
  onSelectProduct,
  onResetDefaults,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200">
        <a
          href="#portfolio"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('portfolio');
            onCloseMobile();
          }}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Gitinclo Studio
        </a>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 py-4 border-b border-slate-200">
        <label
          htmlFor="sidebar-product-select"
          className="block text-xs font-medium text-slate-500 mb-1.5"
        >
          Active Product Line
        </label>
        <select
          id="sidebar-product-select"
          value={selectedProductId}
          onChange={(e) => onSelectProduct(e.target.value)}
          className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2 text-sm font-medium text-slate-900 focus:border-blue-700 focus:bg-white focus:outline-none"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.canonicalRepo})
            </option>
          ))}
        </select>
      </div>

      <nav aria-label="Primary workspace navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                onCloseMobile();
              }}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700 ${
                active
                  ? 'bg-blue-50 text-blue-800'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-5 mt-5 border-t border-slate-200">
          <div className="px-3 pb-2 text-xs font-medium text-slate-500">
            Quick Readiness
          </div>
          <div className="space-y-1">
            {products.slice(0, 6).map((p) => {
              const summary = computeReadiness(p.gates);
              const selected = p.id === selectedProductId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(p.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-xs transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                    selected
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate pr-2">{p.name}</span>
                  <span className="font-mono tabular-nums text-slate-500 shrink-0">
                    {summary.readinessPct}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onResetDefaults}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Portfolio Data</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">{sidebarBody}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarBody}</div>
        </div>
      )}
    </>
  );
}
