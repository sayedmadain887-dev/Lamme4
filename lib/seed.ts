import type {DB,Booking} from "./store";
// بيانات وهمية للعرض، تتولد بتاريخ اليوم
export function makeSeed():DB{
 const now=Date.now(),iso=(m:number)=>new Date(now-m*60000).toISOString(),day=new Date().toLocaleDateString("en-CA");
 const car=(id:string,owner:string,phone:string,brand:string,model:string,color:string)=>({id,owner,phone,brand,model,color,plate:`س ص ${id}${id}${id}`,consent:true,notes:[],outside:[]});
 const task=(dept:"wash"|"clean"|"tech",services:string[],state:"waiting"|"progress"|"done",m:number,owner?:string)=>({dept,services,state,employee:"",note:"",work:"",materials:[],arrived:iso(m),owner,since:state==="progress"?iso(10):undefined,end:state==="done"?iso(5):undefined,activeMs:state==="done"?1500000:0});
 const order=(id:string,services:string[],total:number,status:number,x:Partial<Booking>={}):Booking=>({id,vid:id,cat:"wash",services,total,date:day,time:"11:30",notes:"",status,paid:false,queue:+id,source:"web",...x});
 return {vehicles:[car("1","أحمد (تجريبي)","01000000000","تويوتا","كورولا","أبيض"),car("2","منى (تجريبي)","01100000002","كيا","سيراتو","أسود"),car("3","خالد (تجريبي)","01200000003","هيونداي","إلنترا","فضي"),car("4","سارة (تجريبي)","01500000004","بي إم دبليو","320","أزرق"),car("5","عمر (تجريبي)","01000000005","مرسيدس","C180","رمادي")],
 bookings:[order("1",["تغيير الزيت والفلتر"],900,4,{date:"2026-05-10",paid:true,delivered:true,final:900}),
  order("2",["غسيل فاخر","فحص كمبيوتر"],600,1,{tasks:[task("wash",["غسيل فاخر"],"waiting",30),task("tech",["فحص كمبيوتر"],"waiting",30)],notes:"خلي بالك من الجنوط"}),
  order("3",["تنظيف داخلي عميق"],800,2,{source:"walk",tasks:[task("clean",["تنظيف داخلي عميق"],"progress",45,"clean1")]}),
  order("4",["تلميع وشمع"],600,3,{tasks:[task("wash",["تلميع وشمع"],"done",90,"wash2")]}),
  order("5",["غسيل فاخر","معالجة الجلد"],750,0,{queue:undefined,time:"17:30"})],
 points:[{phone:"01000000000",date:"2026-05-10",text:"فاتورة 1",value:90,ref:"1"},{phone:"01000000000",date:"2026-05-10",text:"هدية ترحيب",value:60}],
 log:[{id:"N2",at:iso(5),text:"العربية رقم 4 جاهزة، كل الأقسام خلصت",bid:"4"},{id:"N1",at:iso(10),text:"قسم الكيماوي، كريم: بدأ العمل، عربية رقم 3",bid:"3"}],
 users:[{user:"wash1",pass:"1234",name:"أحمد",dept:"wash"},{user:"wash2",pass:"1234",name:"محمود",dept:"wash"},{user:"clean1",pass:"1234",name:"كريم",dept:"clean"},{user:"tech1",pass:"1234",name:"سامح",dept:"tech"}]}}
