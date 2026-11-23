(function(root){'use strict';
const finite=(...a)=>{if(!a.every(Number.isFinite))throw new RangeError('输入必须为有限实数')};
const info={minimum:{name:'严格全局极小点',hessian:'[[2, 0], [0, 2]]',second:'H 正定：二阶充分条件能判断'},maximum:{name:'严格全局极大点',hessian:'[[-2, 0], [0, -2]]',second:'H 负定：对 −f 使用极小判据'},saddle:{name:'鞍点',hessian:'[[0, 1], [1, 0]]',second:'H 不定：有升有降'},flatmin:{name:'严格全局极小点',hessian:'[[0, 0], [0, 0]]',second:'H 为零：二阶判据不能判断，需看原函数'},flatsaddle:{name:'鞍点',hessian:'[[0, 0], [0, 0]]',second:'H 为零：二阶判据不能判断，需看原函数'}};
function value(kind,x,y){finite(x,y);if(!info[kind])throw new RangeError('未知函数');switch(kind){case'minimum':return x*x+y*y;case'maximum':return -x*x-y*y;case'saddle':return x*y;case'flatmin':return x**4+y**4;case'flatsaddle':return x**4-y**4}}
const M={info,value,
 section(kind,degrees,s){finite(degrees,s);const a=degrees*Math.PI/180,ex=Math.cos(a),ey=Math.sin(a);return {ex,ey,value:value(kind,s*ex,s*ey),perp:value(kind,-s*ey,s*ex)}},
 local(t){finite(t);return {actual:t*t-t*t*t,quadratic:t*t,remainder:-t*t*t}},
 feasibleCounterexample(t){finite(t);return {x:t,y:-t*t,value:.5*(t*t+t**4)-t*t}}
};if(typeof module==='object'&&module.exports)module.exports=M;else root.EOSection6=M;
})(typeof window==='object'?window:globalThis);
