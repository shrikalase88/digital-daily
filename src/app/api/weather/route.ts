import { NextRequest, NextResponse } from "next/server";
import { fetchWeatherFromCoordinates } from "@/lib/weather";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json(
      { error: "lat and lon query params required" },
      { status: 400 }
    );
  }

  const parsedLat = parseFloat(lat);
  const parsedLon = parseFloat(lon);
  if (isNaN(parsedLat) || isNaN(parsedLon)) {
    return NextResponse.json(
      { error: "Invalid lat or lon query params" },
      { status: 400 }
    );
  }

  const weather = await fetchWeatherFromCoordinates(parsedLat, parsedLon);
  if (!weather) {
    return NextResponse.json(
      { error: "Failed to fetch weather" },
      { status: 500 }
    );
  }

  return NextResponse.json(weather);
}
