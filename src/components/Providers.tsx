"use client";

import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import { hydrateManifest } from "@/lib/offline/manifest";
import { refreshStaleContent } from "@/lib/offline/downloadManager";
import { Network } from "@capacitor/network";
import DownloadProgressIndicator from "@/components/offline/DownloadProgressIndicator";

function NativeChromeSetup() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setOverlaysWebView({ overlay: true }).catch(() => {});
    StatusBar.setStyle({ style: Style.Light  /* dark icons for the light UI */ }).catch(() => {});

    if (Capacitor.getPlatform() === "android") {
      document.documentElement.style.setProperty("--safe-area-inset-top", "32px");
    }

    // Intercept Android hardware back button to navigate history or exit
    let backButtonSub: any = null;
    const initBackButton = async () => {
      const { App } = await import("@capacitor/app");
      backButtonSub = await App.addListener("backButton", (data) => {
        const overlays = (window as any).__activeOverlays || [];
        if (overlays.length > 0) {
          const closeFn = overlays.pop();
          if (closeFn) {
            closeFn();
            return;
          }
        }

        // canGoBack misses in-app (pushState) navigation, which made Back close
        // the app from any inner page.
        if (data.canGoBack || window.location.pathname !== "/") {
          window.history.back();
        } else {
          App.exitApp();
        }
      });
    };

    if (Capacitor.getPlatform() === "android") {
      initBackButton();
    }

    return () => {
      if (backButtonSub) {
        backButtonSub.remove();
      }
    };
  }, []);

  return null;
}

function OfflineManifestSetup() {
  // Hydrates the in-memory offline-content lookup caches from disk once at
  // boot, so audio/translation/tafsir resolution can do synchronous checks
  // instead of hitting Filesystem on every playback/read.
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    // Once the manifest is loaded, refresh stale downloads now and each time
    // the phone comes back online. Offline, existing copies keep working.
    hydrateManifest()
      .then(() => refreshStaleContent())
      .catch((err) => {
        console.error("Failed to hydrate offline manifest:", err);
      });
    const sub = Network.addListener("networkStatusChange", (status) => {
      if (status.connected) refreshStaleContent().catch(() => {});
    });
    return () => {
      sub.then((h) => h.remove());
    };
  }, []);

  return null;
}

export function Providers({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <NativeChromeSetup />
      <OfflineManifestSetup />
      <DownloadProgressIndicator />
      {children}
    </>
  );
}
