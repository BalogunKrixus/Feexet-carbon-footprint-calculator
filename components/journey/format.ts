/** Weights are always whole kilograms, so anyone can add the parts up and reach the total. */
export const formatKg = (kg: number): string => `${Math.round(kg).toLocaleString("en-NG")}\u00a0kg`;
