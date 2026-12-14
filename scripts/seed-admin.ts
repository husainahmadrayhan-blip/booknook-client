import {auth} from "../src/lib/auth";
const email=process.env.ADMIN_EMAIL||"admin@mentorlagbe.local",password=process.env.ADMIN_PASSWORD;
if(!password)throw new Error("Set ADMIN_PASSWORD in client/.env.local first.");
try{await auth.api.signUpEmail({body:{name:"MentorLagbe Admin",email,password,role:"admin"} as any});console.log("Created BetterAuth admin identity.")}catch(e){const result=await auth.api.signInEmail({body:{email,password}});if((result as any)?.error)throw e;console.log("BetterAuth admin identity already exists; signed in.")}
const response=await fetch((process.env.API_URL||"http://localhost:5000")+"/api/auth/exchange",{method:"POST",headers:{"Content-Type":"application/json","x-internal-auth":process.env.INTERNAL_AUTH_SECRET||""},body:JSON.stringify({email,name:"MentorLagbe Admin",role:"admin"})});
if(!response.ok)throw new Error("API admin provisioning failed: "+await response.text());
console.log("Admin identity connected to the Express API.");
