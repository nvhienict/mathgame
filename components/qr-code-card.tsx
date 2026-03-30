"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QRCodeCard({ url }: { url: string }) {
  const [dataUrl, setDataUrl] = useState("");

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 180,
      margin: 1
    }).then(setDataUrl);
  }, [url]);

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-bubble">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-navyInk/60">Scan to Join</p>
      <div className="mt-4 flex min-h-[180px] items-center justify-center rounded-[1.5rem] bg-cream">
        {dataUrl ? (
          <img src={dataUrl} alt="QR code to join the game" className="h-[180px] w-[180px]" />
        ) : (
          <p className="text-sm text-navyInk/60">Loading QR code...</p>
        )}
      </div>
      <p className="mt-4 break-all text-xs text-navyInk/60">{url}</p>
    </div>
  );
}
