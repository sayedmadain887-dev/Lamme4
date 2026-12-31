"use client";
import Link from "next/link";import {useParams} from "next/navigation";import {useEffect,useState} from "react";import {QRCodeSVG} from "qrcode.react";
import {useDB,addMonths,lastVisit,today} from "@/lib/store";import {STATUS} from "@/lib/data";
export default function Vehicle(){
 const {id}=useParams<{id:string}>();const {db,save,error}=useDB();const [url,setUrl]=useState("");const [text,setText]=useState("");const [date,setDate]=useState("");
 useEffect(()=>setUrl(location.href),[]);
 if(!db)return <p className="sec">جارٍ التحميل…</p>;
 const v=db.vehicles.find(v=>v.id===id);if(!v)return <p className="sec">لا توجد سيارة بهذا الرقم. <Link href="/booking" className="text-accent">احجز الآن</Link></p>;
 const list=db.bookings.filter(b=>b.vid===id);const last=lastVisit(db,id);
 const add=()=>{if(!text.trim()||!date||date>today())return;if(save({...db,vehicles:db.vehicles.map(x=>x.id===id?{...x,outside:[...x.outside,{date,text}]}:x)})){setText("");setDate("")}};
 return <div className="sec grid gap-4"><div className="card flex flex-wrap items-center justify-between gap-4"><div><h1 className="h2">{v.brand} {v.model}</h1><p>{v.color}. {v.plate||"بدون لوحة مسجلة"}</p><p className="text-mute">{v.id}</p><Link className="btn mt-3" href={`/card/${v.id}`}>كارت QR للعربية</Link></div>{url&&<div className="rounded-xl bg-white p-3"><QRCodeSVG value={url}/></div>}</div>
  <div className="card"><h2 className="text-xl font-bold">تذكيرات الصيانة (تجريبية)</h2>{last?<><p>غسيل وحماية: {addMonths(last,1)}</p><p>تغيير الزيت: {addMonths(last,6)}</p><p>فحص شامل: {addMonths(last,12)}</p></>:<p>تظهر بعد أول خدمة مكتملة.</p>}</div>
  <div className="card"><h2 className="text-xl font-bold">الحجوزات والخدمات</h2>{!list.length&&<p>لا توجد حجوزات.</p>}{list.map(b=><p key={b.id} className="border-b border-accent/15 py-2"><Link className="text-accent" href={`/track?id=${b.id}`}>{b.id}</Link> {b.date}: {b.services.join("، ")} ({STATUS[b.status]}). فاتورة {b.final??b.total} ج.م، {b.paid?<Link className="underline" href={`/invoice/${b.id}`}>الفاتورة</Link>:"غير مدفوعة"}. {b.notes}</p>)}{v.notes.map(n=><p key={n}>ملاحظة: {n}</p>)}</div>
  <div className="card grid gap-2"><h2 className="text-xl font-bold">عملت خدمة في مكان تاني؟</h2><p className="text-mute">سجلها هنا ليظل تاريخ سيارتك كاملاً.</p>{v.outside.map((o,i)=><p key={i}>{o.date}: {o.text}</p>)}<input type="date" max={today()} className="input" value={date} onChange={e=>setDate(e.target.value)}/><input className="input" placeholder="مثال: تغيير إطارات" value={text} onChange={e=>setText(e.target.value)}/><button className="btn" onClick={add}>إضافة للسجل</button>{error}</div></div>}
