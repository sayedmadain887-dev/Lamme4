import {CATS,PACKS} from "./data";import type {DB,Booking} from "./store";
import {uid,today} from "./util";
export type Cat={id:"wash"|"clean"|"tech";name:string;desc:string;services:[string,number][]};
export type Pack={name:string;price:number;cat:string;items:string[];hot:boolean};
export type Settings={prices?:Record<string,number>;packs?:Pack[];off?:number;win?:number;banner?:string};
export type Task={dept:Cat["id"];services:string[];state:"waiting"|"progress"|"paused"|"done";start?:string;end?:string;employee:string;note:string;work:string;materials:{item:string;qty:number}[];before?:string;after?:string;arrived?:string;owner?:string;checks?:string[];qc?:boolean;activeMs?:number;since?:string};
export const DEPT={wash:"قسم الغسيل",clean:"قسم الكيماوي",tech:"قسم الصيانة"};
export const STATE={waiting:"في الانتظار",progress:"جارٍ العمل",paused:"متوقفة",done:"مكتملة"};
export const STOCK=[{item:"شامبو (لتر)",qty:40,min:10},{item:"شمع (علبة)",qty:15,min:5},{item:"منظف جلد (لتر)",qty:8,min:3},{item:"زيت محرك (لتر)",qty:60,min:20},{item:"فلتر زيت",qty:12,min:4},{item:"تيل فرامل (طقم)",qty:6,min:2}];
export function catalog(db:DB|null){const s=db?.settings??{};
 return {cats:CATS.map(c=>({...c,services:c.services.map(([n,p])=>[n,s.prices?.[n]??p] as [string,number])})) as Cat[],packs:(s.packs??PACKS) as Pack[],off:s.off??20,win:s.win??15,banner:s.banner??""}}
export const priceOf=(db:DB,name:string)=>catalog(db).cats.flatMap(c=>c.services).find(s=>s[0]===name)?.[1]??0;
export const addLog=(db:DB,text:string,bid?:string):DB=>({...db,log:[{id:uid("N"),at:new Date().toISOString(),text,bid},...(db.log??[])].slice(0,150)});
export function split(db:DB,b:Booking):Task[]{return catalog(db).cats.flatMap(c=>{const services=b.services.filter(n=>c.services.some(s=>s[0]===n));if(!services.length)return [];
 const old=b.tasks?.find(t=>t.dept===c.id);if(!old)return [{dept:c.id,services,state:"waiting",employee:"",note:"",work:"",materials:[],arrived:new Date().toISOString()} as Task];
 return [services.length>old.services.length&&old.state==="done"?{...old,services,state:"waiting",owner:undefined,qc:false,arrived:new Date().toISOString()}:{...old,services}]})}
export const queueNo=(db:DB,date:string)=>Math.max(0,...db.bookings.filter(b=>b.date===date).map(b=>b.queue??0))+1;
export function total(db:DB,b:Booking){const added=b.added??[];const orig=b.services.filter(n=>!added.some(a=>a.name===n));const sum=orig.reduce((a,n)=>a+priceOf(db,n),0);const ratio=sum?b.total/sum:1;
 const skip=(b.skipped??[]).reduce((a,n)=>a+(added.find(x=>x.name===n)?.price??priceOf(db,n)*ratio),0);
 return Math.max(0,Math.round(b.total+added.reduce((a,x)=>a+x.price,0)-skip+(b.expense??0)))}
export const shrink=(file:File)=>new Promise<string>((res,rej)=>{const img=new Image();const url=URL.createObjectURL(file);img.onload=()=>{const k=Math.min(1,700/img.width);const c=document.createElement("canvas");c.width=img.width*k;c.height=img.height*k;c.getContext("2d")!.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",.6))};img.onerror=rej;img.src=url});
export {today};
