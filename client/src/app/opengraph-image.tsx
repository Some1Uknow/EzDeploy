import { ImageResponse } from "next/og";

export const alt = "EzDeploy — Ship the site. Keep the build in view.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#f4f1e9",
        color: "#1d211c",
        padding: "72px 84px",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 700 }}>
        <span style={{ display: "flex", background: "#1d211c", color: "white", padding: "10px 12px", borderRadius: 8, fontSize: 20 }}>EZ</span>
        EzDeploy
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 64 }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 720 }}>
          <span style={{ color: "#d4512f", fontSize: 20, letterSpacing: 4, textTransform: "uppercase" }}>Static deployments from GitHub</span>
          <span style={{ marginTop: 24, fontSize: 76, lineHeight: 0.98, letterSpacing: -4, fontWeight: 700 }}>Ship the site. Keep the build in view.</span>
        </div>
        <div style={{ display: "flex", width: 220, height: 170, borderRadius: 14, background: "#1d211c", padding: 24, color: "#f3ae9c", fontFamily: "monospace", fontSize: 17 }}>npm run build<br /><br />Deployment is ready</div>
      </div>
    </div>,
    size
  );
}
