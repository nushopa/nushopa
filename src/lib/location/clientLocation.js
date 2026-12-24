import { useSyncExternalStore } from "react";

const STORAGE_KEY = "nushopa:client-location";
const MAX_LABEL = 120;

const listeners = new Set();

function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const label = typeof parsed?.label === "string" ? parsed.label.trim() : "";
    if (!label) return null;
    return {
      label: label.slice(0, MAX_LABEL),
      lat: Number.isFinite(parsed.lat) ? parsed.lat : null,
      lng: Number.isFinite(parsed.lng) ? parsed.lng : null,
      source: parsed.source === "geo" ? "geo" : "manual",
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

let current = read();

const emit = () => listeners.forEach((listener) => listener());

export function getClientLocation() {
  return current;
}

export function setClientLocation(next) {
  const label = typeof next?.label === "string" ? next.label.trim().slice(0, MAX_LABEL) : "";
  if (!label) return;
  current = {
    label,
    lat: Number.isFinite(next.lat) ? next.lat : null,
    lng: Number.isFinite(next.lng) ? next.lng : null,
    source: next.source === "geo" ? "geo" : "manual",
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    /* private mode: keep it in memory only */
  }
  emit();
}

export function clearClientLocation() {
  current = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

export function subscribeClientLocation(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useClientLocation() {
  return useSyncExternalStore(subscribeClientLocation, getClientLocation, () => null);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    current = read();
    emit();
  });
}

/** Promisified browser geolocation. Rejects with the GeolocationPositionError. */
export function getBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not supported on this browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      (error) => reject(error),
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

// Picks "Area, City" (or similar) out of a Nominatim address object.
export function shortPlaceName(data) {
  const address = data?.address || {};
  const area =
    address.suburb ||
    address.neighbourhood ||
    address.quarter ||
    address.village ||
    address.town ||
    address.city ||
    "";
  const city =
    address.city || address.town || address.state || address.state_district || address.county || "";
  const parts = [area, city].filter(Boolean);
  const unique = parts.filter(
    (part, index) => index === 0 || part.toLowerCase() !== parts[0].toLowerCase(),
  );
  if (unique.length) return unique.join(", ").slice(0, MAX_LABEL);
  if (typeof data?.display_name === "string" && data.display_name.trim()) {
    return data.display_name.split(",").slice(0, 2).join(",").trim().slice(0, MAX_LABEL);
  }
  return "";
}

/** Coordinates -> a readable place name using OpenStreetMap (no API key). */
export async function describeCoordinates(lat, lng) {
  const url =
    "https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=12&addressdetails=1" +
    `&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined,
  });
  if (!response.ok) throw new Error("Could not look up the place name.");
  const data = await response.json();
  return shortPlaceName(data);
}
