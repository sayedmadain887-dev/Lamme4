"use client";
import Link from "next/link";import {useEffect,useState} from "react";
import {resetDemo} from "@/lib/store";
export const Reset=()=><button className="ghost mt-6" onClick={resetDemo}>ارجع للبيانات الوهمية من الأول</button>;
export const PINS:Record<string,string>={cashier:"1111",wash:"2222",clean:"3333",tech:"4444"};
export function Gate({role,title,children}:{role:string;title:string;children:React.ReactNode}){
 const [ok,setOk]=useState(false);const [pin,setPin]=useState("");
 useEffect(()=>setOk(sessionStorage.getItem("role")===role),[role]);
 if(!ok)return <div className="sec max-w-sm"><div className="card grid gap-3"><h1 className="text-2xl font-black">{title}</h1><input className="input" type="password" inputMode="numeric" placeholder={`الرقم التجريبي ${PINS[role]??""}`} value={pin} onChange={e=>setPin(e.target.value)}/><button className="btn" onClick={()=>{if(pin===PINS[role]){sessionStorage.setItem("role",role);setOk(true)}else setPin("")}}>دخول</button><Link href="/staff">رجوع</Link></div></div>;
 return <div className="wrap py-6"><div className="mb-5 flex justify-between"><h1 className="text-3xl font-black">{title}</h1><button className="ghost" onClick={()=>{sessionStorage.removeItem("role");setOk(false)}}>خروج</button></div>{children}</div>}
