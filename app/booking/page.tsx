"use client";
import Link from "next/link";import {useEffect,useState} from "react";
import {CATS,PACKS,TIMES,isOff} from "@/lib/data";import {digits} from "@/lib/util";import {catalog,addLog,shrink} from "@/lib/ops";import {useDB,nextId,today} from "@/lib/store";
const STEPS=["القسم","الخدمات","البيانات","الموعد","ملاحظات","المراجعة"];
const FIELDS=[["owner","اسم العميل"],["phone","رقم واتساب"],["brand","ماركة السيارة"],["model","موديل السيارة"],["color","لون السيارة"],["plate","رقم اللوحة (اختياري)"]] as const;
export default function Booking(){
 const {db,save,error}=useDB();const [step,setStep]=useState(0);const [err,setErr]=useState("");const [done,setDone]=useState<{id:string;vid:string}>();const [busy,setBusy]=useState(false);
 const [f,setF]=useState({owner:"",phone:"",brand:"",model:"",color:"",plate:"",cat:"",pack:"",services:[] as string[],date:"",time:"",notes:"",image:"",consent:false});
 const {cats,packs,off,win}=catalog(db);
 const up=(o:Partial<typeof f>)=>setF(x=>({...x,...o}));
 useEffect(()=>{if(!db)return;const q=new URLSearchParams(location.search);const p=packs.find(p=>p.name===q.get("pack"));
  if(p){up({cat:p.cat,pack:p.name,services:[...p.items]});setStep(2)}else if(q.get("cat")){up({cat:q.get("cat")!});setStep(1)}},[!db]);
 if(!db)return <p className="sec">جارٍ التحميل…</p>;
 const cat=cats.find(c=>c.id===f.cat);const pack=packs.find(p=>p.name===f.pack);
 const base=pack?pack.price:(cat?.services.filter(s=>f.services.includes(s[0])).reduce((a,s)=>a+s[1],0)??0);
 const offer=db.offers?.find(o=>o.phone===f.phone&&!o.used);const rate=isOff(f.date,f.time)?off/100:offer?win/100:0;const total=Math.round(base*(1-rate));
 const taken=(t:string)=>db.bookings.some(b=>!b.cancelled&&b.date===f.date&&b.time===t)||new Date(`${f.date}T${t}`)<new Date();
 const check=()=>step===0&&!f.cat?"اختر قسم الخدمة":step===1&&!f.services.length?"اختر خدمة واحدة على الأقل":
  step===2&&(!f.owner.trim()||!f.brand.trim()||!f.model.trim()||!f.color.trim())?"أكمل بيانات العميل والسيارة":step===2&&!/^01[0125]\d{8}$/.test(f.phone)?"اكتب رقم واتساب صحيح من 11 رقم":
  step===3&&(!f.date||f.date<today()||!f.time||taken(f.time))?"اختر يوماً وموعداً متاحاً":"";
 const next=()=>{const e=check();setErr(e);if(!e)setStep(step+1)};
 const confirm=()=>{if(taken(f.time)){setErr("الموعد لم يعد متاحاً");setStep(3);return}setBusy(true);setTimeout(()=>{
  const old=db.vehicles.find(v=>f.plate?v.plate===f.plate.trim():v.phone===f.phone&&v.brand===f.brand&&v.model===f.model&&v.color===f.color);
  const v=old??{id:nextId(db.vehicles),owner:f.owner,phone:f.phone,brand:f.brand,model:f.model,color:f.color,plate:f.plate.trim(),consent:f.consent,notes:[],outside:[]};
  const b={id:nextId(db.bookings),vid:v.id,cat:f.cat,services:f.services,total,date:f.date,time:f.time,notes:f.notes,image:f.image,status:0,paid:false};
  if(save(addLog({...db,offers:db.offers?.map(o=>o===offer&&!isOff(f.date,f.time)?{...o,used:true}:o),vehicles:old?db.vehicles.map(x=>x.id===v.id?{...x,consent:f.consent}:x):[...db.vehicles,v],bookings:[...db.bookings,b]},`حجز جديد من الموقع، رقم ${b.id}`,b.id)))setDone({id:b.id,vid:v.id});setBusy(false)},600)};
 const photo=(file?:File)=>{if(!file)return;shrink(file).then(image=>up({image})).catch(()=>setErr("تعذر قراءة الصورة"))};
 const summary=[["القسم",cat?.name],["الخدمات",f.services.join("، ")],...FIELDS.map(([k,l])=>[l,f[k]||"—"]),["الموعد",`${f.date} الساعة ${f.time}`],["ملاحظات",f.notes||"—"],["الخصم",rate?`${rate*100}%`:"—"],["الإجمالي (تجريبي)",`${total} ج.م`]];
 if(done)return <div className="sec max-w-xl"><div className="card rise text-center"><h1 className="h2">تم تأكيد حجزك التجريبي</h1><p>رقم الحجز</p><p className="text-3xl text-accent" dir="ltr">{done.id}</p><p>رقم السيارة الدائم: {done.vid}</p><p className="my-3 text-mute">{f.date} الساعة {f.time}. {f.services.join("، ")}</p><Link className="btn" href={`/track?id=${done.id}`}>تتبع الحجز</Link> <Link className="ghost" href={`/vehicle/${done.vid}`}>سجل السيارة</Link></div></div>;
 return <div className="sec max-w-2xl"><h1 className="h2">احجز موعدك</h1>
  <ol className="mb-5 grid grid-cols-6 gap-1 text-center text-xs">{STEPS.map((s,i)=><li key={s}><button disabled={i>step} onClick={()=>setStep(i)} className={`w-full border-t-4 pt-2 ${i<=step?"border-accent":"border-card text-mute"}`}>{s}</button></li>)}</ol>
  <div className="card grid gap-3">
  {step===0&&cats.map(c=><button key={c.id} className={f.cat===c.id?"btn":"ghost"} onClick={()=>up({cat:c.id,services:[],pack:""})}>{c.name}</button>)}
  {step===1&&cat?.services.map(([n,p])=><label key={n} className="flex gap-3"><input type="checkbox" checked={f.services.includes(n)} onChange={e=>up({pack:"",services:e.target.checked?[...f.services,n]:f.services.filter(x=>x!==n)})}/>{n} ({p} ج.م)</label>)}
  {step===2&&<>{FIELDS.map(([k,l])=><label key={k}>{l}<input className="input" value={f[k]} inputMode={k==="phone"?"tel":undefined} onChange={e=>up({[k]:k==="phone"?digits(e.target.value):e.target.value})}/></label>)}<label className="flex gap-2"><input type="checkbox" checked={f.consent} onChange={e=>up({consent:e.target.checked})}/>أوافق على تلقي تذكيرات المتابعة على واتساب</label></>}
  {step===3&&<><label>اليوم<input type="date" min={today()} className="input" value={f.date} onChange={e=>up({date:e.target.value,time:""})}/></label>{f.date&&<div className="flex flex-wrap gap-2">{TIMES.map(t=><button key={t} disabled={taken(t)} className={f.time===t?"btn":"ghost disabled:opacity-30"} onClick={()=>up({time:t})}>{t}{isOff(f.date,t)&&` (−${off}%)`}</button>)}</div>}</>}
  {step===4&&<><textarea className="input" rows={4} placeholder="ملاحظات وتفاصيل خاصة" value={f.notes} onChange={e=>up({notes:e.target.value})}/><label>صورة السيارة (اختياري)<input type="file" accept="image/*" className="input" onChange={e=>photo(e.target.files?.[0])}/></label>{f.image&&<img src={f.image} alt="صورة السيارة" className="max-h-48 rounded-xl"/>}</>}
  {step===5&&summary.map(([l,v])=><p key={l} className="flex justify-between gap-4"><span className="text-mute">{l}</span><span>{v}</span></p>)}
  {(err||error)&&<p role="alert" className="text-red-300">{err||error}</p>}
  <div className="flex justify-between"><button className="ghost" disabled={!step} onClick={()=>{setErr("");setStep(step-1)}}>السابق</button>{step<5?<button className="btn" onClick={next}>التالي</button>:<button className="btn" disabled={busy} onClick={confirm}>{busy?"جارٍ التأكيد…":"تأكيد الحجز"}</button>}</div></div></div>}
