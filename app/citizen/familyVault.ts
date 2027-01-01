export type Reminder = { id: string; note: string; date: string };
export type Member = {
  id: string;
  name: string;
  prescriptions: string[];
  orders: string[];
  reminders?: Reminder[];
};

const bytes = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function encode(value: Uint8Array) {
  let result = "";
  value.forEach(b => { result += String.fromCharCode(b); });
  return btoa(result);
}

export async function unlock(owner: string, password: string, raw: string | null) {
  const saved = raw ? JSON.parse(raw) : null;
  const salt = saved ? bytes(saved.salt) : crypto.getRandomValues(new Uint8Array(16));
  const encoder = new TextEncoder();
  const secret = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    secret, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
  );
  const additionalData = encoder.encode(owner);
  const members: Member[] = saved ? JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes(saved.iv), additionalData }, key, bytes(saved.data)
  ))) : [];
  async function seal(next: Member[]) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData }, key, encoder.encode(JSON.stringify(next)));
    return JSON.stringify({ salt: encode(salt), iv: encode(iv), data: encode(new Uint8Array(encrypted)) });
  }
  return { members, seal, raw };
}
