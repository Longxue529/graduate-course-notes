(()=>{'use strict';
const $=id=>document.getElementById(id),M=window.EOSection7;
if(!$('s7-set-plot')||!M)return;
const ns='http://www.w3.org/2000/svg',fmt=n=>(Math.abs(n)<.00005?0:n).toFixed(3);
function node(tag,attrs={},text){const e=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=String(text);return e;}
function line(svg,x1,y1,x2,y2,color='currentColor',extra={}){svg.append(node('line',{x1,y1,x2,y2,stroke:color,'stroke-width':1,...extra}));}
function label(svg,x,y,text,extra={}){svg.append(node('text',{x,y,...extra},text));}
function setPlot(){const state=M.segment($('s7-set-kind').value,Number($('s7-set-t').value)),svg=$('s7-set-plot');svg.replaceChildren();
 const X=x=>320+150*x,Y=y=>195-150*y;
 svg.append(node('circle',{cx:320,cy:195,r:150,fill:'var(--soft)',stroke:'var(--accent)','stroke-width':2}));
 if($('s7-set-kind').value==='annulus')svg.append(node('circle',{cx:320,cy:195,r:75,fill:'var(--paper)',stroke:'var(--accent)','stroke-width':2}));
 line(svg,X(-1.45),Y(0),X(1.45),Y(0));line(svg,X(0),Y(-1.15),X(0),Y(1.15));
 for(const x of [-1,-.5,.5,1]){line(svg,X(x),Y(0)-4,X(x),Y(0)+4);label(svg,X(x),Y(0)+23,x,{'text-anchor':'middle'});}
 for(const y of [-1,1])label(svg,X(0)+9,Y(y)+5,y);
 label(svg,X(1.45),Y(0)-12,'x₁');label(svg,X(0)+10,Y(1.15),'x₂');label(svg,65,32,'两坐标轴采用相同比例');
 line(svg,X(-.8),Y(0),X(.8),Y(0),'var(--warm)',{'stroke-width':4});
 for(const[x,name]of[[-.8,'𝐱 = (−0.8, 0)'],[.8,'𝐲 = (0.8, 0)']]){svg.append(node('circle',{cx:X(x),cy:Y(0),r:5,fill:'var(--warm)'}));label(svg,X(x),Y(0)-18,name,{'text-anchor':'middle'});}
 svg.append(node('circle',{cx:X(state.x),cy:Y(0),r:8,fill:state.inside?'var(--accent)':'var(--warm)',stroke:'var(--paper)','stroke-width':2}));
 label(svg,X(state.x),Y(0)+50,'𝐳(t)',{'text-anchor':'middle'});
 $('s7-set-t-value').textContent=fmt(state.t);$('s7-set-point').textContent=`(${fmt(state.x)}, 0)`;$('s7-set-radius').textContent=fmt(state.r);
 $('s7-set-status').textContent=$('s7-set-kind').value==='disk'?'当前点在圆盘中；这条线段全程留在圆盘。一般凸性由范数的三角不等式保证。':state.inside?'当前点在圆环内或边界上；继续向中间移动，会遇到不属于圆环的点。':'当前点穿过圆环的空洞，不属于集合。这一对端点及当前比例就是不凸的反例。';
 $('s7-set-t').setAttribute('aria-valuetext',`比例 ${fmt(state.t)}，位置 ${fmt(state.x)}，${state.inside?'在集合内':'不在集合内'}`);
}
function functionPlot(){const state=M.chord($('s7-function').value,Number($('s7-function-t').value)),svg=$('s7-function-plot');svg.replaceChildren();
 const lo=-1.7,hi=1.7,values=[];for(let i=0;i<=240;i++){const u=lo+(hi-lo)*i/240;values.push(state.f(u),state.tangent(u));}values.push(state.height,0);
 const min=Math.min(...values),max=Math.max(...values),pad=Math.max(.6,(max-min)*.1),bottom=min-pad,top=max+pad;
 const X=u=>65+(u-lo)/(hi-lo)*530,Y=v=>330-(v-bottom)/(top-bottom)*285;
 line(svg,X(lo),Y(0),X(hi),Y(0));line(svg,X(0),Y(bottom),X(0),Y(top));
 for(const u of [-1.5,-1,-.5,.5,1,1.5]){line(svg,X(u),Y(0)-4,X(u),Y(0)+4);label(svg,X(u),Y(0)+20,u,{'text-anchor':'middle'});}
 for(let i=0;i<=4;i++){const v=bottom+(top-bottom)*i/4;line(svg,61,Y(v),595,Y(v),'currentColor',{opacity:.12});label(svg,55,Y(v)+4,v.toFixed(1),{'text-anchor':'end'});}
 label(svg,610,Y(0)+5,'u');label(svg,X(0)+10,28,'f(u)');
 let d='';for(let i=0;i<=240;i++){const u=lo+(hi-lo)*i/240;d+=(i?' L':'M')+X(u).toFixed(3)+' '+Y(state.f(u)).toFixed(3);}
 svg.append(node('path',{d,fill:'none',stroke:'var(--accent)','stroke-width':3}));
 line(svg,X(state.a),Y(state.f(state.a)),X(state.b),Y(state.f(state.b)),'var(--warm)',{'stroke-width':3});
 line(svg,X(lo),Y(state.tangent(lo)),X(hi),Y(state.tangent(hi)),'currentColor',{'stroke-dasharray':'7 5','stroke-width':1.5});
 line(svg,X(state.z),Y(state.value),X(state.z),Y(state.height),'var(--warm)',{'stroke-dasharray':'3 3','stroke-width':2});
 for(const[u,v,color]of[[state.a,state.f(state.a),'var(--warm)'],[state.b,state.f(state.b),'var(--warm)'],[state.z,state.height,'var(--warm)'],[state.z,state.value,'var(--accent)']])svg.append(node('circle',{cx:X(u),cy:Y(v),r:5,fill:color,stroke:'var(--paper)','stroke-width':1}));
 $('s7-function-z').textContent=fmt(state.z);$('s7-function-value').textContent=fmt(state.value);$('s7-function-chord').textContent=fmt(state.height);$('s7-function-gap').textContent=fmt(state.gap);
 const endpoint=state.t===0||state.t===1;
 $('s7-function-status').textContent=!state.convex?(endpoint?'端点处弦高与曲线相等。':'内部位置的弦高低于曲线，差值为负，违反凸性；此例严格凹。'):!state.strict?'仿射函数的曲线、弦和切线完全重合。凸不要求严格弯曲。':endpoint?'端点处等号正常：严格凸只要求不同端点之间的内部比例严格小于。':`内部点在弦下方，差值严格为正。${$('s7-function').value==='quartic'?'u⁴ 的原点二阶导虽然为零，函数仍严格凸。':'切线同时在整个曲线下方。'}`;
 $('s7-function-t').setAttribute('aria-valuetext',`比例 ${fmt(state.t)}，函数值 ${fmt(state.value)}，弦与曲线差 ${fmt(state.gap)}`);
}
for(const id of ['s7-set-kind','s7-set-t'])$(id).addEventListener(id.endsWith('kind')?'change':'input',setPlot);
$('s7-function').addEventListener('change',functionPlot);$('s7-function-t').addEventListener('input',functionPlot);
setPlot();functionPlot();
})();
