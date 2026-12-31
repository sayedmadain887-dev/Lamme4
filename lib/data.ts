export const CATS=[
{id:"wash",name:"الغسيل والعناية",desc:"غسيل يدوي دقيق وحماية للطلاء.",services:[["غسيل فاخر",250],["تلميع وشمع",600],["نانو سيراميك",3500]]},
{id:"clean",name:"التنظيف والمعالجة الكيميائية",desc:"تنظيف عميق ومعالجة للمقصورة والمحرك.",services:[["تنظيف داخلي عميق",800],["معالجة الجلد",500],["تنظيف المحرك",400]]},
{id:"tech",name:"الصيانة والخدمات الفنية",desc:"فحص وصيانة على يد فنيين متخصصين.",services:[["تغيير الزيت والفلتر",900],["فحص كمبيوتر",350],["صيانة الفرامل",1200]]},
] as const;
export const PACKS=[
{name:"لمعة الأسبوع",price:450,cat:"wash",items:["غسيل فاخر","تلميع وشمع"],hot:false},
{name:"تجديد المقصورة",price:1100,cat:"clean",items:["تنظيف داخلي عميق","معالجة الجلد"],hot:true},
{name:"اطمئنان السفر",price:1100,cat:"tech",items:["تغيير الزيت والفلتر","فحص كمبيوتر"],hot:false}];
export const STATUS=["تم استلام الحجز","تم تأكيد الحجز","السيارة قيد الخدمة","الخدمة مكتملة","السيارة جاهزة للاستلام"];
export const REWARDS=[["غسيل مجاني",100],["خصم 300 ج.م",250],["تنظيف داخلي مجاني",600]] as const;
export const TIMES=["10:00","11:30","13:00","14:30","16:00","17:30","19:00"];
export const PHONE="201000000000"; // رقم تجريبي
const u=(id:string)=>`https://images.unsplash.com/photo-${id}?fm=jpg&q=70&w=1600&auto=format&fit=crop`;
// صور من Unsplash، استبدلها بصور المركز الحقيقية
export const IMG={car:u("1652454420939-c4a80fe071c5"),wash:u("1694678505383-676d78ea3b96"),inside:u("1652454449601-e83b62eabe94"),tire:u("1708805282683-50a060eba80f"),classic:u("1661291800301-33d063d03599")};
export const MORE=[u("1619431856706-ca2cc58258f6"),u("1708805282695-ef186db20192")];
export const isOff=(date:string,time:string)=>!!date&&!!time&&new Date(date+"T12:00").getDay()<=2&&time<="13:00";
