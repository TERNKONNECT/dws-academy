/**
 * A random id for this browser, so the server can tell a known phone or computer
 * from a new one (a new one needs an emailed code once). Not tied to the person;
 * clearing the browser's data makes it a new device.
 */
const KEY = "soea-device-id";

export function getDeviceId(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && /^[A-Za-z0-9_-]{16,100}$/.test(saved)) return saved;
    const bytes = new Uint8Array(24);
    crypto.getRandomValues(bytes);
    const id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    return "";
  }
}
