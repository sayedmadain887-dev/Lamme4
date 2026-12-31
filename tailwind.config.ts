import type { Config } from "tailwindcss";
const v=(n:string)=>`rgb(var(--${n}) / <alpha-value>)`;
export default {content:["./app/**/*.tsx","./components/**/*.tsx"],theme:{extend:{colors:{bg:v("bg"),card:v("card"),accent:v("accent"),ink:v("ink"),mute:v("mute")}}}} satisfies Config;
