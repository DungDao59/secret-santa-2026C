import QRCode from "qrcode";
import { useEffect, useState } from "react";

// Turns a URL into a crisp SVG QR code (no network: generated in the browser).
export function useQrCode(value: string) {
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#202946", light: "#FFFFFF" } })
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setSvg(null));
    return () => {
      alive = false;
    };
  }, [value]);
  return svg;
}
