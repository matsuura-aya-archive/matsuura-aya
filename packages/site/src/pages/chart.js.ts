// 棒の図（#173。PLAN §2.6 の Observable Plot）。lib/stats.ts の barsTable と年表が出す表（.chart）を読み、Plot の図にする。
// JavaScript がないときは表がそのまま残る。図にした後も、表は「数字の表で見る」にたたんで残す。色は site.css がテーマごとに付ける
import type { APIRoute } from "astro";

const script = `(function(){if(window.ayaChart)return;window.ayaChart=1;
function go(){var boxes=[].slice.call(document.querySelectorAll(".chart"));if(!boxes.length)return;
var base=boxes[0].getAttribute("data-base");
function load(src){return new Promise(function(ok,ng){var s=document.createElement("script");s.src=base+"vendor/"+src;s.onload=ok;s.onerror=ng;document.head.appendChild(s)})}
var CAT=[["rel","発売"],["live","公演・出演"],["ms","出来事"]];
function draw(box){var t=box.querySelector("table"),unit=box.getAttribute("data-unit")||"",cls=box.getAttribute("data-color")||"bar-live",stack=box.hasAttribute("data-stack");
var rows=[].map.call(t.tBodies[0].rows,function(tr){var a=tr.cells[0].querySelector("a"),l=tr.cells[0].textContent.trim(),r={label:l.length>15?l.slice(0,14)+"…":l,full:l,url:a?a.getAttribute("href"):null};
if(stack){var x=0;CAT.forEach(function(c){var n=+tr.getAttribute("data-"+c[0])||0;r[c[0]]=[x,x+n];x+=n});r.n=x}else r.n=parseInt(tr.cells[2].textContent,10)||0;return r});
var w=Math.max(280,(document.querySelector(".page-title")||box).clientWidth),longest=Math.max.apply(null,rows.map(function(r){return r.label.length}));
var opt={width:w,height:rows.length*20+8,marginTop:4,marginBottom:4,marginLeft:Math.min(260,Math.max(44,longest*12+10)),marginRight:56,x:{label:null,grid:false,axis:null},y:{label:null,domain:rows.map(function(r){return r.label}),tickSize:0},style:{fontSize:"12px",fontFamily:"inherit",background:"transparent",color:"inherit"},marks:[]};
if(stack)CAT.forEach(function(c){opt.marks.push(Plot.barX(rows,{y:"label",x1:function(r){return r[c[0]][0]},x2:function(r){return r[c[0]][1]},className:"bar-"+c[0],href:"url",title:function(r){return r.label+"年 "+c[1]+" "+(r[c[0]][1]-r[c[0]][0])}}))});
else opt.marks.push(Plot.barX(rows,{y:"label",x:"n",className:cls,href:"url",title:function(r){return r.full+"："+r.n+unit}}));
opt.marks.push(Plot.text(rows,{y:"label",x:"n",text:function(r){return r.n+unit},dx:4,textAnchor:"start"}));
var svg=Plot.plot(opt),d=document.createElement("details"),s=document.createElement("summary");s.textContent="数字の表で見る";d.appendChild(s);t.parentNode.insertBefore(svg,t);d.appendChild(t);box.appendChild(d)}
load("d3.min.js").then(function(){return load("plot.umd.min.js")}).then(function(){boxes.forEach(function(b){try{draw(b)}catch(e){}})},function(){})}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})();
`;

export const GET: APIRoute = () => new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
