import { createContext, useContext, useState, type ReactNode } from 'react';

export type Filters = Partial<{
  q: string; brand: string; model: string; priceMin: string; priceMax: string; yearMin: string; yearMax: string;
  kmMin: string; kmMax: string; fuel: string[]; gearbox: string[]; vehicleType: string[]; department: string;
  sellerType: string; sort: string;
}>;

export function toQuery(f: Filters) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (Array.isArray(v)) { if (v.length) p.set(k, v.join(',')); }
    else if (v) p.set(k, v);
  }
  return p.toString();
}

const FiltersCtx = createContext<{ filters: Filters; setFilters: (f: Filters) => void }>(null!);
export const useFilters = () => useContext(FiltersCtx);
export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<Filters>({ sort: 'recent' });
  return <FiltersCtx.Provider value={{ filters, setFilters }}>{children}</FiltersCtx.Provider>;
}
