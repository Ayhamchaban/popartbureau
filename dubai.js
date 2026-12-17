(()=>{
// Low-precision orbital elements in degrees, epoch 2000 Jan 0 UT
function sky(ms){
 const d=ms/86400000-10956,r=Math.PI/180,s=a=>Math.sin(a*r),c=a=>Math.cos(a*r),atan=(y,x)=>Math.atan2(y,x)/r;
 const M=356.047+.9856002585*d,L=M+282.9404+.0000470935*d,S=L+1.915*s(M)+.02*s(2*M);
 const n=125.1228-.0529538083*d,m=115.3654+13.064992951*d,F=m+318.0634+.1643573223*d,D=F+n-L;
 const u=F+6.289*s(m)+.214*s(2*m)+.011*s(3*m);
 const lon=n+atan(s(u)*c(5.145),c(u))-1.274*s(m-2*D)+.658*s(2*D)-.186*s(M)-.059*s(2*m-2*D)-.057*s(m-2*D+M)+.053*s(m+2*D)+.046*s(2*D-M)+.041*s(m-M)-.035*s(D)-.031*s(m+M)-.015*s(2*F-2*D)+.011*s(m-4*D);
 const lat=Math.asin(s(u)*s(5.145))/r-.173*s(F-2*D)-.055*s(m-F-2*D)-.046*s(m+F-2*D)+.033*s(F+2*D)+.017*s(2*m+F);
 const theta=L+180+360*(d%1)+55.2708,e=23.4393-.0000003563*d;
 function body(a,b,limit){
  const x=c(a)*c(b),y=s(a)*c(b)*c(e)-s(b)*s(e),z=s(a)*c(b)*s(e)+s(b)*c(e);
  const h=atan(s(theta-atan(y,x)),c(theta-atan(y,x))),A=s(25.2048)*z,B=c(25.2048)*Math.hypot(x,y);
  const half=Math.acos((s(limit)-A)/B)/r;
  return {up:Math.abs(h)<half,t:(1+h/half)/2};
 }
 const parallax=57.296/(60.36-3.28*c(m)-.68*c(m-2*D)-.46*c(2*D));
 return {sun:body(S,0,-.833),moon:body(lon,lat,.7275*parallax-.567),phase:((lon-S)%360+360)%360};
}
const clock=document.querySelector('header time'),box=clock.parentElement;
box.classList.add('dubaiClock');
box.insertAdjacentHTML('afterbegin','<svg id="dubaiSky" aria-hidden="true" viewBox="0 0 100 48"></svg>');
const icon=document.getElementById('dubaiSky');
const style=document.createElement('style');
style.textContent=`
header .dubaiClock{display:inline-block!important;white-space:nowrap;flex-shrink:0}
#dubaiSky{display:inline-block;width:4.6em;height:2.208em;vertical-align:middle;margin-right:.65em;fill:currentColor;overflow:visible}
header .dubaiClock time{border-left:1px solid #ffffff66;padding-left:.65em;margin-left:.45em}
@media(max-width:1150px){#dubaiSky{width:3.35em;height:1.61em;margin-right:.35em}}
@media(max-width:1150px){header .dubaiClock{display:inline-block!important;font-size:11px}#dubaiSky{display:block;margin:0 auto;width:4em;height:1.92em}}
@keyframes skyTwinkle{50%{opacity:.35}}
@media(prefers-reduced-motion:no-preference){body:not(:has(#pause[aria-label="Play animation"])) #dubaiSky .star{animation:skyTwinkle 3s ease-in-out infinite}}`;
document.head.append(style);
function render(){
 const {sun,moon,phase}=sky(Date.now()),{up,t}=sun.up?sun:moon;
 const x=10+80*t,y=37-24*Math.sin(Math.PI*t);
 let html='<path d="M3 40H97" stroke="currentColor" opacity=".68"/>';
 for(let i=0;i<=20;i++){
  let a=10+4*i,b=37-24*Math.sin(Math.PI*i/20);
  if(!up||Math.hypot(a-x,b-y)>12)html+='<circle cx="'+a+'" cy="'+b+'" r=".9" opacity=".6"/>';
 }
 if(!sun.up)[[10,12],[28,4],[72,6],[90,14],[62,29],[34,31]].forEach(([a,b],i)=>{
  if(!up||Math.hypot(a-x,b-y)>12)html+='<path class="star" style="animation-delay:-'+i*.7+'s" transform="translate('+a+' '+b+') scale('+(i%3?.6:1)+')" d="M0 -4Q0 0 3 0Q0 0 0 4Q0 0 -3 0Q0 0 0 -4"/>';
 });
 if(up){
  html+='<g transform="translate('+x+' '+y+')">';
  if(sun.up){
   html+='<circle r="6"/>';
   for(let i=0;i<8;i++)html+='<path transform="rotate('+45*i+')" d="M0 -9V-11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>';
  }else{
   const k=Math.cos(phase*Math.PI/180);
   html+='<g transform="rotate(-25) scale('+(phase<180?1:-1)+' 1)"><circle r="8" opacity=".16"/><path d="M0 -8 A8 8 0 0 1 0 8 A'+Math.abs(8*k)+' 8 0 0 '+(k>0?0:1)+' 0 -8Z"/></g>';
  }
  html+='</g>';
 }
 icon.innerHTML='<defs><clipPath id="horizon"><path d="M0 -4H100V40H0Z"/></clipPath></defs><g clip-path="url(#horizon)">'+html+'</g>';
}
render();setInterval(render,30000);document.addEventListener('visibilitychange',render);
})();
