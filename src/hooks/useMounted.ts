import { useEffect, useState } from "react";

export function useMounted<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
) {
  const [mounted, setMounted] = useState<T | null>(null);

  useEffect(() => {
    if (ref.current) {
      setMounted(ref.current);
    }
  }, [ref]);

  return { mounted };
}
