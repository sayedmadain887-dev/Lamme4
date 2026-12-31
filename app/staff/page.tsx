import Link from "next/link";
import {Reset} from "@/components/gate";
export default function Staff(){return <div className="sec"><h1 className="h2">نظام المركز (تجريبي)</h1><div className="grid3">{[["/staff/cashier","الكاشير"],["/staff/dept/wash","قسم الغسيل"],["/staff/dept/clean","قسم الكيماوي"],["/staff/dept/tech","قسم الصيانة"],["/screen","شاشة انتظار العملاء"],["/","الموقع الخارجي"]].map(([h,t])=><Link key={h} href={h} className="card text-2xl font-black">{t}</Link>)}</div><Reset/></div>}
