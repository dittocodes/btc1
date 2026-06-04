import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollToSection } from "@/lib/scrollToSection";

/** Reset scroll on route change; honor hash anchors on the landing page. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      // Landing content mounts after IntroLoader — Index also scrolls when ready
      const run = () => scrollToSection(hash);
      run();
      const t = window.setTimeout(run, 400);
      const t2 = window.setTimeout(run, 1200);
      return () => {
        window.clearTimeout(t);
        window.clearTimeout(t2);
      };
    }

    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, hash]);

  return null;
}
