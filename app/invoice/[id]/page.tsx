"use client";
import {useParams} from "next/navigation";import {useEffect,useRef} from "react";import JsBarcode from "jsbarcode";import {useDB} from "@/lib/store";
export default function Invoice(){
 const {id}=useParams<{id:string}>();const {db}=useDB();const ref=useRef<SVGSVGElement>(null);const b=db?.bookings.find(b=>b.id===id&&b.paid);
 useEffect(()=>{if(b&&ref.current)JsBarcode(ref.current,b.id,{height:60,width:1.4,fontSize:14})},[b]);
 if(!db)return <p className="sec">جارٍ التحميل…</p>;if(!b)return <p className="sec">لا توجد فاتورة مدفوعة بهذا الرقم.</p>;
 const v=db.vehicles.find(v=>v.id===b.vid)!;const amount=b.final??b.total;
 const text=`فاتورة ${b.id}\n${v.brand} ${v.model}\n${b.services.filter(s=>!b.skipped?.includes(s)).join("، ")}\nالإجمالي: ${amount} ج.م (تجريبي)`;
 return <div className="sec grid justify-items-center gap-4"><div className="printable w-full max-w-md rounded-2xl bg-white p-6 text-black"><h1 className="text-3xl font-black">لمعان: فاتورة تجريبية</h1><p>{v.owner}. {v.brand} {v.model} {v.plate}</p><p>{b.date}. {b.method??""}</p><hr className="my-3"/>{b.services.map(s=><p key={s}>{s}{b.skipped?.includes(s)&&" (لم تنفذ)"}</p>)}{!!b.expense&&<p>مصاريف إضافية: {b.expense} ج.م</p>}<p className="my-3 text-2xl font-black">الإجمالي: {amount} ج.م</p><svg ref={ref} className="mx-auto max-w-full"/></div>
  <button className="btn" onClick={()=>window.print()}>طباعة</button><a className="ghost" target="_blank" rel="noreferrer" href={`https://wa.me/2${v.phone}?text=${encodeURIComponent(text)}`}>إرسال على واتساب</a></div>}
