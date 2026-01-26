export function formatPrice(value: number) {
  // value is in smallest unit (e.g., pence)
  return (value / 100).toFixed(2);
}
