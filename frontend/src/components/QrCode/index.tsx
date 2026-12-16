import { useQrCode } from "./useQrCode.hook";
import "./QrCode.css";

// The link members scan to open the tree: the site's own address, so it is right on staging and production alike.
export const treeUrl = () => `${location.origin}/`;

export default function QrCode({ value = treeUrl(), size = 160 }: { value?: string; size?: number | string }) {
  const svg = useQrCode(value);
  return (
    <div className="qr" style={{ width: size, height: size }} role="img" aria-label={`QR code for ${value}`}>
      {/* The SVG comes from the qrcode library, built from our own URL: no user input reaches it. */}
      {svg && <div className="qr-svg" dangerouslySetInnerHTML={{ __html: svg }} />}
    </div>
  );
}
