import type { OssPlaybook } from '../data/ossPlaybooks';
import type { ProductLine } from '../types/portfolio';

export function applyPlaybookToProduct(
  product: ProductLine,
  playbook: OssPlaybook,
): ProductLine {
  return {
    ...product,
    monetizationModel: playbook.monetizationModel,
    distributionChannel: playbook.distributionChannel,
    assumptions: {
      ...product.assumptions,
      ...playbook.assumptionsPatch,
    },
    tiers: playbook.tierOverrides.map((override) => ({
      id: override.id,
      name: override.name,
      audience: override.audience,
      monthlyPriceUsd: override.monthlyPriceUsd,
      billingNote: override.billingNote,
      limits: [...override.limits],
    })),
  };
}
