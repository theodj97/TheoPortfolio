/** Keeps the reader in the same scene when the language changes. */
interface Place {
  scene: string;
  progress: number;
}

let place: Place | null = null;

const scenes = () => [...document.querySelectorAll<HTMLElement>('[data-scene]')];

export function rememberPlace(): void {
  place = null;
  for (const el of scenes()) {
    const box = el.getBoundingClientRect();
    if (box.top <= 1) place = { scene: el.dataset.scene!, progress: -box.top / box.height };
  }
}

export function restorePlace(): void {
  if (!place) return;
  const { scene, progress } = place;
  place = null;
  const el = scenes().find((s) => s.dataset.scene === scene);
  if (!el) return;
  const box = el.getBoundingClientRect();
  window.scrollTo({ top: box.top + window.scrollY + box.height * progress, behavior: 'instant' });
}
