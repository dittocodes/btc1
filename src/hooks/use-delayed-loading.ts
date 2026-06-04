import { useEffect, useState } from "react";

/** Returns true for `delay` ms after mount — used to show skeletons briefly. */
export function useDelayedLoading(delay = 500) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setLoading(false), delay);
    return () => clearTimeout(id);
  }, [delay]);
  return loading;
}
