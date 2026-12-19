// Always points at the newest GitHub Release asset.
export const DOWNLOAD_URL: string =
  "https://github.com/andraz-strgar/getaircast/releases/latest/download/AirCast.dmg";

// Placeholder support address. Replace with the real inbox before launch.
export const SUPPORT_EMAIL = "support@aircast.example";

// Placeholder privacy address. Replace with the real inbox before launch.
export const PRIVACY_EMAIL = "privacy@getaircast.com";

export function triggerDownload() {
  if (!DOWNLOAD_URL || DOWNLOAD_URL.startsWith("#")) {
    return false;
  }

  const link = document.createElement("a");
  link.href = DOWNLOAD_URL;
  link.rel = "noopener";
  link.download = "";
  document.body.appendChild(link);
  link.click();
  link.remove();
  return true;
}
