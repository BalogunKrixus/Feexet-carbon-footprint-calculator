/** How far chance alone could move a percentage, 19 times in 20. It says nothing about who chose to take part.
 * The four added answers (Agresti and Coull) stop a small group from claiming to be certain at 0% or 100%. */
export const margin = (p: number, n: number) => { const m = n + 4, q = (p * n + 2) / m; return 1.96 * Math.sqrt((q * (1 - q)) / m); };
