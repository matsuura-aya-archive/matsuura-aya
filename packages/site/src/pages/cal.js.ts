// 2008 のサイドバーのカレンダー（D-090）。出来事のある月日だけを持ち、押すとトップの「今日は何の日？」にその日を出す
import type { APIRoute } from "astro";
import { datedDays } from "../lib/dated.ts";

const script = `(function(){var D=${JSON.stringify(datedDays)},el=document.getElementById("cal");if(!el)return;var n=new Date(),y=n.getFullYear(),m=n.getMonth();
function p(x){return("0"+x).slice(-2)}
function draw(){var s=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),h='<table class="cal"><caption><a href="#" data-m="-1" aria-label="前の月">&lt;&lt;</a>'+y+"."+p(m+1)+'<a href="#" data-m="1" aria-label="次の月">&gt;&gt;</a></caption><tr>'+"日月火水木金土".split("").map(function(w,i){return'<th class="'+(i?i==6?"sat":"":"sun")+'">'+w+"</th>"}).join("")+"</tr><tr>";
for(var i=0;i<s;i++)h+="<td></td>";
for(var d=1;d<=last;d++){var w=(s+d-1)%7,k=p(m+1)+"-"+p(d),now=y==n.getFullYear()&&m==n.getMonth()&&d==n.getDate();if(d>1&&!w)h+="</tr><tr>";h+='<td class="'+(w?w==6?"sat":"":"sun")+(now?" now":"")+'">'+(D.indexOf(k)>=0?'<a href="'+el.getAttribute("data-base")+"#d"+k+'">'+d+"</a>":d)+"</td>"}
el.innerHTML=h+"</tr></table>"}
el.addEventListener("click",function(e){var t=e.target.getAttribute("data-m");if(!t)return;e.preventDefault();var x=new Date(y,m+ +t,1);y=x.getFullYear();m=x.getMonth();draw()});draw()})();
`;

export const GET: APIRoute = () => new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
