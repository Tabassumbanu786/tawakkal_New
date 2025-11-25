import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Brand } from "@/hooks/useBrands";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function expandBrandIds(
  selectedBrandIds: string[] | undefined,
  allBrands: Brand[]
): string[] | undefined {
  if (!selectedBrandIds || selectedBrandIds.length === 0) {
    return selectedBrandIds;
  }

  const expandedIds = new Set<string>();

  selectedBrandIds.forEach((brandId) => {
    // Add the selected brand itself
    expandedIds.add(brandId);

    // Find and add all child brands
    const childBrands = allBrands.filter((b) => b.parent_id === brandId);
    childBrands.forEach((child) => expandedIds.add(child.id));
  });

  return Array.from(expandedIds);
}
