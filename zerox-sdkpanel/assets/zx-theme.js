/* ZEROX theme v5 - fully animated, GPU-friendly. FX button (bottom-right) toggles FULL / LITE. */
(function(){
var root=document.documentElement,th=root.getAttribute('data-zx')||'purple';
var lite=false;try{var sv=localStorage.getItem('zx-fx');lite=sv?sv==='lite':((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2)}catch(e){}
function setLite(v){lite=v;root.classList[v?'add':'remove']('zx-lite');try{localStorage.setItem('zx-fx',v?'lite':'full')}catch(e){}if(fxb)fxb.textContent=v?'FX LITE':'FX FULL';seed()}
function add(tag,id,html){var d=document.createElement(tag);d.id=id;if(html)d.innerHTML=html;document.body.appendChild(d);return d}
/* layers */
var bar=add('div','zx-bar');bar.style.width='40%';
addEventListener('load',function(){bar.style.width='100%';setTimeout(function(){bar.style.opacity=0},600)});
add('div','zx-aurora','<i></i><i></i><i></i>');add('div','zx-grid');
/* particles (light: no blur, no shadow, paused when tab hidden) */
var cv=document.createElement('canvas');cv.id='zx-bg';document.body.insertBefore(cv,document.body.firstChild);
var c=cv.getContext('2d'),W=0,H=0,P=[],col={purple:['#b79cff','#f0abfc','#ffffff'],blue:['#5cc8ff','#22d3ee','#ffffff'],fire:['#ffa05a','#fbbf24','#ff5a1f']};
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}
function mk(first){var k=col[th],f=th==='fire';return{x:Math.random()*W,y:f?(first?Math.random()*H:H+10):Math.random()*H,r:Math.random()*1.9+.7,vx:(Math.random()-.5)*.35,vy:f?-(Math.random()*1.1+.35):(Math.random()-.5)*.4,c:k[(Math.random()*3)|0],a:Math.random()*.55+.25,t:Math.random()*6}}
function seed(){rs();var n=lite?14:(W<700?26:44);P=[];for(var i=0;i<n;i++)P.push(mk(true))}
addEventListener('resize',function(){clearTimeout(seed._t);seed._t=setTimeout(seed,250)});
function frame(){requestAnimationFrame(frame);if(document.hidden)return;c.clearRect(0,0,W,H);
 for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;p.t+=.03;
  if(th==='fire')p.x+=Math.sin(p.t)*.35;
  if(p.x<-10||p.x>W+10||p.y<-12||p.y>H+14){P[i]=mk(false);continue}
  c.globalAlpha=p.a*(.6+.4*Math.sin(p.t));c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,6.283);c.fill();
  if(!lite&&th!=='fire'){for(var j=i+1;j<P.length;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;if(d<9600){c.globalAlpha=(1-d/9600)*.22;c.strokeStyle=p.c;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}}}}
 c.globalAlpha=1}
/* switcher */
var sw=add('div','zx-sw'),fxb;
['purple','blue','fire'].forEach(function(t){var b=document.createElement('button');b.type='button';b.dataset.t=t;b.title=t+' theme';b.setAttribute('aria-label',t+' theme');if(t===th)b.className='on';
 b.onclick=function(){th=t;root.setAttribute('data-zx',t);try{localStorage.setItem('zx-theme',t)}catch(e){}sw.querySelectorAll('button[data-t]').forEach(function(x){x.className=x.dataset.t===t?'on':''});seed()};sw.appendChild(b)});
fxb=document.createElement('button');fxb.type='button';fxb.className='zx-fx';fxb.title='Animation: FULL / LITE';fxb.onclick=function(){setLite(!lite)};sw.appendChild(fxb);
if(lite)root.classList.add('zx-lite');fxb.textContent=lite?'FX LITE':'FX FULL';
seed();requestAnimationFrame(frame);
/* stagger index for entrance animations */
function stagger(sel){document.querySelectorAll(sel).forEach(function(el){var n=0;Array.prototype.forEach.call(el.children,function(ch){ch.style.setProperty('--i',Math.min(n++,12))})})}
function run(){
 stagger('.main,.main-content,.page-container,.stats-grid,.license-grid,.row,tbody,.login-card,.register-card,#sidebar,aside,.zw-grid');
 document.querySelectorAll('.zw-card').forEach(function(el,i){el.style.setProperty('--i',i)});
 /* count-up numbers */
 document.querySelectorAll('.kpi-value,.stat-value,.usage-stat-value').forEach(function(el){
  var t=el.textContent.trim();if(!/^\d{1,9}$/.test(t))return;var to=+t,st=null,d=Math.min(900,300+to*4);el.classList.add('zx-count');
  function step(ts){if(!st)st=ts;var k=Math.min(1,(ts-st)/d);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)}
  el.textContent='0';requestAnimationFrame(step)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
/* click ripple */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.btn,button,.btn-ios,.btn-save,.sidebar-btn');if(!b||b.closest('#zx-sw'))return;
 var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');d.className='zx-rip';
 d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
 if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(d);setTimeout(function(){d.remove()},700)});
})();
