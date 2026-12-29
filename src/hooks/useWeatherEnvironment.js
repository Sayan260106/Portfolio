import { useEffect } from 'react';
import { useGalleryStore } from '../store/useGalleryStore';

const REFRESH_INTERVAL_MS = 12 * 60 * 1000; // 12 minutes (per 10-15 min MVP target)

const WEATHER_CODE_LABELS = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Misty Fog',
  48: 'Rime Fog',
  51: 'Light Drizzle',
  53: 'Moderate Drizzle',
  55: 'Dense Drizzle',
  61: 'Light Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  71: 'Light Snow',
  73: 'Moderate Snow',
  75: 'Heavy Snow',
  80: 'Rain Showers',
  81: 'Heavy Showers',
  82: 'Storm Showers',
  95: 'Thunderstorm',
};

export function classifyWeather(code) {
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'fog';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 71 && code <= 77) return 'snow';
  if (code >= 95) return 'storm';
  return 'clear';
}

function getLocalTimeFallback(permissionDenied = false) {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  const isDay = hour >= 6 && hour < 19;
  return {
    status: 'fallback',
    tempC: isDay ? 22 : 16,
    weatherCode: 1,
    label: isDay ? 'Clear Daylight (Default)' : 'Quiet Night (Default)',
    isDay,
    hour,
    locationName: permissionDenied ? 'Location denied · Local Time' : 'Default Courtyard',
    permissionDenied,
    lastUpdated: new Date().toISOString(),
  };
}

async function fetchOpenMeteo(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&current=temperature_2m,is_day,weather_code&timezone=auto`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const current = data.current || {};
    const code = Number(current.weather_code ?? 1);
    const localTimeStr = current.time; // e.g., "2026-12-28T14:30"
    let hour = new Date().getHours();
    if (typeof localTimeStr === 'string' && localTimeStr.includes('T')) {
      const timePart = localTimeStr.split('T')[1];
      const [h, m] = timePart.split(':').map(Number);
      if (!Number.isNaN(h)) hour = h + (Number.isNaN(m) ? 0 : m / 60);
    }
    return {
      status: 'live',
      tempC: typeof current.temperature_2m === 'number' ? Math.round(current.temperature_2m) : 22,
      weatherCode: code,
      label: WEATHER_CODE_LABELS[code] || 'Clear Sky',
      isDay: current.is_day === 1,
      hour,
      locationName: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
      permissionDenied: false,
      lastUpdated: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function useWeatherEnvironment() {
  const setWeather = useGalleryStore((s) => s.setWeather);
  const locationRequestTrigger = useGalleryStore((s) => s.locationRequestTrigger);

  useEffect(() => {
    let active = true;
    let intervalId = null;

    const loadWeather = (promptLocation) => {
      if (!('geolocation' in navigator)) {
        if (active) setWeather(getLocalTimeFallback(false));
        return;
      }

      if (!promptLocation) {
        // Initialize softly with local-time fallback so the gallery loads immediately
        // without blocking on any permission prompt or network call.
        if (active) setWeather(getLocalTimeFallback(false));
      } else {
        setWeather({ status: 'loading' });
      }

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            const live = await fetchOpenMeteo(latitude, longitude);
            if (active) setWeather(live);
          } catch {
            if (active) setWeather(getLocalTimeFallback(false));
          }

          if (intervalId) clearInterval(intervalId);
          intervalId = setInterval(async () => {
            try {
              const refreshed = await fetchOpenMeteo(latitude, longitude);
              if (active) setWeather(refreshed);
            } catch {
              // Keep last known good state on transient network failure
            }
          }, REFRESH_INTERVAL_MS);
        },
        () => {
          if (active) setWeather(getLocalTimeFallback(true));
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
      );
    };

    // On initial mount (trigger === 0), stay non-intrusive; when user explicitly clicks
    // "Use my location", trigger > 0 prompts geolocation and refreshes Open-Meteo.
    if (locationRequestTrigger > 0) {
      loadWeather(true);
    } else {
      setWeather(getLocalTimeFallback(false));
    }

    return () => {
      active = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [locationRequestTrigger, setWeather]);
}
