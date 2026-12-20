import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #6b1532 0%, #b82952 52%, #e06182 100%)",
          color: "#fff8f7",
          fontFamily: "Georgia, serif",
          border: "12px solid #e4bf7c",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#ffe6bd",
            marginBottom: 20,
          }}
        >
          Nathdwara · Mewar, Rajasthan · International Edition
        </div>
        <div style={{ fontSize: 112, letterSpacing: 16, fontWeight: 400 }}>
          RANAJI
        </div>
        <div style={{ fontSize: 34, color: "#ffe1e9", marginTop: 14, fontStyle: "italic" }}>
          Chaitri Gulab — Luminous Rose Sharbat
        </div>
        <div
          style={{
            fontSize: 18,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#c8ebd4",
            marginTop: 38,
          }}
        >
          Rose · Botanical Leaf · Ritual · Global Traceability
        </div>
      </div>
    ),
    size
  );
}
