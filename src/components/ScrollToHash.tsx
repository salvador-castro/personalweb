"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Heading for a URL hash: its id, or the id it had before accents were folded (data-legacy-id) */
function findTarget(hash: string): Element | null {
  let id = hash.replace(/^#/, "");
  try {
    id = decodeURIComponent(id);
  } catch {
    // Malformed escape: use the hash as it is
  }
  if (!id) return null;
  return document.getElementById(id) ?? document.querySelector(`[data-legacy-id="${CSS.escape(id)}"]`);
}

export default function ScrollToHash() {
  const router = useRouter();

  useEffect(() => {
    const scroll = () => {
      const element = findTarget(window.location.hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    };
    scroll();
    // In-page links to an old id change only the hash: the browser finds no element for it
    window.addEventListener("hashchange", scroll);
    return () => window.removeEventListener("hashchange", scroll);
  }, [router]);

  return null;
}
