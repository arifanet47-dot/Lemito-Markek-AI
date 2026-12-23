import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createAdminSupabase } from "@/lib/supabase-server";

export async function GET() {
  const cookieStore = await cookies();
  const authClient = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{
    cookies:{getAll:()=>cookieStore.getAll(),setAll:(items)=>items.forEach(({name,value,options})=>cookieStore.set(name,value,options))}
  });
  const {data:{user}} = await authClient.auth.getUser();
  if(!user) return NextResponse.json({error:"Unauthorized"},{status:401});
  const admin = createAdminSupabase();
  const {data,error} = await admin.from("wallets").select("balance").eq("user_id",user.id).maybeSingle();
  if(error) return NextResponse.json({error:"Wallet gagal dibaca"},{status:500});
  return NextResponse.json({balance:data?.balance ?? 0});
}