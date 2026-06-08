import { useEffect, useState } from "react";
import { MAX_BOOT_MS, runLandingPreload, type LandingBootProgress } from "@/lib/landingBoot";

const INITIAL: LandingBootProgress = {
  progress: 0,
  mountThresholdMet: false,
  preloadReady: false,
};

export function useLandingBoot() {
  const [state, setState] = useState<LandingBootProgress>(INITIAL);

  useEffect(() => {
    let cancelled = false;

    const timeout = window.setTimeout(() => {
      if (cancelled) return;
      setState((prev) => ({
        progress: Math.max(prev.progress, 1),
        mountThresholdMet: true,
        preloadReady: true,
      }));
    }, MAX_BOOT_MS);

    runLandingPreload((next) => {
      if (!cancelled) setState(next);
    })
      .then((final) => {
        if (!cancelled) setState(final);
      })
      .catch(() => {
        if (!cancelled) {
          setState({ progress: 1, mountThresholdMet: true, preloadReady: true });
        }
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, []);

  return state;
}
