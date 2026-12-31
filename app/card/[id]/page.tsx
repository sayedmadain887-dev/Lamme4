"use client";
import Link from "next/link";import {useParams} from "next/navigation";import {useEffect,useState} from "react";import {QRCodeSVG} from "qrcode.react";import {useDB} from "@/lib/store";
export default function Card(){
 const {id}=useParams<{id:string}>();const {db}=useDB();const [origin,setO]=useState("");useEffect(()=>setO(location.origin),[]);
 const v=db?.vehicles.find(v=>v.id===id);if(!v)return <p className="sec">{db?"لا توجد سيارة بهذا الرقم":"جارٍ التحميل…"}</p>;
 return <div className="sec grid justify-items-center gap-5"><div className="printable flow w-full max-w-md p-6 text-white shadow-2xl" style={{borderRadius:"28px"}}><b className="text-3xl font-black">لمعان VIP</b><div className="mt-5 flex items-end justify-between gap-4"><div><p className="text-2xl font-black">{v.brand} {v.model}</p><p>{v.color} {v.plate}</p><p dir="ltr">{v.id}</p></div><div className="rounded-xl bg-white p-2"><QRCodeSVG value={`${origin}/vehicle/${v.id}`} size={110}/></div></div></div>
  <button className="btn" onClick={()=>window.print()}>طباعة الكارت</button><Link className="ghost" href={`/vehicle/${v.id}`}>ملف السيارة</Link></div>}
