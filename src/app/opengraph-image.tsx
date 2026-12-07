import { ImageResponse } from "next/og";

export const alt = "Digital Daily — Curated Global News";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#F7F6F2",
          fontFamily: "Georgia, serif",
          border: "16px solid #EFECE6",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginBottom: 20,
          }}
        >
          <span
            style={{
              color: "#141413",
              fontSize: 56,
              fontWeight: 700,
              letterSpacing: "-0.03em",
            }}
          >
            Digital Daily
          </span>
        </div>
        <p
          style={{
            color: "#52525B",
            fontFamily: "system-ui, sans-serif",
            fontSize: 22,
            margin: 0,
            textAlign: "center",
            maxWidth: 660,
          }}
        >
          Curated live journalism from 29 trusted sources worldwide
        </p>
        <div style={{ display: "flex", gap: 16, marginTop: 36, fontFamily: "system-ui, sans-serif" }}>
          {["World", "Technology", "Markets", "Sports"].map((cat) => (
            <span
              key={cat}
              style={{
                color: "#141413",
                fontSize: 15,
                fontWeight: 600,
                padding: "8px 18px",
                borderRadius: 999,
                border: "1px solid rgba(20,20,19,0.14)",
                background: "#FFFFFF",
              }}
            >
              {cat}
            </span>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
