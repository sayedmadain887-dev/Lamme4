export const uid=(p:string)=>p+"-"+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,4).toUpperCase();
export const digits=(s:string)=>s.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15));
export const today=()=>new Date().toLocaleDateString("en-CA");
