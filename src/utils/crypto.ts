const str2buf = (s: string) => new TextEncoder().encode(s);
const buf2str = (b: ArrayBuffer) => new TextDecoder().decode(b);
const buf2base64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
const base642buf = (b64: string) => Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;

export async function deriveKey(password: string, salt: ArrayBuffer) {
  const keyMaterial = await crypto.subtle.importKey('raw', str2buf(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(key: CryptoKey, plaintext: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, str2buf(plaintext));
  return `${buf2base64(iv.buffer)}:${buf2base64(encrypted)}`;
}

export async function decryptData(key: CryptoKey, ciphertext: string) {
  const [ivB64, dataB64] = ciphertext.split(':');
  const iv = new Uint8Array(base642buf(ivB64));
  const data = base642buf(dataB64);
  return buf2str(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data));
}

export async function hashPassword(password: string) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', str2buf(password));
  return buf2base64(hashBuffer);
}

export async function anonymizeData<T>(data: T): Promise<string> {
  const dataStr = JSON.stringify(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', str2buf(dataStr));
  return buf2base64(hashBuffer);
}
