// Read a color token from globals.css (emitted as a CSS variable by `@theme`) as an
// `rgba(...)` builder, for canvas code that can't use Tailwind classes.
export function tokenRgba(name, fallback = "#8fbf6a") {
  const value =
    (typeof window !== "undefined" &&
      getComputedStyle(document.documentElement).getPropertyValue(name).trim()) ||
    fallback;
  const hex = value.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  const n = parseInt(full, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (alpha) => `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
