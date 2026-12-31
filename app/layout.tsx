import "./globals.css";import {Fx} from "@/components/fx";import type {Metadata} from "next";import {Header,Footer} from "@/components/ui";
export const metadata:Metadata={title:"لمعان | مركز العناية بالسيارات (تجريبي)"};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ar" dir="rtl" suppressHydrationWarning><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap"/></head><body><Fx/><Header/><main className="min-h-screen">{children}</main><Footer/></body></html>}
