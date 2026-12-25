"use client";
import {useEffect,useState} from "react";
export default function Success(){
  const [msg,setMsg]=useState("Verifying your bKash payment...");
  useEffect(()=>{
    const params=new URLSearchParams(location.search);
    const provider=params.get("provider");
    const paymentID=params.get("paymentID");
    const token=localStorage.getItem("ml_token");
    if(provider==="bkash"&&paymentID&&token){
      fetch((process.env.NEXT_PUBLIC_API_URL||"http://localhost:5000")+"/api/payments/bkash/status/"+encodeURIComponent(paymentID),{
        headers:{Authorization:"Bearer "+token}
      }).then(r=>r.json()).then(d=>setMsg(d.ok?"Your Pro plan is active. bKash payment verified.":d.message||"Payment verification is pending."))
       .catch(()=>setMsg("Payment was received by bKash, but status could not be refreshed. Please contact support."));
      return;
    }
    const id=params.get("session_id");
    if(!id||!token){setMsg("Payment session could not be verified.");return}
    fetch((process.env.NEXT_PUBLIC_API_URL||"http://localhost:5000")+"/api/payments/verify",{
      method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify({sessionId:id})
    }).then(r=>r.json()).then(d=>setMsg(d.ok?"Your Pro plan is active. Thank you!":d.message||"Verification failed."))
      .catch(()=>setMsg("Could not verify payment."));
  },[]);
  return <main className="page container center"><h1>Payment status</h1><p>{msg}</p></main>
}