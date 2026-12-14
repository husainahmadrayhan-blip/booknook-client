import { betterAuth } from "better-auth";import { mongodbAdapter } from "better-auth/adapters/mongodb";import { MongoClient } from "mongodb";
const uri=process.env.MONGODB_URI;if(!uri)throw new Error("MONGODB_URI is required for BetterAuth");
const client=new MongoClient(uri);const db=client.db();
export const auth=betterAuth({database:mongodbAdapter(db),secret:process.env.BETTER_AUTH_SECRET,baseURL:process.env.BETTER_AUTH_URL||"http://localhost:3000",emailAndPassword:{enabled:true,minPasswordLength:8},user:{additionalFields:{role:{type:"string",required:true,defaultValue:"student",input:true}}}});
