// components/AdSlot.js
import { useEffect, useRef } from "react";

export default function AdSlot({ slot, format = "auto", style = {} }) {
  const adRef = useRef(null);
  const adsenseId = process.env.NEXT_PUBLIC_ADSENSE_ID;

  useEffect(() => {
    if (!adsenseId) return;
    try {
      if (window.adsbygoogle) {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      }
    } catch (_) {}
  }, []);

  // If no AdSense ID configured, show placeholder (useful during dev)
  if (!adsenseId) {
    return (
      <div
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px dashed rgba(255,255,255,0.08)",
          borderRadius: "8px",
          padding: "16px",
          textAlign: "center",
          fontSize: "11px",
          color: "#374151",
          fontFamily: "monospace",
          ...style,
        }}
      >
        [ Ad Slot — Configure NEXT_PUBLIC_ADSENSE_ID in .env ]
      </div>
    );
  }

  return (
    <div ref={adRef} style={style}>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={adsenseId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
