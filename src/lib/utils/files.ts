/**
 * Client-side file reading & URL validation helpers.
 */

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function validateCustomUrlClient(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return 'Solo se permiten direcciones HTTP o HTTPS.';
    }
    if (parsed.username || parsed.password) {
      return 'No incrustes credenciales en la URL.';
    }
    const host = parsed.hostname.toLowerCase();
    if (/^169\.254\./.test(host) || host === 'metadata.google.internal' || host === '0.0.0.0') {
      return 'Dirección bloqueada por política anti-SSRF.';
    }
    return null;
  } catch {
    return 'La URL base no tiene un formato válido (ej. https://api.tu-servidor.com/v1).';
  }
}
