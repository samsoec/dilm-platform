import { useEffect, useState } from "react";

export function useScrolled(enabled = true): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const update = () => setScrolled(window.scrollY > 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      setScrolled(false);
    };
  }, [enabled]);

  return enabled && scrolled;
}
