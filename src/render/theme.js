/** Canvas colors come from the CSS custom properties in css/styles.css. */
const TOKENS = {
  pcb: '--pcb', grid: '--grid', panel: '--panel', fg: '--fg', mut: '--mut',
  line: '--line', acc: '--acc', c0: '--c0', c1: '--c1', cx: '--cx',
};

/** Read the palette once (not every frame). */
export function readTheme(el = document.documentElement) {
  const style = getComputedStyle(el);
  return Object.fromEntries(
    Object.entries(TOKENS).map(([key, prop]) => [key, style.getPropertyValue(prop).trim()]),
  );
}

/** Signal colors: blue = 0, green = 1, red = X. */
export const signalColor = (theme, v) => (v === 1 ? theme.c1 : v === 0 ? theme.c0 : theme.cx);
