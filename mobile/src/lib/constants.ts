export const APP_NAME = "Ezy-d Auto";

export const FUELS = [
  { value: "essence", label: "Essence" },
  { value: "diesel", label: "Diesel" },
  { value: "hybride", label: "Hybride" },
  { value: "hybride_rechargeable", label: "Hybride rechargeable" },
  { value: "electrique", label: "Électrique" },
  { value: "gpl", label: "GPL" },
  { value: "autre", label: "Autre" },
] as const;

export const GEARBOXES = [
  { value: "manuelle", label: "Manuelle" },
  { value: "automatique", label: "Automatique" },
] as const;

export const VEHICLE_TYPES = [
  { value: "citadine", label: "Citadine" },
  { value: "berline", label: "Berline" },
  { value: "break", label: "Break" },
  { value: "suv", label: "4x4, SUV, Crossover" },
  { value: "coupe", label: "Coupé" },
  { value: "cabriolet", label: "Cabriolet" },
  { value: "monospace", label: "Monospace" },
  { value: "utilitaire", label: "Utilitaire" },
] as const;

export const CRITAIR = ["0", "1", "2", "3", "4", "5", "non_classe"] as const;

export const SORTS = [
  { value: "recent", label: "Plus récentes" },
  { value: "price_asc", label: "Prix croissant" },
  { value: "price_desc", label: "Prix décroissant" },
  { value: "km_asc", label: "Kilométrage croissant" },
  { value: "year_desc", label: "Année la plus récente" },
] as const;

export const BRANDS: Record<string, string[]> = {
  Renault: ["Clio", "Captur", "Mégane", "Twingo", "Scénic", "Austral", "Kangoo", "Zoé", "Arkana"],
  Peugeot: ["208", "2008", "308", "3008", "5008", "508", "Partner", "Rifter"],
  Citroën: ["C3", "C3 Aircross", "C4", "C5 Aircross", "Berlingo", "C1"],
  Volkswagen: ["Golf", "Polo", "T-Roc", "Tiguan", "Passat", "ID.3", "Touran"],
  Toyota: ["Yaris", "Yaris Cross", "C-HR", "Corolla", "RAV4", "Aygo X"],
  Dacia: ["Sandero", "Duster", "Jogger", "Spring", "Logan"],
  BMW: ["Série 1", "Série 3", "Série 5", "X1", "X3", "X5", "i4"],
  Mercedes: ["Classe A", "Classe C", "Classe E", "GLA", "GLC", "Vito"],
  Audi: ["A1", "A3", "A4", "A6", "Q2", "Q3", "Q5"],
  Ford: ["Fiesta", "Focus", "Puma", "Kuga", "Transit"],
  Fiat: ["500", "Panda", "Tipo", "500X", "Doblo"],
  Tesla: ["Model 3", "Model Y", "Model S", "Model X"],
  Opel: ["Corsa", "Astra", "Mokka", "Grandland"],
  Nissan: ["Micra", "Juke", "Qashqai", "Leaf"],
  Kia: ["Picanto", "Ceed", "Niro", "Sportage", "EV6"],
  Hyundai: ["i10", "i20", "i30", "Kona", "Tucson"],
  Skoda: ["Fabia", "Octavia", "Kamiq", "Karoq", "Kodiaq"],
  Seat: ["Ibiza", "Leon", "Arona", "Ateca"],
  MINI: ["Cooper", "Countryman", "Clubman"],
  Volvo: ["XC40", "XC60", "XC90", "V60"],
};

export const labelOf = (list: readonly { value: string; label: string }[], v?: string | null) =>
  list.find((x) => x.value === v)?.label ?? v ?? "";
