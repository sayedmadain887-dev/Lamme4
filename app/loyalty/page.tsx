"use client";
import {useState} from "react";import {useDB,today,uid} from "@/lib/store";import {REWARDS} from "@/lib/data";
export default function Loyalty(){
 const {db,save,error}=useDB();const [phone,setPhone]=useState("");const [msg,setMsg]=useState("");
 if(!db)return <p className="sec">جارٍ التحميل…</p>;
 const rows=db.points.filter(p=>p.phone===phone);const bal=rows.reduce((a,p)=>a+p.value,0);
 const redeem=(n:string,c:number)=>{if(bal<c)return;const code=uid("GIFT");if(save({...db,points:[...db.points,{phone,date:today(),text:`${n} (${code})`,value:-c}]}))setMsg(`كود المكافأة التجريبي: ${code}`)};
 return <div className="sec max-w-3xl"><h1 className="h2">برنامج الولاء (تجريبي)</h1>
  <select className="input" value={phone} onChange={e=>{setPhone(e.target.value);setMsg("")}}><option value="">اختر العميل</option>{[...new Map(db.vehicles.map(v=>[v.phone,v.owner]))].map(([p,n])=><option key={p} value={p}>{n} ({p})</option>)}</select>
  {phone&&<><p className="my-5 text-5xl font-extrabold text-accent">{bal} نقطة</p><p>{msg}{error}</p><div className="grid3">{REWARDS.map(([n,c])=><div key={n} className="card"><p>{n}</p><button className="btn mt-2" disabled={bal<c} onClick={()=>redeem(n,c)}>استبدال بـ {c}</button></div>)}</div><h2 className="my-4 text-xl font-bold">سجل النقاط</h2>{!rows.length&&<p>لا توجد نقاط بعد.</p>}{rows.map((r,i)=><p key={i} className="flex justify-between border-b border-accent/15 py-2"><span>{r.date} {r.text}</span><span dir="ltr">{r.value}</span></p>)}</>}</div>}
