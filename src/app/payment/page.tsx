"use client";
import { useMemo, useState } from "react";

type PaymentAccount = {
  id: string;
  name: string;
  number: string;
  qrData?: string;
  qrSize?: number;
  qrColor?: string;
};

const accounts: PaymentAccount[] = [
  {
    id: "bkash-personal",
    name: "bKash Personal",
    number: "01721184246",
    qrSize: 65,
    qrColor: "#e21373",
    qrData: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/i/nuI8zP4BBH2IN2JiQQC6er4cpQMugF1gxfXQTpdALqRHL7v5S6AQRql0QQdEEA/qqqqqqqv4AAKRxRhjcAADHCe7+StaMACg5mOPTEJ1ACuvqwJaFCoAJiX1vgZn3kASnF5RM3/1gAc8DwiJH3VQBmNfGr8DSRAC4M0IdnR6QACvSWgnyphsAcs00p6xmK8AljfZxu7vcAAott5GZjG1QBKuVaAghwIADJrlKGmbB5AHYJ9ipYt84ASCbAszJCMQArkX1elVV74BUhtFmdOXwQAP21U/wB3+ACRtA5Fld0XADqpxKvhcaqABH6SMYLnxUAn/ag/urv/wB6idyJNgIdQBaKzBrQp9/gHb2NLdlAVdAPdVBxPyNPAAfqP6h7pliAAU0jajLyElYBMShxCcFHkABWGgnC4J37ACJ0e1bTBF3ALND4pQTrngAZvNNEIHBSUAmz35c6721AAK8HXcUGMIQA6K6o1zXF6gDiaPd9AqhsAKfjUhWcL4OAfNhNLSYyXIAAnoj/q2d/AAASgMRNVdGAD+5t9r0DSugEFJsfGnd0RALp7Fr9rdvqAXSLAlmRlHwAujUNLW5HXYBBRsKSMmb7gD+9yij7pkoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==",
  },
  {
    id: "bkash-merchant",
    name: "bKash Merchant",
    number: "01747697869",
    qrSize: 49,
    qrColor: "#111111",
    qrData: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP5/rxk/gEFPVAxQQC6FVowLoBdYdTzF0AunkUu66AQU3fCZBAP6qqqq/gAA7sewAAD7qyZa1QAuNCIoloAs0G1mrCATIHi/swAGuJMtIpAGYj2ZlJwC7+jPNXQAya3jcBUAdzDuJskAEu7A6BWAH7WMNHDgDLGpAqEgBDAm0wbwB+NJxxUoA04MgDU0ARCeKjDOAJutNp/TAGhc2uaOAA30CDSqYByEeZKBwARyk0i7QAeEEoe2KAJMbJssdAFIrCgldACq3T3W+gAAd0QoxAA/rYx2amAQRbkOkUALqj95/8AF1mDo/sgC6wKfrNQBBVrn+uQA/qmRfpkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==",
  },
  { id: "nagad", name: "Nagad", number: "01721184246" },
];

function makeQrImage(data: string, size: number, color: string): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const packed = new Uint8Array(Math.ceil((data.length * 3) / 4));
  let byteIndex = 0;
  let accumulator = 0;
  let bitCount = 0;

  // Decode base64 without browser-only APIs so the QR also renders during SSR.
  for (let i = 0; i < data.length; i++) {
    const value = alphabet.indexOf(data[i]);
    if (value < 0) continue;
    accumulator = (accumulator << 6) | value;
    bitCount += 6;
    if (bitCount >= 8) {
      bitCount -= 8;
      packed[byteIndex++] = (accumulator >> bitCount) & 255;
      accumulator &= (1 << bitCount) - 1;
    }
  }

  let path = "";
  for (let y = 0; y < size; y++) {
    let runStart = -1;
    for (let x = 0; x <= size; x++) {
      let dark = false;
      if (x < size) {
        const bitIndex = y * size + x;
        dark = ((packed[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1) === 1;
      }
      if (dark && runStart === -1) {
        runStart = x;
      } else if (!dark && runStart !== -1) {
        const width = x - runStart;
        path += "M" + runStart + " " + y + "h" + width + "v1h-" + width + "z";
        runStart = -1;
      }
    }
  }

  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    size +
    " " +
    size +
    '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path fill="' +
    color +
    '" d="' +
    path +
    '"/></svg>';

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

export default function PaymentPage() {
  const [method, setMethod] = useState("bkash-personal");
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selected = accounts.find((x) => x.id === method) || accounts[0];
  const qrSrc = useMemo(
    () =>
      selected.qrData && selected.qrSize && selected.qrColor
        ? makeQrImage(selected.qrData, selected.qrSize, selected.qrColor)
        : "",
    [selected]
  );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const token = localStorage.getItem("ml_token");
    if (!token) {
      location.href = "/sign-in";
      return;
    }
    try {
      const response = await fetch(
        (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000") +
          "/api/manual-payments/request",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify({ method, senderNumber, transactionId }),
        }
      );
      const data = await response.json();
      setMessage(
        response.ok
          ? "Payment request submitted. Status: Pending admin verification."
          : data.message || "Could not submit request."
      );
      if (response.ok) {
        setSenderNumber("");
        setTransactionId("");
      }
    } catch {
      setMessage("Payment server connection failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="page container" style={{ maxWidth: 760 }}>
      <div className="center">
        <span className="eyebrow">SECURE MANUAL PAYMENT</span>
        <h1 className="page-title">পেমেন্ট সম্পন্ন করুন</h1>
        <p className="muted">
          নিচের নম্বরে টাকা পাঠিয়ে Transaction ID জমা দিন। Admin যাচাইয়ের পর Pro
          Plan চালু হবে।
        </p>
      </div>

      <section className="card" style={{ marginTop: 24 }}>
        <h2>পেমেন্ট মাধ্যম</h2>
        <div
          className="grid"
          style={{
            gridTemplateColumns: "repeat(auto-fit,minmax(145px,1fr))",
            gap: 10,
          }}
        >
          {accounts.map((account) => (
            <button
              key={account.id}
              type="button"
              className={method === account.id ? "btn" : "btn btn-outline"}
              onClick={() => setMethod(account.id)}
            >
              {account.name}
            </button>
          ))}
        </div>

        <div
          style={{
            marginTop: 22,
            padding: 18,
            border: "1px solid #d9e2f0",
            borderRadius: 16,
            textAlign: "center",
          }}
        >
          <span className="pill">{selected.name}</span>
          <h2 style={{ fontSize: 28, margin: "12px 0" }}>
            {selected.number}
          </h2>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigator.clipboard.writeText(selected.number)}
          >
            নম্বর কপি করুন
          </button>

          {qrSrc ? (
            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  width: "min(100%, 360px)",
                  margin: "0 auto",
                  padding: 16,
                  background: "#fff",
                  border: "1px solid #edc8da",
                  borderRadius: 16,
                }}
              >
                <div
                  style={{
                    color: "#d41472",
                    fontSize: 25,
                    fontWeight: 700,
                    lineHeight: 1.2,
                  }}
                >
                  বিকাশ
                </div>
                <div
                  style={{
                    color: "#d41472",
                    fontSize: 19,
                    fontWeight: 800,
                    letterSpacing: 1,
                    margin: "5px 0 12px",
                  }}
                >
                  BANGLA QR
                </div>
                <img
                  src={qrSrc}
                  alt={selected.name + " QR code"}
                  style={{
                    display: "block",
                    width: "100%",
                    maxWidth: 310,
                    height: "auto",
                    margin: "0 auto",
                    imageRendering: "pixelated",
                  }}
                />
                <div
                  style={{
                    color: "#111",
                    fontSize: 22,
                    letterSpacing: 2,
                    marginTop: 10,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {selected.number}
                </div>
              </div>
              <p className="muted" style={{ marginTop: 10 }}>
                QR স্ক্যান করে টাকা পাঠান
              </p>
            </div>
          ) : (
            <p className="muted" style={{ marginTop: 14 }}>
              এই পেমেন্ট মাধ্যমের QR code দেওয়া হয়নি। নম্বরে টাকা পাঠান।
            </p>
          )}
        </div>

        <form
          onSubmit={submit}
          style={{ display: "grid", gap: 14, marginTop: 24 }}
        >
          <label>
            যে নম্বর থেকে টাকা পাঠিয়েছেন
            <input
              required
              inputMode="numeric"
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </label>
          <label>
            Transaction ID
            <input
              required
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="টাকা পাঠানোর TRX ID"
            />
          </label>
          <button className="btn" disabled={busy}>
            {busy ? "Submitting…" : "পেমেন্ট রিকোয়েস্ট পাঠান"}
          </button>
        </form>

        {message && (
          <p role="status" style={{ marginTop: 16 }}>
            {message}
          </p>
        )}
        <p className="muted" style={{ marginTop: 16 }}>
          অনুগ্রহ করে সঠিক Transaction ID দিন। একই TRX ID একাধিকবার জমা দেওয়া
          যাবে না। যাচাই না হওয়া পর্যন্ত আপনার পেমেন্ট Pending থাকবে।
        </p>
      </section>
    </main>
  );
}
