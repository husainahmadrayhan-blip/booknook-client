import SubscribeButton from "@/components/SubscribeButton";
export default function Pricing(){
  const plans=[
    {name:"Free",price:"BDT 0",desc:"For getting started",features:["Create your profile","Browse approved tuitions","Apply to tuition listings","Up to 2 tutor posts"],pro:false},
    {name:"Pro Tutor",price:"BDT",desc:"For tutors who want to grow",features:["Unlimited tuition posts","Pro member badge","Manage applicants","Priority visibility"],pro:true},
    {name:"Pro Student",price:"BDT",desc:"For focused learners",features:["Unlimited saved tuitions","Priority booking","Learning tools","Pro member badge"],pro:true}
  ];
  return <main className="page container"><div className="center"><span className="eyebrow">SIMPLE PRICING</span><h1 className="page-title" style={{marginTop:14}}>Invest in your next chapter</h1><p className="muted">Start free. Upgrade when you're ready for more.</p></div><div className="grid" style={{maxWidth:950,margin:"38px auto"}}>{plans.map(p=><article className="card" key={p.name}><span className="pill">{p.name}</span><h2 style={{fontSize:38,margin:"18px 0 4px"}}>{p.price}{p.pro&&<small className="muted" style={{fontSize:13}}> / checkout</small>}</h2><p className="muted">{p.desc}</p>{p.features.map(f=><p key={f}>✓ {f}</p>)}{p.pro?<SubscribeButton/>:<a className="btn" href="/sign-up" style={{width:"100%",marginTop:10}}>Get started</a>}</article>)}</div><p className="muted center">Pro plan amounts are configured securely on the payment server. Checkout is processed by bKash.</p></main>
}