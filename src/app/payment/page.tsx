"use client";
import { useState } from "react";

const accounts = [
  { id: "bkash-personal", name: "bKash Personal", number: "01721184246", qrImage: "/qr/bkash-personal.webp" },
  { id: "bkash-merchant", name: "bKash Merchant", number: "01747697869", qrImage: "/qr/bkash-merchant.webp" },
  { id: "nagad", name: "Nagad", number: "01721184246" },
];

export default function PaymentPage() {
  const [method,setMethod]=useState("bkash-personal");
  const [senderNumber,setSenderNumber]=useState("");
  const [transactionId,setTransactionId]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const selected=accounts.find(x=>x.id===method)!;
  async function submit(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    const token=localStorage.getItem("ml_token");
    if(!token){location.href="/sign-in";return}
    try {
      const response=await fetch((process.env.NEXT_PUBLIC_API_URL||"http://localhost:5000")+"/api/manual-payments/request",{
        method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
        body:JSON.stringify({method,senderNumber,transactionId})
      });
      const data=await response.json();
      setMessage(response.ok?"Payment request submitted. Status: Pending admin verification.":data.message||"Could not submit request.");
      if(response.ok){setSenderNumber("");setTransactionId("");}
    } catch {setMessage("Payment server connection failed.");}
    finally{setBusy(false);}
  }
  return <main className="page container" style={{maxWidth:760}}>
    <div className="center"><span className="eyebrow">SECURE MANUAL PAYMENT</span><h1 className="page-title">পেমেন্ট সম্পন্ন করুন</h1><p className="muted">নিচের নম্বরে টাকা পাঠিয়ে Transaction ID জমা দিন। Admin যাচাইয়ের পর Pro Plan চালু হবে।</p></div>
    <section className="card" style={{marginTop:24}}>
      <h2>পেমেন্ট মাধ্যম</h2>
      <div className="grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10}}>
        {accounts.map(a=><button key={a.id} type="button" className={method===a.id?"btn":"btn btn-outline"} onClick={()=>setMethod(a.id)}>{a.name}</button>)}
      </div>
      <div style={{marginTop:22,padding:18,border:"1px solid #d9e2f0",borderRadius:16,textAlign:"center"}}>
        <span className="pill">{selected.name}</span><h2 style={{fontSize:28,margin:"12px 0"}}>{selected.number}</h2>
        <button type="button" className="btn btn-outline" onClick={()=>navigator.clipboard.writeText(selected.number)}>নম্বর কপি করুন</button>
        {selected.qrImage ? (
          <div style={{marginTop:18}}>
            <img
              src={selected.qrImage}
              alt={`${selected.name} QR code`}
              style={{display:"block",width:"min(100%, 340px)",height:"auto",maxHeight:460,objectFit:"contain",margin:"0 auto",borderRadius:12}}
            />
            <p className="muted" style={{marginTop:10}}>QR স্ক্যান করে টাকা পাঠান</p>
          </div>
        ) : (
          <p className="muted" style={{marginTop:14}}>এই পেমেন্ট মাধ্যমের QR code দেওয়া হয়নি। নম্বরে টাকা পাঠান।</p>
        )}
      </div>
      <form onSubmit={submit} style={{display:"grid",gap:14,marginTop:24}}>
        <label>যে নম্বর থেকে টাকা পাঠিয়েছেন<input required inputMode="numeric" value={senderNumber} onChange={e=>setSenderNumber(e.target.value)} placeholder="01XXXXXXXXX" /></label>
        <label>Transaction ID<input required value={transactionId} onChange={e=>setTransactionId(e.target.value)} placeholder="টাকা পাঠানোর TRX ID" /></label>
        <button className="btn" disabled={busy}>{busy?"Submitting…":"পেমেন্ট রিকোয়েস্ট পাঠান"}</button>
      </form>
      {message&&<p role="status" style={{marginTop:16}}>{message}</p>}
      <p className="muted" style={{marginTop:16}}>অনুগ্রহ করে সঠিক Transaction ID দিন। একই TRX ID একাধিকবার জমা দেওয়া যাবে না। যাচাই না হওয়া পর্যন্ত আপনার পেমেন্ট Pending থাকবে।</p>
    </section>
  </main>;
}
