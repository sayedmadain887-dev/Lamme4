"use client";
import Link from "next/link";import {useEffect,useState} from "react";import {useDB} from "@/lib/store";import {STATUS} from "@/lib/data";
import {digits} from "@/lib/util";
export default function Track(){
 const {db}=useDB();const [q,setQ]=useState("");const [id,setId]=useState("");
 useEffect(()=>{const x=new URLSearchParams(location.search).get("id")||"";setQ(x);setId(x)},[]);
 const b=db?.bookings.find(b=>b.id===digits(id).trim());
 return <div className="sec max-w-xl"><h1 className="h2">تتبع الحجز</h1>
  <div className="flex gap-2"><input className="input" dir="ltr" placeholder="رقم الأوردر، مثال: 1" value={q} onChange={e=>setQ(e.target.value)}/><button className="btn" onClick={()=>setId(q)}>بحث</button></div>
  {!db?<p>جارٍ التحميل…</p>:!id?<p className="mt-4 text-mute">اكتب رقم الحجز.</p>:!b?<p role="alert" className="mt-4">لا يوجد حجز بهذا الرقم على هذا المتصفح.</p>:<div className="card mt-5"><p>{b.services.join("، ")}. {b.date} {b.time}</p>
  <ol className="my-4">{STATUS.map((s,i)=><li key={s} className={`border-r-4 py-3 pr-4 ${i<=b.status?"border-accent font-bold":"border-mute/30 text-mute"}`}>{s}</li>)}</ol>{b.cancelled&&<p className="text-2xl font-black text-accent">هذا الحجز ملغي</p>}{b.delivered&&<p className="font-black">تم تسليم العربية، شكراً لزيارتك</p>}{b.status===4&&!b.delivered&&<p className="my-3 animate-pulse text-2xl font-black text-accent">🔔 عربيتك جاهزة للاستلام</p>}{b.paid&&<Link className="btn" href={`/invoice/${b.id}`}>فاتورتك</Link>} <Link className="ghost" href={`/vehicle/${b.vid}`}>سجل السيارة</Link></div>}</div>}
