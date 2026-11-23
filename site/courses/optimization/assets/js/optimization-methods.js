(function(root){'use strict';
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),norm=a=>Math.sqrt(dot(a,a)),add=(a,b)=>a.map((x,i)=>x+b[i]),scale=(a,t)=>a.map(x=>x*t),mv=(A,x)=>A.map(r=>dot(r,x));
const eye=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0));
const transpose=A=>A[0].map((_,j)=>A.map(r=>r[j]));
const mm=(A,B)=>A.map(r=>transpose(B).map(c=>dot(r,c)));
function finiteVector(v){if(!Array.isArray(v)||!v.length||!v.every(Number.isFinite))throw new RangeError('向量分量须有限');}
function spd(A){if(!Array.isArray(A)||!A.length||A.some(r=>!Array.isArray(r)||r.length!==A.length||!r.every(Number.isFinite)))return false;const n=A.length,L=eye(n);for(let i=0;i<n;i++)for(let j=0;j<=i;j++){if(Math.abs(A[i][j]-A[j][i])>1e-9*Math.max(1,Math.abs(A[i][j]),Math.abs(A[j][i])))return false;let s=A[i][j];for(let k=0;k<j;k++)s-=L[i][k]*L[j][k];if(i===j){if(!(s>0))return false;L[i][j]=Math.sqrt(s);}else L[i][j]=s/L[j][j];}return true;}
function solve(A,b){const n=b.length,C=A.map((r,i)=>[...r,b[i]]);for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(C[i][k])>Math.abs(C[p][k]))p=i;if(!Number.isFinite(C[p][k])||Math.abs(C[p][k])<1e-15)throw new RangeError('矩阵奇异或数值退化');[C[k],C[p]]=[C[p],C[k]];for(let i=k+1;i<n;i++){const q=C[i][k]/C[k][k];for(let j=k;j<=n;j++)C[i][j]-=q*C[k][j];}}const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let t=C[i][n];for(let j=i+1;j<n;j++)t-=C[i][j]*x[j];x[i]=t/C[i][i];}return x;}
function update(H,s,y,kind){finiteVector(s);finiteVector(y);if(!['dfp','bfgs'].includes(kind)||s.length!==y.length||H.length!==s.length||!spd(H))throw new RangeError('校正要求同维向量及正定 H');const sy=dot(s,y),u=mv(H,y),yu=dot(y,u),n=s.length;if(!(sy>1e-14*norm(s)*norm(y))||!(yu>0))throw new RangeError('曲率非正或过小，跳过更新');let N;
 if(kind==='dfp')N=H.map((r,i)=>r.map((v,j)=>v+s[i]*s[j]/sy-u[i]*u[j]/yu));
 else {const V=eye(n).map((r,i)=>r.map((v,j)=>v-s[i]*y[j]/sy));const P=mm(mm(V,H),transpose(V));N=P.map((r,i)=>r.map((v,j)=>v+s[i]*s[j]/sy));}
 for(let i=0;i<n;i++)for(let j=0;j<i;j++)N[i][j]=N[j][i]=(N[i][j]+N[j][i])/2;
 if(!spd(N))throw new RangeError('舍入后矩阵未通过正定检查');return N;
}
function trace(A,b,c,start,method,maxSteps=40,tol=1e-9){finiteVector(start);finiteVector(b);if(!spd(A)||A.length!==start.length||b.length!==start.length||!Number.isFinite(c)||!['sd','cg','newton','dfp','bfgs'].includes(method)||!Number.isInteger(maxSteps)||maxSteps<0||maxSteps>1000||!(tol>0))throw new RangeError('无效的二次目标或迭代参数');let x=[...start],H=eye(x.length),previousDirection=null,betaPrevious=0;const states=[];
 for(let k=0;k<=maxSteps;k++){const g=add(mv(A,x),b),gn=norm(g),state={k,x:[...x],g,value:.5*dot(x,mv(A,x))+dot(b,x)+c,norm:gn,H:H.map(r=>[...r]),d:null,alpha:null,beta:null,stop:null};states.push(state);
  if(gn<=tol){state.stop='converged';break;}if(k===maxSteps){state.stop='limit';break;}
  let d=method==='newton'?solve(A,scale(g,-1)):['dfp','bfgs'].includes(method)?scale(mv(H,g),-1):method==='cg'&&previousDirection?add(scale(g,-1),scale(previousDirection,betaPrevious)):scale(g,-1);
  const gd=dot(g,d),den=dot(d,mv(A,d));if(!(gd<0)||!(den>0)){state.stop='invalid-direction';break;}
  const alpha=method==='newton'?1:-gd/den,s=scale(d,alpha),next=add(x,s),gnew=add(mv(A,next),b),y=add(gnew,scale(g,-1));Object.assign(state,{d,alpha,directional:gd,s,y,nextX:next});
  if(method==='cg'&&norm(gnew)>tol){state.beta=dot(gnew,gnew)/dot(g,g);previousDirection=d;betaPrevious=state.beta;}
  if(['dfp','bfgs'].includes(method)){try{const N=update(H,s,y,method);state.nextH=N;state.secantResidual=norm(add(mv(N,y),scale(s,-1)))/Math.max(1,norm(s));H=N;}catch(e){state.stop='update-failure';state.failure=e.message;break;}}
  x=next;
 }return states;
}
function labMatrix(kappa){if(!Number.isFinite(kappa)||kappa<2||kappa>30)throw new RangeError('κ 须在 [2,30]');const t=25*Math.PI/180,c=Math.cos(t),s=Math.sin(t);return[[c*c+kappa*s*s,(1-kappa)*c*s],[(1-kappa)*c*s,s*s+kappa*c*c]];}
const functions={cubic:{f:a=>(a-1)**2+.1*a**3,df:a=>2*(a-1)+.3*a*a},quartic:{f:a=>(a-1)**2+.1*a**4,df:a=>2*(a-1)+.4*a**3}};
function hermite(fa,fb,ga,gb,a,b){if(![fa,fb,ga,gb,a,b].every(Number.isFinite)||!(a<b))throw new RangeError('插值数据须有限且 a<b');const h=b-a,c0=fa,c1=h*ga,c2=3*(fb-fa)-h*(2*ga+gb),c3=2*(fa-fb)+h*(ga+gb),p=t=>c0+c1*t+c2*t*t+c3*t*t*t,dd=t=>2*c2+6*c3*t;const A=3*c3,B=2*c2,C=c1,eps=1e-12*Math.max(1,Math.abs(A),Math.abs(B),Math.abs(C));let roots=[];
 if(Math.abs(A)<=eps){if(Math.abs(B)>eps)roots=[-C/B];}else {let disc=B*B-4*A*C;if(disc>=0){const q=-.5*(B+(B>=0?1:-1)*Math.sqrt(disc));roots=q===0?[-B/(2*A)]:[q/A,C/q];}}
 const valid=roots.filter(t=>Number.isFinite(t)&&t>0&&t<1&&dd(t)>eps).sort((u,v)=>p(u)-p(v));let t=valid.length?valid[0]:.5,reason='model';if(!valid.length)reason='no-minimum';else if(t<.05||t>.95){t=.5;reason='endpoint-guard';}
 return{a,b,h,c0,c1,c2,c3,t,candidate:a+h*t,p,dd,roots,reason};
}
function cubicDemo(kind,b){if(!Object.hasOwn(functions,kind)||!Number.isFinite(b)||b<1.2||b>3)throw new RangeError('无效的函数或端点');const spec=functions[kind],m=hermite(spec.f(0),spec.f(b),spec.df(0),spec.df(b),0,b);return{...m,...spec,residual:spec.df(m.candidate),curvature:m.dd(m.t)};}
function cubicDirect(fa,fb,ga,gb,a,b){const z=3*(fa-fb)/(b-a)+ga+gb,disc=z*z-ga*gb;if(!(a<b)||disc<0)return null;const w=Math.sqrt(disc),den=gb-ga+2*w;return Math.abs(den)<1e-14?null:b-(b-a)*(gb+w-z)/den;}
const api={dot,norm,add,scale,mv,eye,mm,transpose,solve,spd,update,trace,labMatrix,functions,hermite,cubicDemo,cubicDirect};if(typeof module==='object'&&module.exports)module.exports=api;else root.EOMethods=api;
})(typeof window==='object'?window:globalThis);
