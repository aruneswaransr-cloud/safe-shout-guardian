export type Coords = { latitude: number; longitude: number } | null;

export const mapsLink = (c: Coords) =>
  c ? `https://maps.google.com/?q=${c.latitude.toFixed(6)},${c.longitude.toFixed(6)}` : "Location unavailable";

export const buildEmergencyMessage = (name: string, coords: Coords) => {
  const time = new Date().toLocaleString();
  return `🚨 EMERGENCY — ${name || "I"} need help. Live location: ${mapsLink(coords)} . Sent at ${time} via SafeHer.`;
};

export const telLink = (phone: string) => `tel:${phone.replace(/[^+0-9]/g, "")}`;

export const smsLink = (phones: string[], body: string) => {
  const numbers = phones.map((p) => p.replace(/[^+0-9]/g, "")).join(",");
  // sms: with ?body works on iOS & Android
  return `sms:${numbers}?&body=${encodeURIComponent(body)}`;
};

export const whatsappLink = (phone: string, body: string) => {
  const num = phone.replace(/[^0-9]/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(body)}`;
};
