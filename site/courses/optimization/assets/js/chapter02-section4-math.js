(function(root){'use strict';
const finite=(...v)=>{if(!v.every(Number.isFinite))throw new RangeError('参数必须是有限实数')};
const M={
 bowl(x,y){finite(x,y);return x*x+2*y*y},
 direction(degrees,step){finite(degrees,step);if(step<0)throw new RangeError('步长须非负');const angle=degrees*Math.PI/180,ex=Math.cos(angle),ey=Math.sin(angle),slope=2*ex+4*ey,x=1+step*ex,y=1+step*ey,actual=x*x+2*y*y;return {ex,ey,slope,x,y,actual,linear:3+step*slope,curvature:ex*ex+2*ey*ey,change:actual-3}},
 example(){const ex=2/Math.sqrt(5),ey=-1/Math.sqrt(5),x=ex,y=1+ey;return {ex,ey,x,y,value:3*x*x-4*x*y+y*y}},
 taylor(t){finite(t);const actual=Math.exp(t)+t*t,first=1+t,second=1+t+1.5*t*t;return {actual,first,second,errorFirst:Math.abs(actual-first),errorSecond:Math.abs(actual-second)}}
};
if(typeof module==='object'&&module.exports)module.exports=M;else root.EOSection4=M;
})(typeof window==='object'?window:globalThis);
