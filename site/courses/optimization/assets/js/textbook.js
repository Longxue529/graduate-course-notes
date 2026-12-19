(()=>{'use strict';
const $=s=>document.querySelector(s);
try{if(localStorage.getItem('eo-theme')==='dark')document.body.classList.add('dark')}catch{}
$('#theme').addEventListener('click',()=>{document.body.classList.toggle('dark');try{localStorage.setItem('eo-theme',document.body.classList.contains('dark')?'dark':'light')}catch{} });
document.querySelectorAll('.math,.formula').forEach(el=>{const tex=el.textContent.trim();if(!window.katex){el.textContent='公式排版库未载入，请检查 assets/vendor 文件。';return}try{katex.render(tex,el,{displayMode:el.classList.contains('formula'),throwOnError:true,output:'htmlAndMathml'});}catch(e){el.dataset.mathError=e.message;return}if(el.classList.contains('formula')){const b=document.createElement('button');b.textContent='复制 LaTeX';b.type='button';b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(tex);b.textContent='已复制'}catch{const box=document.createElement('textarea');box.value=tex;el.append(box);box.select();b.textContent='请手动复制选中文字'} });el.append(b)}});
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){document.querySelectorAll('aside a').forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}},{rootMargin:'-10% 0px -65% 0px'});document.querySelectorAll('main section').forEach(s=>observer.observe(s));
document.querySelectorAll('.quiz button').forEach(b=>b.addEventListener('click',()=>{const f=b.closest('.quiz').querySelector('.feedback');f.textContent=b.dataset.feedback}));
if(!window.__AI_TUTOR_INIT__&&!document.querySelector('script[src*="ai-tutor.js"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='../assets/css/ai-tutor.css';document.head.appendChild(l);const s=document.createElement('script');s.defer=true;s.src='../assets/js/ai-tutor.js';document.body.appendChild(s);}
if(!$('#cylinder-plot'))return;
const star=Math.cbrt(2/3),area=r=>2*Math.PI*r*r+8*Math.PI/(3*r),NS='http://www.w3.org/2000/svg';
function node(tag,attrs,text){const n=document.createElementNS(NS,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;return n}
const svg=$('#cylinder-plot'); const X=r=>55+(r-.4)/1.2*610,Y=s=>275-(s-12)/13*220;
svg.append(node('path',{d:'M55 35 V275 H680',fill:'none',stroke:'currentColor','stroke-width':1}));
for(let r=.4;r<=1.601;r+=.2){svg.append(node('text',{x:X(r),y:298,'text-anchor':'middle'},r.toFixed(1)))}
for(const s of [12,16,20,24]){svg.append(node('path',{d:`M55 ${Y(s)} H665`,stroke:'currentColor',opacity:.12}));svg.append(node('text',{x:46,y:Y(s)+4,'text-anchor':'end'},String(s)))}
svg.append(node('text',{x:675,y:318},'r'));svg.append(node('text',{x:15,y:25},'S(r)'));
let d='';for(let i=0;i<=240;i++){const r=.4+i/240*1.2;d+=(i?'L':'M')+X(r).toFixed(2)+' '+Y(area(r)).toFixed(2)+' '}
svg.append(node('path',{d,stroke:'var(--accent)','stroke-width':3,fill:'none'}));
svg.append(node('circle',{cx:X(star),cy:Y(area(star)),r:6,fill:'var(--warm)'}));svg.append(node('text',{x:X(star)+12,y:Y(area(star))+26},'全局最小值'));
const dot=node('circle',{r:7,fill:'var(--accent)',stroke:'var(--paper)','stroke-width':2});svg.append(dot);
function update(){const r=Number($('#radius').value),h=4/(3*r*r),s=area(r);$('#r-value').textContent=r.toFixed(4);$('#h-value').textContent=h.toFixed(4);$('#s-value').textContent=s.toFixed(4);$('#excess').textContent=((s/area(star)-1)*100).toFixed(2)+'%';dot.setAttribute('cx',X(r));dot.setAttribute('cy',Y(s));$('#radius').setAttribute('aria-valuetext',`半径 ${r.toFixed(4)}，表面积 ${s.toFixed(4)}`)}
$('#radius').addEventListener('input',update);$('#optimal').addEventListener('click',()=>{$('#radius').value=star;update()});update();
})();
