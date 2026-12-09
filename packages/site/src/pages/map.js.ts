// 会場の地図（#173。lib/stats.ts の venueMap）。「地図を表示する」を押したときだけ、MapLibre と OpenFreeMap の地図を読み込む（D-083）。
// OpenFreeMap が止まったときは、会場の一覧（表）を見てもらう（PLAN の運用の表）
import type { APIRoute } from "astro";

const script = `(function(){if(window.ayaMap)return;window.ayaMap=1;
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function fail(box,b){b.disabled=false;box.insertAdjacentHTML("beforeend","<p>地図を読み込めませんでした。会場の一覧をご覧ください。</p>")}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".map-btn");if(!b)return;
var box=b.closest(".map-box"),el=box.querySelector(".map"),pts=JSON.parse(box.querySelector(".map-data").textContent),base=b.getAttribute("data-base"),color=document.body.className==="v-f"?"#df478b":"#ff5500";b.disabled=true;
var css=document.createElement("link");css.rel="stylesheet";css.href=base+"vendor/maplibre-gl.css";document.head.appendChild(css);
var s=document.createElement("script");s.src=base+"vendor/maplibre-gl.js";s.onerror=function(){fail(box,b)};
s.onload=function(){el.hidden=false;b.parentNode.hidden=true;var one=pts.length===1;
var map=new maplibregl.Map({container:el,style:"https://tiles.openfreemap.org/styles/liberty",center:one?[pts[0].x,pts[0].y]:[137.5,36.5],zoom:one?13:4.3,attributionControl:{compact:true}});
map.addControl(new maplibregl.NavigationControl({showCompass:false}));
map.on("error",function(ev){if(!map.loaded()&&!box.querySelector(".map-fail")){box.insertAdjacentHTML("beforeend",'<p class="map-fail small">地図の一部を読み込めませんでした。会場の一覧もご覧ください。</p>')}});
map.on("load",function(){map.addSource("v",{type:"geojson",data:{type:"FeatureCollection",features:pts.map(function(p){return{type:"Feature",geometry:{type:"Point",coordinates:[p.x,p.y]},properties:p}})}});
map.addLayer({id:"v",type:"circle",source:"v",paint:{"circle-radius":["interpolate",["linear"],["get","c"],0,5,40,18],"circle-color":color,"circle-opacity":0.75,"circle-stroke-color":"#fff","circle-stroke-width":1}});
map.on("click","v",function(ev){var p=ev.features[0].properties;new maplibregl.Popup({offset:8}).setLngLat(ev.lngLat).setHTML('<a href="'+esc(p.u)+'">'+esc(p.n)+"</a><br>公演 "+p.c+" 回").addTo(map)});
map.on("mouseenter","v",function(){map.getCanvas().style.cursor="pointer"});map.on("mouseleave","v",function(){map.getCanvas().style.cursor=""});
if(!one){var bb=new maplibregl.LngLatBounds();pts.forEach(function(p){bb.extend([p.x,p.y])});map.fitBounds(bb,{padding:30,duration:0})}})};
document.head.appendChild(s)})})();
`;

export const GET: APIRoute = () => new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
