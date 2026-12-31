"use client";
import Link from "next/link";import {useState} from "react";import {useDB} from "@/lib/store";import {STATUS} from "@/lib/data";
export default function Account(){
 const {db}=useDB();const [phone,setPhone]=useState("");
 if(!db)return <p className="sec">جارٍ التحميل…</p>;
 const mine=db.vehicles.filter(v=>v.phone===phone);const ids=mine.map(v=>v.id);const pts=db.points.filter(p=>p.phone===phone).reduce((a,p)=>a+p.value,0);
 return <div className="sec"><h1 className="h2">حسابي</h1><p className="text-mute">دخول تجريبي باختيار العميل، بدون حماية حقيقية.</p>
  <select className="input my-4" value={phone} onChange={e=>setPhone(e.target.value)}><option value="">اختر العميل</option>{[...new Map(db.vehicles.map(v=>[v.phone,v.owner]))].map(([p,n])=><option key={p} value={p}>{n} ({p})</option>)}</select>
  {phone&&<><Link href="/loyalty" className="ghost">نقاطك: {pts}</Link><h2 className="my-3 text-xl font-bold">سياراتي</h2><div className="grid3">{mine.map(v=><Link key={v.id} className="card" href={`/vehicle/${v.id}`}>{v.brand} {v.model}<br/>{v.id}</Link>)}</div><h2 className="my-3 text-xl font-bold">الحجوزات والفواتير</h2>{db.bookings.filter(b=>ids.includes(b.vid)).map(b=><Link key={b.id} href={`/track?id=${b.id}`} className="card mb-2 block">{b.id}: {b.cancelled?"ملغي":STATUS[b.status]}. {b.total} ج.م ({b.paid?"مدفوعة":"غير مدفوعة"})</Link>)}</>}</div>}
