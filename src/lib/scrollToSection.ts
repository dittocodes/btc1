/** Fixed navbar offset when scrolling to in-page sections */
export const SECTION_SCROLL_OFFSET = 80;

type LenisLike = {
  scrollTo: (target: number | string | HTMLElement, options?: { offset?: number; duration?: number }) => void;
};

declare global {
  interface Window {
    __btcLenis?: LenisLike;
  }
}

export function scrollToSection(hashOrId: string): boolean {
  const id = hashOrId.replace(/^#/, "");
  const el = document.getElementById(id);
  if (!el) return false;

  const lenis = window.__btcLenis;
  if (lenis) {
    lenis.scrollTo(el, { offset: -SECTION_SCROLL_OFFSET, duration: 1.15 });
    return true;
  }

  const top = el.getBoundingClientRect().top + window.scrollY - SECTION_SCROLL_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  return true;
}
