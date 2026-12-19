// Placeholder until a hosted AirCast .dmg URL is available.
// Set this to the real download URL when it exists. Leave empty to skip the file download.
export const DOWNLOAD_URL: string = "";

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
