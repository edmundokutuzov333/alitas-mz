import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { setSfxEnabled, spark } from "@/lib/sfx";

const SoundContext = createContext({ enabled: false, toggle: () => {} });

export function SoundProvider({ children }) {
  const [enabled, setEnabled] = useState(false);
  const toggle = useCallback(() => setEnabled((v) => !v), []);

  useEffect(() => {
    setSfxEnabled(enabled);
    if (enabled) spark();
  }, [enabled]);

  const value = useMemo(() => ({ enabled, toggle }), [enabled, toggle]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export const useSound = () => useContext(SoundContext);
