/** Whether this reader gets motion. Mirrors the inline script in Base.astro, which runs before first paint. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tall = matchMedia('(min-height: 560px)');
/** On touch screens the height changes as the browser bars hide, so it is only read on load. */
const tallOnLoad = tall.matches;
const touch = matchMedia('(pointer: coarse)').matches;

export function onModeChange(run: () => void): void {
  reduced.addEventListener('change', run);
  if (!touch) tall.addEventListener('change', run);
}

let webglFailed = false;

export const failWebgl = () => {
  webglFailed = true;
};

export const wantsMotion = () => !webglFailed && !reduced.matches && (touch ? tallOnLoad : tall.matches);
