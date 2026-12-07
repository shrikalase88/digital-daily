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
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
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

    return {
      temperature: Math.round(weatherData.current?.temperature_2m ?? 0),
      feelsLike: Math.round(weatherData.current?.apparent_temperature ?? 0),
      condition,
      icon,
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
