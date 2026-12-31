// The one place that decides whether a download may use mobile data.
import { Network } from "@capacitor/network";

const WIFI_ONLY_KEY = "download_wifi_only";

export function getWifiOnly(): boolean {
  return localStorage.getItem(WIFI_ONLY_KEY) === "1";
}

export function setWifiOnly(on: boolean): void {
  localStorage.setItem(WIFI_ONLY_KEY, on ? "1" : "0");
}

export async function isCellular(): Promise<boolean> {
  try {
    const status = await Network.getStatus();
    return status.connectionType === "cellular";
  } catch {
    return false;
  }
}

export const formatDownloadSize = (bytes: number) =>
  bytes < 1_000_000 ? "less than 1 MB" : `about ${Math.round(bytes / 1_000_000)} MB`;

/**
 * Call before a download the user asked for. On mobile data it warns with the
 * size, or refuses if the user chose Wi-Fi only.
 */
export async function allowDownload(bytes: number): Promise<boolean> {
  if (!(await isCellular())) return true;
  if (getWifiOnly()) {
    alert("Downloads are set to Wi-Fi only. Connect to Wi-Fi, or turn this off in Settings.");
    return false;
  }
  return confirm(`You are on mobile data. This download is ${formatDownloadSize(bytes)}. Continue?`);
}
