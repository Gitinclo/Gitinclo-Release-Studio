import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { LaunchKitView } from './components/LaunchKitView';
import { MonetizationView } from './components/MonetizationView';
import { PlaybooksView } from './components/PlaybooksView';
import { PortfolioView } from './components/PortfolioView';
import { ReleaseGatesView } from './components/ReleaseGatesView';
import { Sidebar, type WorkspaceTab } from './components/Sidebar';
import type { OssPlaybook } from './data/ossPlaybooks';
import type {
  GateStatus,
  MonetizationModel,
  PricingAssumptions,
  ProductLine,
  ReleaseGate,
  ReleaseStage,
} from './types/portfolio';
import { applyPlaybookToProduct } from './utils/playbooks';
import { loadPortfolio, resetPortfolioStorage, savePortfolio } from './utils/storage';

const TAB_LABELS: Record<WorkspaceTab, string> = {
  portfolio: 'Portfolio',
  monetization: 'Monetization',
  playbooks: 'Playbooks',
  gates: 'Release Gates',
  'launch-kit': 'Launch Kit',
};

export default function App() {
  const [products, setProducts] = useState<ProductLine[]>(() => loadPortfolio());
  const [selectedProductId, setSelectedProductId] = useState<string>(() => {
    const initial = loadPortfolio();
    return initial[0]?.id ?? 'pulsenet-speed-test';
  });
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (
        tabParam === 'portfolio' ||
        tabParam === 'monetization' ||
        tabParam === 'playbooks' ||
        tabParam === 'gates' ||
        tabParam === 'launch-kit'
      ) {
        return tabParam;
      }
    }
    return 'portfolio';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  useEffect(() => {
    savePortfolio(products);
  }, [products]);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) ?? products[0];

  const handleUpdateStage = (productId: string, stage: ReleaseStage) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stage } : p)),
    );
  };

  const handleUpdateAssumptions = (
    productId: string,
    assumptions: PricingAssumptions,
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, assumptions } : p)),
    );
  };

  const handleUpdateModel = (productId: string, monetizationModel: MonetizationModel) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, monetizationModel } : p)),
    );
  };

  const handleUpdateTierLimit = (
    productId: string,
    tierId: 'community' | 'pro' | 'enterprise',
    limits: string[],
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              tiers: p.tiers.map((t) => (t.id === tierId ? { ...t, limits } : t)),
            }
          : p,
      ),
    );
  };

  const handleUpdateGateStatus = (
    productId: string,
    gateId: string,
    status: GateStatus,
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              gates: p.gates.map((g) => (g.id === gateId ? { ...g, status } : g)),
            }
          : p,
      ),
    );
  };

  const handleAddGate = (productId: string, gate: ReleaseGate) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, gates: [gate, ...p.gates] } : p,
      ),
    );
  };

  const handleUpdateReleaseNotes = (productId: string, releaseNotes: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, releaseNotes } : p)),
    );
  };

  const handleAddProduct = (product: ProductLine) => {
    setProducts((prev) => [product, ...prev]);
  };

  const handleResetDefaults = () => {
    const fresh = resetPortfolioStorage();
    setProducts(fresh);
    setSelectedProductId(fresh[0]?.id ?? 'pulsenet-speed-test');
  };

  const handleApplyPlaybook = (productId: string, playbook: OssPlaybook) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? applyPlaybookToProduct(p, playbook) : p)),
    );
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        products={products}
        selectedProductId={selectedProduct?.id ?? ''}
        onSelectProduct={setSelectedProductId}
        onResetDefaults={handleResetDefaults}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar strictly matching SaaS breadcrumb + primary action contract */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">Gitinclo</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
              <span className="font-medium text-slate-700 truncate">
                {selectedProduct?.name ?? 'Portfolio'}
              </span>
              <span className="text-slate-300" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 whitespace-nowrap">
                {TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('launch-kit')}
              className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-700"
            >
              Export Launch Kit
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'portfolio' && (
            <PortfolioView
              products={products}
              selectedProductId={selectedProduct?.id ?? ''}
              onSelectProduct={setSelectedProductId}
              onNavigateTab={setActiveTab}
              onUpdateStage={handleUpdateStage}
              onAddProduct={handleAddProduct}
              addModalOpen={addModalOpen}
              onCloseAddModal={() => setAddModalOpen(false)}
              onOpenAddModal={() => setAddModalOpen(true)}
            />
          )}

          {activeTab === 'monetization' && selectedProduct && (
            <MonetizationView
              product={selectedProduct}
              onUpdateAssumptions={handleUpdateAssumptions}
              onUpdateModel={handleUpdateModel}
              onUpdateTierLimit={handleUpdateTierLimit}
            />
          )}

          {activeTab === 'playbooks' && selectedProduct && (
            <PlaybooksView
              product={selectedProduct}
              onApplyPlaybook={handleApplyPlaybook}
              onOpenMonetization={() => setActiveTab('monetization')}
            />
          )}

          {activeTab === 'gates' && selectedProduct && (
            <ReleaseGatesView
              product={selectedProduct}
              onUpdateGateStatus={handleUpdateGateStatus}
              onAddGate={handleAddGate}
              onUpdateReleaseNotes={handleUpdateReleaseNotes}
            />
          )}

          {activeTab === 'launch-kit' && selectedProduct && (
            <LaunchKitView product={selectedProduct} />
          )}
        </main>
      </div>
    </div>
  );
}
