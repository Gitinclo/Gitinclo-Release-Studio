import { INITIAL_PORTFOLIO } from '../data/gitincloPortfolio';
import type { ProductLine } from '../types/portfolio';

const STORAGE_KEY = 'gitinclo_release_studio_v1';

export function loadPortfolio(): ProductLine[] {
  if (typeof window === 'undefined') {
    return INITIAL_PORTFOLIO;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_PORTFOLIO;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_PORTFOLIO;
    }
    return parsed as ProductLine[];
  } catch {
    return INITIAL_PORTFOLIO;
  }
}

export function savePortfolio(products: ProductLine[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch {
    // Ignore quota or storage restriction failures cleanly
  }
}

export function resetPortfolioStorage(): ProductLine[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  }
  return INITIAL_PORTFOLIO;
}
