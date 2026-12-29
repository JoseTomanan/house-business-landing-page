export function phoneLink(prefix: string, number: string) {
  const digits = number.replace(/[\s()-]/g, "").replace(/^\+/, "");
  return /^\d+$/.test(digits) ? prefix + digits : undefined;
}
