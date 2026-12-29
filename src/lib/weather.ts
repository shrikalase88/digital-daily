import type { WeatherData } from "@/lib/types";

export function getWeatherCondition(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain Showers";
  if (code <= 86) return "Snow Showers";
  return "Thunderstorm";
}

export function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 57) return "🌦️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌦️";
  if (code <= 86) return "🌨️";
  return "⛈️";
}

export async function fetchWeatherFromCoordinates(
  lat: number,
  lon: number,
  city = "",
  country = "",
  isAuto = false
): Promise<WeatherData | null> {
  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&hourly=temperature_2m,weather_code&daily=temperature_2m_min,temperature_2m_max,weather_code,sunrise&forecast_days=3&timezone=auto`;
    const weatherRes = await fetch(weatherUrl, {
      headers: { "User-Agent": "DigitalDaily/1.0" },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 300 },
    });
    if (!weatherRes.ok) return null;
    const weatherData = await weatherRes.json();

    const code = weatherData.current?.weather_code ?? 0;
    const condition = getWeatherCondition(code);
    const icon = getWeatherIcon(code);

    let resolvedCity = city;
    let resolvedCountry = country;

    if (!resolvedCity || resolvedCity === "Current Location" || resolvedCity === "Unknown") {
      try {
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&addressdetails=1`,
          {
            headers: { "User-Agent": "DigitalDaily/1.0 (contact@digitaldaily.com)" },
            signal: AbortSignal.timeout(3000),
            next: { revalidate: 86400 },
          }
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          const addr = geoData.address || {};
          resolvedCity =
            addr.city ||
            addr.town ||
            addr.village ||
            addr.municipality ||
            addr.county ||
            addr.state ||
            "Current Location";
          resolvedCountry = addr.country || resolvedCountry;
        }
      } catch {
        const tz = weatherData.timezone || "";
        const parts = tz.split("/");
        if (parts.length > 1) {
          resolvedCity = parts[1].replace(/_/g, " ");
        }
      }
    }

    let aqi: number | null = null;
    try {
      const aq = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi`, { signal: AbortSignal.timeout(3000), next:{revalidate:900} });
      if (aq.ok) { const j = await aq.json(); aqi = typeof j.current?.us_aqi === "number" ? Math.round(j.current.us_aqi) : null; }
    } catch { /* AQI optional */ }
    const nowIdx = Math.max(0, (weatherData.hourly?.time || []).findIndex((t: string) => Date.parse(t) >= Date.now() - 3600000));
    const hourly = (weatherData.hourly?.time || []).slice(nowIdx, nowIdx + 8).map((t: string, i: number) => ({ time: t, temperature: Math.round(weatherData.hourly.temperature_2m[nowIdx+i] ?? 0), condition: getWeatherCondition(weatherData.hourly.weather_code[nowIdx+i] ?? 0), icon: getWeatherIcon(weatherData.hourly.weather_code[nowIdx+i] ?? 0) }));
    const daily = (weatherData.daily?.time || []).map((d: string, i: number) => ({ date: d, min: Math.round(weatherData.daily.temperature_2m_min[i] ?? 0), max: Math.round(weatherData.daily.temperature_2m_max[i] ?? 0), condition: getWeatherCondition(weatherData.daily.weather_code[i] ?? 0), icon: getWeatherIcon(weatherData.daily.weather_code[i] ?? 0), sunrise: weatherData.daily.sunrise?.[i] }));
    const isDay = weatherData.current?.is_day !== 0;
    return {
      hourly, daily, aqi, asOf: weatherData.current?.time,
      temperature: Math.round(weatherData.current?.temperature_2m ?? 0),
      feelsLike: Math.round(weatherData.current?.apparent_temperature ?? 0),
      condition,
      icon: !isDay && code===0 ? "🌙" : icon,
      humidity: weatherData.current?.relative_humidity_2m ?? 0,
      windSpeed: Math.round(weatherData.current?.wind_speed_10m ?? 0),
      city: resolvedCity || "Current Location",
      country: resolvedCountry || "",
      description: condition,
      lat,
      lon,
      isAuto,
    };
  } catch (err) {
    console.error("Weather coordinate fetch error:", err);
    return null;
  }
}
