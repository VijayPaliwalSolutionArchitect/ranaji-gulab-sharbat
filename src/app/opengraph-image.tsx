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
          background: "linear-gradient(135deg, #2b0f18 0%, #541c2a 55%, #8c3f4d 100%)",
          color: "#fbf3e8",
          fontFamily: "Georgia, serif",
          border: "12px solid #b58a4a",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#e2be7d",
            marginBottom: 24,
          }}
        >
          Nathdwara · Mewar, Rajasthan
        </div>
        <div style={{ fontSize: 108, letterSpacing: 16, fontWeight: 400 }}>
          RANAJI
        </div>
        <div
          style={{
            fontSize: 34,
            color: "#edd0c4",
            marginTop: 18,
            fontStyle: "italic",
          }}
        >
          Chaitri Gulab — A taste born in Mewar.
        </div>
        <div
          style={{
            fontSize: 18,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#d9c2b1",
            marginTop: 40,
          }}
        >
          Rose · Ritual · Remembrance · Small-Batch Pilot
        </div>
      </div>
    ),
    size
  );
}
