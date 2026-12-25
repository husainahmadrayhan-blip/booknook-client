"use client";
import { useState } from "react";
export default function SubscribeButton(){
  const [loading,setLoading]=useState(false);
  async function checkout(){
    const token=localStorage.getItem("ml_token");
    if(!token){location.href="/sign-in";return}
    setLoading(true);
    try{
      const r=await fetch((process.env.NEXT_PUBLIC_API_URL||"http://localhost:5000")+"/api/payments/bkash/checkout",{
        method:"POST",
        headers:{Authorization:"Bearer "+token}
      });
      const d=await r.json();
      if(r.ok&&d.url){location.href=d.url;return}
      alert(d.message||"bKash checkout unavailable");
    }catch{alert("Could not connect to payment server");}
    finally{setLoading(false);}
  }
  return <button className="btn" style={{width:"100%",marginTop:10}} onClick={checkout} disabled={loading}>{loading?"Connecting to bKash…":"Pay with bKash"}</button>
}