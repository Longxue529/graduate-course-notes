/* Pure calculations shared by the teaching controls and numerical validation. */
(function(root){
'use strict';
const finite=v=>{if(!Number.isFinite(v))throw new RangeError('参数必须为有限实数');return v};
const model={
 norms(x,y){finite(x);finite(y);return {one:Math.abs(x)+Math.abs(y),two:Math.hypot(x,y),inf:Math.max(Math.abs(x),Math.abs(y))}},
 sequence(k){if(!Number.isInteger(k)||k<1)throw new RangeError('k 必须为正整数');return {x:1/k,y:(k%2?-1:1)/k,error:Math.SQRT2/k}},
 threshold(epsilon){finite(epsilon);if(epsilon<=0)throw new RangeError('epsilon 必须为正');return Math.floor(Math.SQRT2/epsilon)+1},
 contour(a,c,degrees){finite(a);finite(c);finite(degrees);if(a<=0)throw new RangeError('a 必须为正');if(c<0)return null;const t=degrees*Math.PI/180;const x=2+Math.sqrt(c/a)*Math.cos(t),y=1+Math.sqrt(c)*Math.sin(t);return {x,y,value:a*(x-2)**2+(y-1)**2,rx:Math.sqrt(c/a),ry:Math.sqrt(c)}}
};
if(typeof module==='object'&&module.exports)module.exports=model;else root.EOChapter02=model;
})(typeof window==='object'?window:globalThis);
