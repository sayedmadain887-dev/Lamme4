import {STOCK,addLog,DEPT,Task} from "./ops";
import type {DB,Booking} from "./store";
const same=(a:any,b:any)=>JSON.stringify(a)===JSON.stringify(b);
const obj=(x:any)=>!!x&&typeof x==="object"&&!Array.isArray(x);
const keys=(a:any[])=>{const n:Record<string,number>={};return a.map(x=>{const k=String(x.id??x.user??(x.state?x.dept:undefined)??("min" in x?x.item:undefined)??JSON.stringify(x));n[k]=(n[k]??0)+1;return k+"#"+n[k]})};
// يدمج تغييرات الجهاز فقط فوق أحدث نسخة، فلا يمسح شغل جهاز آخر
export function merge(base:any,next:any,cur:any):any{
 if(same(base,next))return cur;
 if(Array.isArray(next)&&[next,cur??[],base??[]].every(a=>a.every(obj))){const b=base??[],c=cur??[],bk=keys(b),nk=keys(next),ck=keys(c);
  const out=c.flatMap((x:any,i:number)=>{const j=nk.indexOf(ck[i]),o=bk.indexOf(ck[i]);if(j<0)return o<0?[x]:[];return [o<0?x:merge(b[o],next[j],x)]});
  const fresh=next.filter((_:any,i:number)=>!bk.includes(nk[i])&&!ck.includes(nk[i]));return fresh[0]?.text&&fresh[0]?.at?[...fresh,...out]:[...out,...fresh]}
 if(obj(next)&&obj(cur)&&obj(base)){const r:any={...cur};for(const k of new Set([...Object.keys(base),...Object.keys(next)])){
   if(!(k in next))delete r[k];else if(k==="settings"){if(!same(base[k],next[k]))r[k]=next[k]}else if(k==="qty"&&"min" in next)r[k]=cur.qty+next.qty-base.qty;else r[k]=merge(base[k],next[k],cur[k])}return r}
 return next}
export const ready=(db:DB):DB=>({...db,bookings:db.bookings.map(b=>!b.tasks?.length||b.paid||b.cancelled?b:{...b,status:b.tasks.every(t=>t.state==="done")?3:b.tasks.some(t=>t.state!=="waiting")?2:1})});
const stop=(t:Task)=>(t.activeMs??0)+(t.since?Date.now()-Date.parse(t.since):0);
export function act(db:DB,m:any):DB|string{
 const u=db.users?.find(u=>u.user===m.user);if(!u)return "حساب غير معروف";const dept=u.dept as Task["dept"];const now=new Date().toISOString();
 const mine=(b:Booking)=>b.tasks?.find(t=>t.dept===dept);const busy=db.bookings.some(b=>!b.cancelled&&mine(b)?.owner===u.user&&mine(b)?.state==="progress");
 const b=m.type==="claim"?db.bookings.filter(b=>!b.cancelled&&!b.paid&&mine(b)?.state==="waiting").sort((x,y)=>Number(y.urgent??0)-Number(x.urgent??0)||String(mine(x)!.arrived).localeCompare(String(mine(y)!.arrived)))[0]:db.bookings.find(b=>b.id===m.bid);
 if(m.type==="claim"&&busy)return "خلّص أو أوقف مهمتك الحالية الأول";
 const t=b&&mine(b);if(!b||!t||b.cancelled)return "لا توجد مهمة";
 if(m.type!=="claim"&&(t.owner!==u.user||t.state==="done"))return "المهمة ليست معك";
 let n={...t},text="",alert="",stock=db.stock??STOCK,moves=db.moves??[],requests=db.requests??[],photos=b.photos,quick=db.quick;
 if(m.type==="claim"){n={...n,owner:u.user,state:"progress",since:now,start:now};text=alert="بدأ العمل"}
 if(m.type==="pause"){n={...n,state:"paused",activeMs:stop(t),since:undefined};text=alert="أوقف المهمة"}
 if(m.type==="resume"){if(busy)return "أوقف المهمة الحالية الأول";n={...n,state:"progress",since:now};text=alert="استكمل المهمة"}
 if(m.type==="check"){n.checks=m.checks;n.qc=false}
 if(m.type==="qc"){n.qc=true;text=alert="في فحص الجودة السريع"}
 if(m.type==="done"){if(!t.qc||t.state!=="progress")return "لازم فحص الجودة الأول";n={...n,state:"done",end:now,activeMs:stop(t),since:undefined};text=alert="خلص شغله"}
 if(m.type==="note"){n.note=[t.note,m.text].filter(Boolean).join(" | ");text=`ملاحظة: ${m.text}`}
 if(m.type==="issue")text=alert=`بلاغ: ${m.text}`;
 if(m.type==="photo"){n={...n,[m.kind]:m.src};photos=[...(photos??[]),m.src];text="أضاف صورة"}
 if(m.type==="use"){const s=stock.find(s=>s.item===m.item);if(!s||!(m.qty>0)||s.qty<m.qty)return "الكمية غير متاحة، اطلب خامة";stock=stock.map(x=>x===s?{...x,qty:x.qty-m.qty}:x);n.materials=[...t.materials,{item:m.item,qty:m.qty}];moves=[{at:now,item:m.item,qty:-m.qty,bid:b.id,dept},...moves];text=`استهلك ${m.qty} ${m.item}`}
 if(m.type==="request"){requests=[...requests,{id:Date.now(),item:m.item,qty:m.qty,dept,done:false}];if(!stock.some(s=>s.item===m.item))stock=[...stock,{item:m.item,qty:0,min:1}];quick={...quick,[dept]:[...new Set([...(m.quick??[]),m.item])]};text=alert=`يطلب ${m.qty} ${m.item}`}
 let out:DB={...db,stock,moves,requests,quick,bookings:db.bookings.map(x=>x.id===b.id?{...x,photos,tasks:x.tasks!.map(k=>k.dept===dept?n:k)}:x)};
 if(text)out.activity=[{id:m.op,at:now,user:u.user,text:`${text} (عربية ${b.id})`,bid:b.id},...(db.activity??[])].slice(0,300);
 if(alert)out=addLog(out,`${DEPT[dept]}، ${u.name}: ${alert}، عربية رقم ${b.id}`,b.id);
 if(m.type==="done"&&out.bookings.find(x=>x.id===b.id)!.tasks!.every(k=>k.state==="done"))out=addLog(out,`العربية رقم ${b.id} جاهزة، كل الأقسام خلصت`,b.id);
 return out}
