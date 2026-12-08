export const euro = (n: number) => n.toLocaleString("fr-FR") + " €";
export const km = (n: number) => n.toLocaleString("fr-FR") + " km";
export const ago = (d: Date | string) => {
  const s = (Date.now() - new Date(d).getTime()) / 1000;
  if (s < 3600) return `il y a ${Math.max(1, Math.floor(s / 60))} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  const days = Math.floor(s / 86400);
  return days === 1 ? "hier" : `il y a ${days} jours`;
};
