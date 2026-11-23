(function(root){'use strict';
function evaluate(kappa,degrees){
 if(!Number.isFinite(kappa)||kappa<1||kappa>25||!Number.isFinite(degrees)||degrees<0||degrees>180)throw new RangeError('κ 须在 [1,25]，角度须在 [0,180]');
 const theta=degrees*Math.PI/180,x=Math.cos(theta),y=Math.sin(theta),energy=x*x+kappa*y*y,inverseEnergy=x*x+y*y/kappa;
 return{kappa,degrees,x,y,energy,inverseEnergy,ratio:energy*inverseEnergy,bound:(1+kappa)**2/(4*kappa)};
}
const api={evaluate};if(typeof module==='object'&&module.exports)module.exports=api;else root.EOSection8=api;
})(typeof window==='object'?window:globalThis);
