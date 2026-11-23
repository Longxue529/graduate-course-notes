(()=>{'use strict';
const $=id=>document.getElementById(id),M=window.EOSection8;if(!$('s8-vector-plot')||!M)return;
const ns='http://www.w3.org/2000/svg',fmt=n=>(Math.abs(n)<.00005?0:n).toFixed(4);
function node(tag,attrs={},text){const n=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=String(text);return n;}
function line(svg,x1,y1,x2,y2,color='currentColor',attrs={}){svg.append(node('line',{x1,y1,x2,y2,stroke:color,'stroke-width':1,...attrs}));}
function label(svg,x,y,text,attrs={}){svg.append(node('text',{x,y,...attrs},text));}
function drawVector(v){const svg=$('s8-vector-plot');svg.replaceChildren();const X=x=>320+125*x,Y=y=>175-125*y;
 svg.append(node('circle',{cx:320,cy:175,r:125,fill:'var(--soft)',stroke:'var(--line)','stroke-width':2}));
 line(svg,X(-1.4),Y(0),X(1.4),Y(0));line(svg,X(0),Y(-1.12),X(0),Y(1.15));
 for(const x of [-1,1])label(svg,X(x),Y(0)+22,x,{'text-anchor':'middle'});
 for(const y of [-1,1])label(svg,X(0)+10,Y(y)+5,y);
 label(svg,535,174,'x₁：特征值 1',{'text-anchor':'middle'});label(svg,335,25,'x₂：特征值 κ');
 line(svg,X(0),Y(0),X(v.x),Y(v.y),'var(--accent)',{'stroke-width':3});
 line(svg,X(v.x),Y(v.y),X(v.x),Y(0),'var(--warm)',{'stroke-dasharray':'5 4'});
 svg.append(node('circle',{cx:X(v.x),cy:Y(v.y),r:6,fill:'var(--accent)',stroke:'var(--paper)','stroke-width':2}));
 label(svg,320,337,`𝐱 = (${fmt(v.x)}, ${fmt(v.y)})，‖𝐱‖₂ = 1`,{'text-anchor':'middle'});
}
function drawRatio(v){const svg=$('s8-ratio-plot');svg.replaceChildren();const ymax=Math.max(1.3,v.bound*1.12),X=a=>65+a/180*520,Y=r=>290-r/ymax*250;
 line(svg,65,40,65,290);line(svg,65,290,590,290);
 for(const a of [0,45,90,135,180]){line(svg,X(a),290,X(a),295);label(svg,X(a),315,`${a}°`,{'text-anchor':'middle'});}
 for(const r of [0,1]){line(svg,61,Y(r),585,Y(r),'currentColor',{opacity:.2});label(svg,54,Y(r)+5,r,{'text-anchor':'end'});}
 line(svg,65,Y(v.bound),585,Y(v.bound),'var(--warm)',{'stroke-width':2,'stroke-dasharray':'7 5'});
 label(svg,581,Y(v.bound)-10,`上界 ${fmt(v.bound)}`,{'text-anchor':'end'});
 label(svg,15,24,'R');label(svg,600,314,'θ');
 let d='';for(let a=0;a<=180;a++){const s=M.evaluate(v.kappa,a);d+=(a?' L':'M')+X(a).toFixed(3)+' '+Y(s.ratio).toFixed(3);}
 svg.append(node('path',{d,stroke:'var(--accent)','stroke-width':3,fill:'none'}));
 line(svg,X(v.degrees),290,X(v.degrees),Y(v.ratio),'var(--accent)',{'stroke-dasharray':'3 4',opacity:.6});
 svg.append(node('circle',{cx:X(v.degrees),cy:Y(v.ratio),r:6,fill:'var(--accent)',stroke:'var(--paper)','stroke-width':2}));
}
function update(){const v=M.evaluate(Number($('s8-kappa').value),Number($('s8-angle').value));
 for(const[id,val]of Object.entries({'s8-kappa-value':v.kappa,'s8-energy':v.energy,'s8-inverse-energy':v.inverseEnergy,'s8-ratio':v.ratio,'s8-bound':v.bound}))$(id).textContent=fmt(val);
 $('s8-angle-value').textContent=v.degrees+'°';
 const lower=Math.abs(v.ratio-1)<1e-10,upper=Math.abs(v.ratio-v.bound)<1e-10;
 $('s8-status').textContent=v.kappa===1?'κ = 1：A 与 A⁻¹ 都为单位矩阵，上下界重合，所有方向 R = 1。':lower?'当前沿特征方向，R = 1，达到下界。转到 45° 或 135°，两个特征方向的平方分量各占一半，便达到上界。':upper?'当前两个特征方向的平方分量各占一半，达到定理 2.21 的上界。':'当前既非特征方向，也未在两个方向上平均分配平方分量，R 严格位于两界之间。';
 $('s8-kappa').setAttribute('aria-valuetext',`特征值比例 ${fmt(v.kappa)}，理论上界 ${fmt(v.bound)}`);
 $('s8-angle').setAttribute('aria-valuetext',`方向 ${v.degrees} 度，比值 ${fmt(v.ratio)}`);
 drawVector(v);drawRatio(v);
}
$('s8-kappa').addEventListener('input',update);$('s8-angle').addEventListener('input',update);update();
})();
