import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#FAF7F0",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "64px",
          border: "16px solid #DCE3D3",
        }}
      >
        <svg
          width="110"
          height="110"
          viewBox="0 0 64 64"
          fill="none"
        >
          <path
            d="M17 56.5C24.5 55.5 29.5 52 32 46"
            stroke="#294B3B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M47 56.5C39.5 55.5 34.5 52 32 46"
            stroke="#294B3B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M32 34V57"
            stroke="#294B3B"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M29.5 33C22 27.5 14 21 8.5 13C16.5 16.5 24 23 30.5 30.5Z"
            fill="#294B3B"
          />
          <path
            d="M28 37.5C20.5 34.5 13.5 29.5 9.5 23C16.5 24.5 23 29 28.5 35Z"
            fill="#294B3B"
          />
          <path
            d="M34.5 33C42 27.5 50 21 55.5 13C47.5 16.5 40 23 33.5 30.5Z"
            fill="#294B3B"
          />
          <path
            d="M36 37.5C43.5 34.5 50.5 29.5 54.5 23C47.5 24.5 41 29 35.5 35Z"
            fill="#294B3B"
          />
          <circle cx="27.5" cy="14" r="4.6" fill="#D9876A" />
          <circle cx="37.8" cy="18" r="3.3" fill="#D9876A" />
        </svg>
        <div
          style={{
            marginTop: "28px",
            fontSize: "62px",
            fontWeight: 700,
            color: "#1F3A2D",
            fontFamily: "Georgia, serif",
          }}
        >
          Roots to Wings Club
        </div>
        <div
          style={{
            marginTop: "16px",
            fontSize: "26px",
            color: "#5E655C",
            textAlign: "center",
            maxWidth: "820px",
          }}
        >
          Growing Together, One Beautiful Moment at a Time.
        </div>
      </div>
    ),
    size
  );
}
