"use client";

import { useEffect } from "react";

export default function OfflineSupport() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch(() => { /* Browsing still works when service workers are blocked. */ });
  }, []);
  return null;
}
