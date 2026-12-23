export function formatNaira(n: number): string {
  if (n >= 1_000_000) return `₦${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `₦${Math.round(n / 1000)}k`;
  return `₦${Math.round(n).toLocaleString()}`;
}
export function formatKg(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)} tonnes` : `${Math.round(kg)} kg`;
}
