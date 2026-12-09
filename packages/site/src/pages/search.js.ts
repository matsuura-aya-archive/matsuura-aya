// 検索の画面の部品（#172）。TOP と /search/ が使う。Pagefind の索引（pagefind/）は、初めて文字を入れたときに読み込む
import type { APIRoute } from "astro";

const script = `window.ayaSearch=function(o){var pf=null,base=o.base,timer=0,shown=0,last=[],seq=0;
function e(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function load(){if(!pf)pf=import(base+"pagefind/pagefind.js").then(function(m){return m.options({baseUrl:"/"}).then(function(){return m.init()}).then(function(){return m})});return pf}
function other(d){return d.meta.other?' <span class="small">（'+(d.meta.type==="楽曲"?"ほかの歌手の曲":"ほかの歌手の作品")+"）</span>":""}
function li(d){return'<li><span class="cat">'+e(d.meta.type)+'</span> <a href="'+e(d.url)+'">'+e(d.meta.title)+"</a>"+(d.meta.date?' <span class="small date">'+e(d.meta.date)+"</span>":"")+other(d)+"</li>"}
function more(n){var part=last.slice(shown,shown+n);shown+=part.length;return Promise.all(part.map(function(r){return r.data()})).then(function(ds){o.results.insertAdjacentHTML("beforeend",ds.map(li).join(""));if(o.more)o.more.hidden=shown>=last.length})}
function run(){var my=++seq,q=o.input.value.trim(),f=o.filter&&o.filter.value;if(!q){o.results.innerHTML="";if(o.count)o.count.innerHTML="";if(o.more)o.more.hidden=true;return}
load().then(function(m){return m.search(q,f?{filters:{"種類":f}}:{})}).then(function(r){if(!r||my!==seq)return;last=r.results;shown=0;o.results.innerHTML=last.length?"":"<li>"+o.nohit+"</li>";if(o.count)o.count.innerHTML=last.length?o.countTpl.replace(/%n/g,last.length):"";return more(o.limit)})}
o.input.addEventListener("input",function(){clearTimeout(timer);timer=setTimeout(run,200)});if(o.filter)o.filter.addEventListener("input",run);if(o.more)o.more.addEventListener("click",function(){more(o.limit)});
if(o.filter)load().then(function(m){return m.filters()}).then(function(fs){var c=fs["種類"]||{};Object.keys(c).sort(function(a,b){return c[b]-c[a]}).forEach(function(k){var op=document.createElement("option");op.value=k;op.textContent=k+"（"+c[k]+"）";o.filter.appendChild(op)})});
if(o.input.value)run()};
`;

export const GET: APIRoute = () => new Response(script, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
