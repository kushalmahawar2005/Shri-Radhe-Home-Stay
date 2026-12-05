"use client";

import { useEffect, useState } from "react";

// The very first page a visitor opens appears at once (no fade over the
// largest image); every page reached by tapping a link fades into place.
let firstLoad = true;

export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => !firstLoad);
  useEffect(() => {
    firstLoad = false;
  }, []);
  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
