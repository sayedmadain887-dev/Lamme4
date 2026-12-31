"use client";
import Link from "next/link";import {useEffect,useState} from "react";import {useDB} from "@/lib/store";import {STATUS,IMG,MORE} from "@/lib/data";
const SHOT=[IMG.car,MORE[0],IMG.wash,MORE[1],IMG.classic];
export default function Live(){
 const {db}=useDB();const [id,setId]=useState("");const [now,setNow]=useState("");
 useEffect(()=>{const t=setInterval(()=>setNow(new Date().toLocaleTimeString("ar-EG")),1000);return()=>clearInterval(t)},[]);
 if(!db)return <p className="sec">جارٍ التحميل…</p>;
 const active=db.bookings.filter(b=>b.status<4&&!b.cancelled);const b=db.bookings.find(x=>x.id===id)??active[active.length-1]??db.bookings[db.bookings.length-1];
 const working=db.bookings.filter(x=>x.status===2).length;
 return <div className="sec"><h1 className="h2">الروم المباشر</h1><p className="mb-4 flex items-center gap-2"><span className="h-3 w-3 animate-ping rounded-full bg-accent"/>{now}. عربيات قيد الخدمة الآن: {working}</p>
  <select className="input mb-4" value={b?.id??""} onChange={e=>setId(e.target.value)}>{db.bookings.map(x=><option key={x.id} value={x.id}>{x.id} - {STATUS[x.status]}</option>)}</select>
  {b&&<><div className="relative overflow-hidden rounded-3xl"><img key={b.status} src={b.photos?.at(-1)??SHOT[b.status]} alt="حالة السيارة" className="zoom h-80 w-full object-cover md:h-[30rem]"/><span className="absolute right-3 top-3 animate-pulse rounded bg-accent px-3 font-bold text-white">مباشر</span><span className="absolute bottom-3 right-3 rounded bg-black/70 px-3 text-white">{b.photos?.length?"صورة من الورشة":"صورة توضيحية"}</span></div>
  <div className="mt-4 h-4 overflow-hidden rounded-full bg-card"><div className="h-full bg-accent transition-all duration-1000" style={{width:`${(b.status+1)*20}%`}}/></div><p className="my-3 text-2xl font-black">{STATUS[b.status]} ({(b.status+1)*20}%)</p>
  <div className="flex gap-3 overflow-x-auto">{b.photos?.map((p,i)=><img key={i} src={p} alt="" className="h-24 rounded-xl"/>)}</div><Link className="ghost mt-3" href={`/track?id=${b.id}`}>تفاصيل الحجز</Link></>}
  <p className="mt-4 text-sm text-mute">عرض تجريبي: غيّر الحالة أو أضف صورة من لوحة العرض في تبويب آخر وشاهدها تتحدث هنا.</p></div>}
