// Format number with commas
export function formatUGX(value: string | number) {
  if (!value) return "";
  return Number(value).toLocaleString("en-UG");
}

// Strip non-digits and prevent +256
export function sanitizeUGPhone(input: string) {
  return input
    .replace(/\D/g, "")
    .replace(/^256/, "")
    .slice(0, 10);
}
