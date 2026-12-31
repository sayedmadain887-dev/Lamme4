"use client";
import {usePathname} from "next/navigation";import {IMG} from "@/lib/data";
export default function Template({children}:{children:React.ReactNode}){
 const p=usePathname();if(p==="/"||p.startsWith("/staff")||p==="/screen")return <>{children}</>;
 return <><div className="relative h-52 overflow-hidden"><img src={p.startsWith("/booking")?IMG.wash:p.startsWith("/vehicle")?IMG.classic:IMG.inside} alt="" className="zoom h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-bg to-bg/20"/></div><div className="rise">{children}</div></>}
