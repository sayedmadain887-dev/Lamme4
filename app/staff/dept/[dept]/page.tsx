"use client";
import {useParams} from "next/navigation";import {useEffect,useState} from "react";
import {useDB,send,Booking} from "@/lib/store";import {DEPT,STATE,STOCK,Task,shrink} from "@/lib/ops";import {CHECKS,QUICK} from "@/lib/checks";
const TABS=[["task","🚗 مهمتي"],["queue","⏳ الطابور"],["done","✅ المكتملة"],["req","📦 طلباتي"],["note","🔔 التنبيهات"],["me","📊 نشاطي"]];
const ISSUES=["⚠️ مشكلة في العربية","📦 خامة ناقصة","🙋 محتاج مساعدة","⏰ تأخير"];
const mins=(ms:number)=>`${Math.floor(ms/60000)} د`;
export default function Page(){
 const {dept}=useParams<{dept:Task["dept"]}>();const {db,error,online}=useDB();
 const [name,setName]=useState("");const [f,setF]=useState({user:"",pass:""});const [bad,setBad]=useState("");
 useEffect(()=>setName(sessionStorage.getItem("emp-"+dept)??""),[dept]);
 if(!db)return <p className="sec">جارٍ الاتصال بالسيرفر…</p>;
 const me=db.users?.find(u=>u.user===name&&u.dept===dept);
 const login=()=>{const u=db.users?.find(u=>u.user===f.user.trim()&&u.pass===f.pass&&u.dept===dept);if(!u)return setBad("بيانات غير صحيحة لهذا القسم");sessionStorage.setItem("emp-"+dept,u.user);setName(u.user)};
 if(!me)return <div className="sec max-w-sm"><div className="card grid gap-3"><h1 className="text-2xl font-black">{DEPT[dept]}</h1><input className="input" dir="ltr" placeholder="اسم المستخدم" value={f.user} onChange={e=>setF({...f,user:e.target.value})}/><input className="input" type="password" placeholder="كلمة السر" value={f.pass} onChange={e=>setF({...f,pass:e.target.value})} onKeyDown={e=>e.key==="Enter"&&login()}/><button className="btn" onClick={login}>دخول</button><button className="ghost" onClick={()=>{const u=db.users?.find(u=>u.dept===dept);if(u){sessionStorage.setItem("emp-"+dept,u.user);setName(u.user)}}}>دخول تجريبي بضغطة</button><p className="text-accent">{bad}</p></div></div>;
 return <div className="wrap py-4"><div className="flex justify-between"><h1 className="text-2xl font-black">{DEPT[dept]}: {me.name}</h1><button className="ghost" onClick={()=>{sessionStorage.removeItem("emp-"+dept);setName("")}}>خروج</button></div>
  {!online&&<p className="my-2 rounded bg-amber-600 p-2 text-white">الاتصال مقطوع. شغلك محفوظ وهيتبعت لما يرجع.</p>}{error&&<p className="my-2 text-accent">{error}</p>}<Work db={db} dept={dept} user={me.user}/></div>}
function Work({db,dept,user}:{db:NonNullable<ReturnType<typeof useDB>["db"]>;dept:Task["dept"];user:string}){
 const [tab,setTab]=useState("task");
 const all=db.bookings.filter(b=>!b.cancelled).flatMap(b=>(b.tasks??[]).filter(t=>t.dept===dept).map(t=>({b,t})));
 const queue=all.filter(x=>x.t.state==="waiting"&&!x.b.paid).sort((x,y)=>Number(y.b.urgent??0)-Number(x.b.urgent??0)||String(x.t.arrived).localeCompare(String(y.t.arrived)));
 const mine=all.filter(x=>x.t.owner===user);const cur=mine.find(x=>x.t.state==="progress");const paused=mine.filter(x=>x.t.state==="paused");const done=mine.filter(x=>x.t.state==="done");
 const today=done.filter(x=>x.t.end&&new Date(x.t.end).toDateString()===new Date().toDateString());
 const avg=done.length?done.reduce((a,x)=>a+(x.t.activeMs??0),0)/done.length:0;
 const stats=[["جديدة",queue.length],["متوقفة",paused.length],["خلصت النهارده",today.length],["إجمالي عربياتي",done.length]] as const;
 return <><div className="my-3 flex gap-2 overflow-x-auto">{TABS.map(([k,l])=><button key={k} className={`whitespace-nowrap rounded-xl px-4 py-2 font-bold ${tab===k?"bg-accent text-white":"bg-card"}`} onClick={()=>setTab(k)}>{l}{k==="queue"&&` (${queue.length})`}</button>)}</div>
  {tab==="task"&&<><div className="mb-3 grid grid-cols-4 gap-2 text-center text-sm">{stats.map(([l,n])=><div key={l} className="rounded-xl bg-card p-2"><b className="block text-2xl text-accent">{n}</b>{l}</div>)}</div>
   {cur?<Current key={cur.b.id} {...cur} db={db} user={user}/>:<div className="card text-center">{queue.length?<><p>العربية التالية</p><b className="text-7xl font-black text-accent">{queue[0].b.id}</b><p>{queue[0].t.services.join("، ")}</p><button className="btn mt-3 w-full !py-5 text-2xl" onClick={()=>send({type:"claim",user})}>▶ استلم وابدأ</button></>:<p className="text-xl">لا توجد عربيات في الطابور 👌</p>}</div>}
   {paused.map(({b})=><button key={b.id} className="ghost mt-2 w-full" onClick={()=>send({type:"resume",user,bid:b.id})}>⏸ عربية {b.id} متوقفة، اضغط للاستكمال</button>)}</>}
  {tab==="queue"&&queue.map(({b,t},i)=><p key={b.id} className="mb-1 flex justify-between rounded-lg bg-card px-3 py-2"><span>{i+1}. عربية {b.id}{b.urgent&&" 🔥 مستعجل"}</span><span>{t.services.join("، ")}</span></p>)}
  {tab==="done"&&done.map(({b,t})=><p key={b.id} className="mb-1 rounded-lg bg-card px-3 py-2">عربية {b.id}: {t.services.join("، ")} ({mins(t.activeMs??0)})</p>)}
  {tab==="req"&&db.requests?.filter(r=>r.dept===dept).map(r=><p key={r.id} className="mb-1 rounded-lg bg-card px-3 py-2">{r.qty} {r.item}: {r.done?"✅ تم التوريد":"⏳ عند الكاشير"}</p>)}
  {tab==="note"&&queue.map(({b,t})=><p key={b.id} className="mb-1 rounded-lg bg-card px-3 py-2">🔔 عربية {b.id} وصلت {t.arrived&&new Date(t.arrived).toLocaleTimeString("ar-EG")}</p>)}
  {tab==="me"&&<><p className="mb-2">متوسط وقت المهمة: {mins(avg)} (للمتابعة فقط، الجودة أولاً)</p>{db.activity?.filter(a=>a.user===user).map(a=><small key={a.id} className="block">{new Date(a.at).toLocaleString("ar-EG")}: {a.text}</small>)}</>}</>}
function Current({b,t,db,user}:{b:Booking;t:Task;db:NonNullable<ReturnType<typeof useDB>["db"]>;user:string}){
 const [text,setText]=useState("");const [item,setItem]=useState("");const [qty,setQty]=useState(1);const [lock,setLock]=useState(false);const [,tick]=useState(0);
 useEffect(()=>{const i=setInterval(()=>tick(n=>n+1),30000);return()=>clearInterval(i)},[]);
 const v=db.vehicles.find(v=>v.id===b.vid)!;const go=(type:string,o:object={})=>send({type,user,bid:b.id,...o});
 const items=t.services.flatMap(s=>(CHECKS[s]??[s]).map(c=>`${s}: ${c}`));const checks=t.checks??[];const all=items.every(i=>checks.includes(i));
 const quick=db.quick?.[t.dept]??QUICK[t.dept];const stock=db.stock??STOCK;
 const use=(i:string)=>{setLock(true);go("use",{item:i,qty:1});setTimeout(()=>setLock(false),2500)};
 const prev=db.bookings.filter(x=>x.vid===b.vid&&x.id!==b.id).flatMap(x=>x.tasks??[]).map(x=>x.note).filter(Boolean);
 return <div className={`card grid gap-3 !p-4 ${b.urgent?"!border-4 !border-accent":""}`}><div className="flex justify-between"><b className="text-4xl text-accent">عربية {b.id}</b><span>⏱ {mins((t.activeMs??0)+(t.since?Date.now()-Date.parse(t.since):0))}{b.urgent&&" 🔥"}</span></div>
  <p><b>{v.brand} {v.model}</b> {v.color} {v.plate}. {v.owner}. ملف رقم {v.id}. {STATE[t.state]}. وصلت {t.arrived&&new Date(t.arrived).toLocaleTimeString("ar-EG")}</p>{b.notes&&<p>📝 {b.notes}</p>}{b.condition&&<p>🔍 {b.condition}</p>}{prev.length>0&&<p className="text-mute">ملاحظات سابقة: {prev.join("، ")}</p>}
  <div className="grid gap-1.5 md:grid-cols-2">{items.map(i=>{const on=checks.includes(i);return <button key={i} className={`rounded-lg p-3 text-right ${on?"bg-green-600 text-white":"bg-bg"}`} onClick={()=>go("check",{checks:on?checks.filter(c=>c!==i):[...checks,i]})}>{on?"✅":"⬜"} {i}</button>})}</div>
  <b>🧴 خامات بضغطة (كل ضغطة = 1)</b><div className="flex flex-wrap gap-2">{quick.map(i=><button key={i} disabled={lock} className="ghost disabled:opacity-40" onClick={()=>use(i)}>+ {i} ({stock.find(s=>s.item===i)?.qty??0})</button>)}</div>{t.materials.length>0&&<small>المستخدم: {t.materials.map(m=>`${m.qty} ${m.item}`).join("، ")}</small>}
  <div className="flex gap-2"><input className="input" list="stk" placeholder="خامة تانية أو جديدة" value={item} onChange={e=>setItem(e.target.value)}/><datalist id="stk">{stock.map(s=><option key={s.item} value={s.item}/>)}</datalist><input type="number" min={1} className="input !w-20" value={qty} onChange={e=>setQty(+e.target.value)}/></div>
  <div className="flex gap-2"><button className="ghost" onClick={()=>item&&go("use",{item,qty})}>استخدمت</button><button className="ghost" onClick={()=>{if(item&&qty>0){go("request",{item,qty,quick});setItem("")}}}>اطلب وضيف للأزرار</button></div>
  <div className="grid grid-cols-2 gap-2">{(["before","after"] as const).map(k=><label key={k} className="ghost cursor-pointer text-center">📷 {k==="before"?"قبل":"بعد"}<input type="file" accept="image/*" capture="environment" className="hidden" onChange={async e=>{const f=e.target.files?.[0];if(f)go("photo",{kind:k,src:await shrink(f)})}}/>{t[k]&&<img src={t[k]} alt="" className="mt-2 rounded"/>}</label>)}</div>
  <input className="input" placeholder="ملاحظة أو تفاصيل البلاغ (اختياري)" value={text} onChange={e=>setText(e.target.value)}/>
  <div className="flex flex-wrap gap-2"><button className="ghost" onClick={()=>{if(text){go("note",{text});setText("")}}}>حفظ ملاحظة</button>{ISSUES.map(i=><button key={i} className="rounded-lg bg-bg px-3 py-2" onClick={()=>{go("issue",{text:`${i} ${text}`});setText("")}}>{i}</button>)}</div>
  <div className="flex gap-2"><button className="ghost" onClick={()=>go("pause")}>⏸ إيقاف</button><button className="btn flex-1 !py-4 text-xl" disabled={!all} onClick={()=>go(t.qc?"done":"qc")}>{!all?`علّم الخطوات (${checks.length}/${items.length})`:t.qc?"🏁 خلّصت":"🔎 فحص الجودة السريع"}</button></div></div>}
