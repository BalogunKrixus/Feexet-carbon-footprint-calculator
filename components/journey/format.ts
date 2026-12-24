export function formatKg(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)} tonnes` : `${Math.round(kg)} kg`;
}
