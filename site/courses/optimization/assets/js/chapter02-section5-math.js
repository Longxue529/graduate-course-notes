(function(root){'use strict';
const finite=(...v)=>{if(!v.every(Number.isFinite))throw new RangeError('输入必须为有限实数')};
const M={
 family(t,s){finite(t,s);return {lambdaPlus:2+t,lambdaMinus:2-t,det:4-t*t,plus:.5*(2+t)*s*s,minus:.5*(2-t)*s*s,kind:Math.abs(t)<2?'正定':Math.abs(t)===2?'半正定但不正定':'不定'}},
 shape(theta,lambda,delta,phi,shift){finite(theta,lambda,delta,phi);if(lambda<=0)throw new RangeError('特征值必须为正');if(typeof shift!=='boolean')throw new TypeError('中心选项无效');const t=theta*Math.PI/180,c=Math.cos(t),s=Math.sin(t),center=shift?[1,-1]:[0,0],q11=2*c*c+lambda*s*s,q12=(2-lambda)*c*s,q22=2*s*s+lambda*c*c;const result={center,q11,q12,q22,point:null,r1:null,r2:null,value:null};if(delta<0)return result;const r1=Math.sqrt(delta),r2=Math.sqrt(2*delta/lambda),a=phi*Math.PI/180,u=r1*Math.cos(a),v=r2*Math.sin(a),h1=c*u-s*v,h2=s*u+c*v;return {...result,r1,r2,point:[center[0]+h1,center[1]+h2],value:.5*(q11*h1*h1+2*q12*h1*h2+q22*h2*h2)}}
};if(typeof module==='object'&&module.exports)module.exports=M;else root.EOSection5=M;
})(typeof window==='object'?window:globalThis);
