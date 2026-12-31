"use client";
import Link from "next/link";import {usePathname} from "next/navigation";import {useEffect,useState} from "react";import {Menu,X,Gem} from "lucide-react";
const NAV=[["/","الرئيسية"],["/#services","خدماتنا"],["/#packs","الباقات والعروض"],["/#why","لماذا نحن؟"],["/#gallery","معرض الصور"],["/#about","من نحن"],["/#contact","تواصل معنا"]];
const APP=[["/live","البث المباشر"],["/track","تتبع الحجز"],["/account","حسابي"],["/loyalty","نقاط الولاء"],["/screen","شاشة الانتظار"],["/staff","دخول الموظفين"]];
export function Header(){
 const [open,setOpen]=useState(false);
 useEffect(()=>{try{document.documentElement.dataset.theme=localStorage.getItem("theme")||""}catch{}},[]);
 const staff=usePathname().startsWith("/staff");if(staff)return <header className="wrap py-3"><Link href="/staff" className="font-black">لمعان: نظام المركز</Link></header>;
 return <header className="sticky top-0 z-30 border-b border-accent/15 bg-bg/90 backdrop-blur">
  <div className="wrap flex items-center justify-between gap-3 py-3">
   <Link href="/" className="flex items-center gap-2 text-xl font-extrabold"><Gem className="text-accent"/>لمعان</Link>
   <nav className="hidden gap-4 text-sm xl:flex">{NAV.map(([h,t])=><Link key={h} href={h} className="hover:text-accent">{t}</Link>)}</nav>
   <div className="flex items-center gap-3"><Link href="/booking" className="btn">احجز</Link><button aria-label="القائمة" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
  </div>
  {open&&<div className="wrap grid grid-cols-2 gap-3 pb-4" onClick={()=>setOpen(false)}>{[...NAV,...APP].map(([h,t])=><Link key={h} href={h}>{t}</Link>)}</div>}
 </header>}
export function Footer(){return <footer className="mt-10 border-t border-accent/15 py-8 text-sm text-mute"><div className="wrap grid gap-5 sm:grid-cols-4">
 <b className="text-xl text-ink">لمعان</b>
 <div className="grid">{[...NAV.slice(0,3),...APP.slice(0,2)].map(([h,t])=><Link key={h} href={h}>{t}</Link>)}</div>
 <p>الغسيل والعناية<br/>التنظيف الكيميائي<br/>الصيانة الفنية</p>
 <p>هاتف: 0100 000 0000<br/>العنوان: يُضاف لاحقاً<br/>فيسبوك / إنستجرام (قريباً)</p>
</div><p className="wrap mt-5 flex flex-wrap gap-4"><Link href="/staff/dept/wash">🚿 دخول الغسيل</Link><Link href="/staff/dept/clean">🧪 دخول الكيماوي</Link><Link href="/staff/dept/tech">🔧 دخول الصيانة</Link><Link href="/staff/cashier">🧾 دخول الكاشير</Link></p><p className="wrap mt-3">© 2026 لمعان. نسخة عرض تجريبية، كل البيانات والأسعار غير حقيقية.</p></footer>}
