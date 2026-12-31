"use client";
import {useEffect,useState} from "react";import {usePathname} from "next/navigation";import Link from "next/link";import {useDB} from "@/lib/store";import {catalog} from "@/lib/ops";
import {ArrowUp,Palette,CloudRain,Wind,Sun} from "lucide-react";
const COLORS=[["","#e61c2d"],["blue","#006ef5"],["orange","#e85800"],["green","#009664"],["purple","#7c3aed"]];
export function Fx(){
 const path=usePathname();const [load,setLoad]=useState(true);const [p,setP]=useState(0);const [open,setOpen]=useState(false);
 useEffect(()=>{const t=setTimeout(()=>setLoad(false),1400);
  const sc=()=>setP(scrollY/(document.body.scrollHeight-innerHeight||1));
  const mv=(e:PointerEvent)=>{const r=document.documentElement.style;r.setProperty("--x",e.clientX+"px");r.setProperty("--y",e.clientY+"px");if(location.pathname.startsWith("/staff"))return;
   document.querySelectorAll<HTMLElement>(".card").forEach(c=>{const b=c.getBoundingClientRect();const inside=e.pointerType==="mouse"&&e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom;
    c.style.transform=inside?`perspective(700px) rotateY(${((e.clientX-b.left)/b.width-.5)*8}deg) rotateX(${(.5-(e.clientY-b.top)/b.height)*8}deg)`:""})};
  addEventListener("scroll",sc);addEventListener("pointermove",mv);return()=>{clearTimeout(t);removeEventListener("scroll",sc);removeEventListener("pointermove",mv)}},[]);
 const theme=(t:string)=>{document.documentElement.dataset.theme=t;try{localStorage.setItem("theme",t)}catch{}};
 return <>
 {load&&<div className="fixed inset-0 z-[60] grid place-content-center gap-4 bg-bg text-center"><b className="rise text-6xl font-black">لمعان</b><div className="h-1 w-52 bg-ink/10"><div className="h-full bg-accent" style={{animation:"fill 1.3s both"}}/></div></div>}
 <div className="fixed inset-x-0 top-0 z-50 h-1 origin-right bg-accent" style={{transform:`scaleX(${p})`}}/><div className="glow"/>
 <div className="fixed bottom-5 right-5 z-40 flex flex-col items-center gap-2">
  {p>.15&&<button aria-label="لأعلى" className="btn !p-3" onClick={()=>scrollTo({top:0})}><ArrowUp/></button>}
  {open&&COLORS.map(([t,c])=><button key={t} aria-label={"لون "+(t||"red")} onClick={()=>theme(t)} className="rise h-9 w-9 rounded-full border-2 border-white" style={{background:c}}/>)}
  <button aria-label="تغيير الألوان" onClick={()=>setOpen(!open)} className="btn !p-3"><Palette/></button></div>
 {path!=="/live"&&!path.startsWith("/staff")&&<Link href="/live" className="fixed right-20 bottom-6 z-30 flex items-center gap-2 rounded-full bg-black/80 px-4 py-2 text-sm font-bold text-white"><span className="h-2 w-2 animate-ping rounded-full bg-accent"/>البث المباشر</Link>}
 </>}
export function Count({to,label}:{to:number;label:string}){
 const [n,setN]=useState(0);useEffect(()=>{let i=0;const t=setInterval(()=>{i++;setN(Math.round(to*i/40));if(i>=40)clearInterval(t)},40);return()=>clearInterval(t)},[to]);
 return <div className="card text-center"><b className="text-5xl font-black text-accent">{n}</b><p>{label}</p></div>}
export function Weather(){
 const [w,setW]=useState<"rain"|"dust"|"clear"|"load"|"error">("load");const [sim,setSim]=useState(false);
 useEffect(()=>{fetch("https://api.open-meteo.com/v1/forecast?latitude=30.04&longitude=31.24&daily=precipitation_probability_max,wind_gusts_10m_max&timezone=auto&forecast_days=3").then(r=>r.json()).then(j=>setW(Math.max(...j.daily.precipitation_probability_max)>=40?"rain":Math.max(...j.daily.wind_gusts_10m_max)>=45?"dust":"clear")).catch(()=>setW("error"))},[]);
 const T={rain:[CloudRain,"متوقع مطر خلال 3 أيام. احمِ الطلاء بالشمع أو اغسل بعد المطر."],dust:[Wind,"رياح قوية وأتربة محتملة خلال 3 أيام. جهّز لغسلة بعدها."],clear:[Sun,"الجو مناسب، وقت ممتاز للتلميع."],load:[Sun,"جارٍ قراءة حالة الجو…"],error:[Sun,"تعذر قراءة حالة الجو الآن."]} as const;
 const [I,text]=T[w];
 return <div className="wrap mt-10"><div className="card flex flex-wrap items-center gap-4 !border-accent"><I size={40} className="animate-bounce text-accent"/><div className="flex-1"><b>تنبيه الجو (القاهرة){sim&&" - محاكاة"}</b><p>{text}</p></div><Link href="/booking?cat=wash" className="btn">احجز غسلة</Link>
  <div className="flex w-full gap-3 text-sm text-mute">تجربة:{(["rain","dust","clear"] as const).map((k,i)=><button key={k} className="underline" onClick={()=>{setW(k);setSim(true)}}>{["مطر","تراب","صحو"][i]}</button>)}</div></div></div>}
export function OffPeak(){
 const {db}=useDB();
 return <section className="wrap mt-10"><div className="flow p-8 text-white" style={{borderRadius:"40px 6px"}}><h2 className="text-3xl font-black">عروض الساعات الهادئة: خصم {catalog(db).off}%</h2><p className="my-3">من الأحد إلى الثلاثاء، مواعيد 10:00 و11:30 و13:00. الخصم يتطبق تلقائياً.</p><Link href="/booking" className="inline-block rounded-full bg-white px-6 py-3 font-black text-black transition hover:scale-110">احجز بالخصم</Link></div></section>}
