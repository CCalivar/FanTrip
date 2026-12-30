import { ImageResponse } from "next/og";
export const alt = "FanTrip";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#1c1b18", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72 }}><div style={{ display: "flex", fontSize: 44 }}>Fan<span style={{ color: "#c79a4b" }}>Trip</span></div><div style={{ display: "flex", flexDirection: "column", fontSize: 92, lineHeight: 1.05 }}><span>Elige el partido.</span><span style={{ color: "#e6bf8f" }}>Te ordenamos el viaje.</span></div></div>, size);
}
