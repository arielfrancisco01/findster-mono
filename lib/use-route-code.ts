"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Código no fim do caminho. Na exportação estática só existe a página modelo,
 * por isso lê-se depois de montar (ver public/.htaccess).
 */
export function useRouteCode() {
  const pathname = usePathname();
  const [code, setCode] = useState("");
  useEffect(
    () => setCode(pathname.split("/").filter(Boolean).at(-1) ?? ""),
    [pathname],
  );
  return code;
}
