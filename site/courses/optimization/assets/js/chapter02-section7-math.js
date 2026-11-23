(function(root){'use strict';
function ratio(t){if(!Number.isFinite(t)||t<0||t>1)throw new RangeError('比例须在 [0,1]');}
function segment(kind,t){ratio(t);if(!['disk','annulus'].includes(kind))throw new RangeError('未知集合');const x=-.8+1.6*t,r=Math.abs(x);return{x,y:0,r,t,inside:kind==='disk'||r>=.5-1e-12};}
const functions={square:{f:u=>u*u,df:u=>2*u,label:'u²',convex:true,strict:true},linear:{f:u=>u+2,df:()=>1,label:'u + 2',convex:true,strict:false},concave:{f:u=>-u*u,df:u=>-2*u,label:'−u²',convex:false,strict:false},quartic:{f:u=>u**4,df:u=>4*u**3,label:'u⁴',convex:true,strict:true}};
function chord(kind,t){ratio(t);if(!Object.hasOwn(functions,kind))throw new RangeError('未知函数');const spec=functions[kind],a=-1.5,b=1.5,z=(1-t)*a+t*b,value=spec.f(z),height=(1-t)*spec.f(a)+t*spec.f(b);return{...spec,a,b,z,t,value,height,gap:height-value,tangent:u=>value+spec.df(z)*(u-z)};}
const api={segment,chord};if(typeof module==='object'&&module.exports)module.exports=api;else root.EOSection7=api;
})(typeof window==='object'?window:globalThis);
