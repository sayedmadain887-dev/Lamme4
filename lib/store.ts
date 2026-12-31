"use client";
import type {Task,Settings} from "./ops";
import {uid,today} from "./util";
export {uid,today};
import {makeSeed} from "./seed";
import {merge,act,ready} from "./server";
import {useEffect,useState} from "react";
export type Vehicle={id:string;owner:string;phone:string;brand:string;model:string;color:string;plate:string;consent:boolean;notes:string[];outside:{date:string;text:string}[]};
export type Booking={id:string;vid:string;cat:string;services:string[];total:number;date:string;time:string;notes:string;image?:string;status:number;paid:boolean;photos?:string[];source?:"walk"|"web";urgent?:boolean;queue?:number;condition?:string;tasks?:Task[];added?:{name:string;price:number}[];skipped?:string[];expense?:number;final?:number;method?:string;paidAt?:string;cancelled?:boolean;delivered?:boolean};
export type DB={users?:{user:string;pass:string;name:string;dept:string}[];quick?:Record<string,string[]>;activity?:{id:string;at:string;user:string;text:string;bid?:string}[];ops?:string[];settings?:Settings;log?:{id:string;at:string;text:string;bid?:string}[];seen?:string;stock?:{item:string;qty:number;min:number}[];moves?:{at:string;item:string;qty:number;bid?:string;dept:string}[];requests?:{id:number;item:string;qty:number;dept:string;done:boolean}[];vehicles:Vehicle[];bookings:Booking[];offers?:{phone:string;code:string;used:boolean}[];points:{phone:string;date:string;text:string;value:number;ref?:string}[]};
const KEY="lamaan-demo-v9";
export const nextId=(l:{id:string}[])=>String(Math.max(0,...l.map(x=>+x.id||0))+1);
export const daysSince=(d:string)=>Math.floor((Date.now()-new Date(d).getTime())/864e5);
export const lastVisit=(db:DB,vid:string)=>db.bookings.filter(b=>b.vid===vid&&b.status>=3).map(b=>b.date).sort().pop();
export const addMonths=(d:string,m:number)=>{const x=new Date(d);x.setMonth(x.getMonth()+m);return x.toISOString().slice(0,10)};
let memory:DB|null=null;
function load():DB{try{const x=localStorage.getItem(KEY);if(x)return JSON.parse(x)}catch{}return memory??(memory=makeSeed())}
function write(d:DB){memory=d;try{localStorage.setItem(KEY,JSON.stringify(d))}catch{dispatchEvent(new CustomEvent("db-error",{detail:"مساحة المتصفح ممتلئة، امسح البيانات التجريبية من صفحة الموظفين"}));return false}dispatchEvent(new Event("db-change"));return true}
export const resetDemo=()=>{localStorage.removeItem(KEY);location.reload()};
export function send(body:{type:string;[k:string]:unknown}){const cur=load();const res=body.type==="merge"?merge(body.base,body.next,cur):act(cur,{...body,op:uid("OP")});
 if(typeof res==="string"){dispatchEvent(new CustomEvent("db-error",{detail:res}));return false}return write(ready(res))}
export function useDB(){
 const [db,set]=useState<DB|null>(null);const [error,setError]=useState("");
 useEffect(()=>{const sync=()=>set(load());const fail=(e:Event)=>setError((e as CustomEvent).detail);
  if(!localStorage.getItem(KEY))write(load());sync();addEventListener("storage",sync);addEventListener("db-change",sync);addEventListener("db-error",fail);
  return()=>{removeEventListener("storage",sync);removeEventListener("db-change",sync);removeEventListener("db-error",fail)}},[]);
 const save=(n:DB)=>{if(!db)return false;setError("");return send({type:"merge",base:db,next:n})};
 return {db,save,error,online:true};
}
