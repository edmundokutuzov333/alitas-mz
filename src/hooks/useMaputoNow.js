import { useEffect, useState } from "react";
import { maputoNow } from "@/lib/hours";

export function useMaputoNow() {
  const [now, setNow] = useState(() => maputoNow());
  useEffect(() => {
    const id = setInterval(() => setNow(maputoNow()), 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}
