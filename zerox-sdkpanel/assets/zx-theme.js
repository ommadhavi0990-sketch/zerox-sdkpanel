/* ZEROX theme v6 - neon premium, fully animated. Bottom-right: theme dots + FX FULL/LITE switch. */
(function(){
var root=document.documentElement,th=root.getAttribute('data-zx')||'purple',body=document.body;
var lite=false;
try{var sv=localStorage.getItem('zx-fx');lite=sv?sv==='lite':((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=2)}catch(e){}
if(lite)root.classList.add('zx-lite');
function add(id,html,first){var d=document.createElement('div');d.id=id;if(html)d.innerHTML=html;first?body.insertBefore(d,body.firstChild):body.appendChild(d);return d}

/* ---- splash (once / session) ---- */
try{if(!sessionStorage.getItem('zx-sp')){sessionStorage.setItem('zx-sp','1');
 var sp=add('zx-splash','<div class="sp-ring"><img src="assets/zerox-logo.png" alt=""></div><b>ZEROX</b>');setTimeout(function(){sp.remove()},1700)}}catch(e){}

/* ---- layers ---- */
var bar=add('zx-bar');bar.style.width='40%';
addEventListener('load',function(){bar.style.width='100%';setTimeout(function(){bar.style.opacity=0},600)});
add('zx-aurora','<i></i><i></i><i></i>');add('zx-grid');add('zx-beam');add('zx-scan');add('zx-vig');
var glow=add('zx-glow');

/* ---- particles with pre-rendered neon sprites (cheap glow, no shadowBlur) ---- */
var cv=document.createElement('canvas');cv.id='zx-bg';body.insertBefore(cv,body.firstChild);
var c=cv.getContext('2d'),W=0,H=0,P=[],SP={};
var COL={purple:['#d27bff','#ff4fd8','#ffffff'],blue:['#27e0ff','#00ffd5','#ffffff'],fire:['#ffb02a','#ff6a1a','#ffd84a']};
function sprite(col){if(SP[col])return SP[col];var s=document.createElement('canvas');s.width=s.height=48;var x=s.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);
 g.addColorStop(0,'#fff');g.addColorStop(.18,col);g.addColorStop(.5,col+'55');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,48,48);return SP[col]=s}
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}
function mk(first){var f=th==='fire',k=COL[th];return{x:Math.random()*W,y:f?(first?Math.random()*H:H+12):Math.random()*H,r:Math.random()*2.2+1,vx:(Math.random()-.5)*.4,vy:f?-(Math.random()*1.3+.4):(Math.random()-.5)*.45,c:k[(Math.random()*3)|0],a:Math.random()*.6+.3,t:Math.random()*6}}
function seed(){rs();var n=lite?14:(W<700?30:56);P=[];for(var i=0;i<n;i++)P.push(mk(true))}
addEventListener('resize',function(){clearTimeout(seed._t);seed._t=setTimeout(seed,250)});
function frame(){requestAnimationFrame(frame);if(document.hidden)return;c.clearRect(0,0,W,H);var f=th==='fire';
 for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;p.t+=.035;if(f)p.x+=Math.sin(p.t)*.4;
  if(p.x<-12||p.x>W+12||p.y<-14||p.y>H+16){P[i]=mk(false);continue}
  var s=p.r*7;c.globalAlpha=p.a*(.65+.35*Math.sin(p.t));c.drawImage(sprite(p.c),p.x-s/2,p.y-s/2,s,s);
  if(!lite&&!f){for(var j=i+1;j<P.length;j++){var q=P[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;if(d<10000){c.globalAlpha=(1-d/10000)*.28;c.strokeStyle=p.c;c.lineWidth=.8;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}}}}
 c.globalAlpha=1}

/* ---- switcher: 3 themes + FX ---- */
var sw=add('zx-sw'),fxb;
function fxLabel(){fxb.textContent=lite?'FX LITE':'FX FULL'}
[['purple','Purple'],['blue','Neon Blue'],['fire','Fire']].forEach(function(t){var b=document.createElement('button');b.type='button';b.dataset.t=t[0];b.title=t[1]+' theme';b.setAttribute('aria-label',t[1]+' theme');if(t[0]===th)b.className='on';
 b.onclick=function(){th=t[0];root.setAttribute('data-zx',th);try{localStorage.setItem('zx-theme',th)}catch(e){}sw.querySelectorAll('button[data-t]').forEach(function(x){x.className=x.dataset.t===th?'on':''});seed()};sw.appendChild(b)});
fxb=document.createElement('button');fxb.type='button';fxb.className='zx-fx';fxb.title='Animation level: FULL / LITE';
fxb.onclick=function(){lite=!lite;root.classList[lite?'add':'remove']('zx-lite');try{localStorage.setItem('zx-fx',lite?'lite':'full')}catch(e){}fxLabel();seed()};
sw.appendChild(fxb);fxLabel();seed();requestAnimationFrame(frame);

/* ---- cursor glow ---- */
var mx=0,my=0,tk=false;
addEventListener('pointermove',function(e){if(lite)return;mx=e.clientX;my=e.clientY;if(!tk){tk=true;requestAnimationFrame(function(){glow.style.transform='translate('+mx+'px,'+my+'px)';tk=false})}},{passive:true});

/* ---- 3D tilt on cards (desktop, FULL only) ---- */
var TS='.license-card,.stat-card,.kpi,.package-box,.status-option';
if(matchMedia('(hover:hover)').matches){
 document.addEventListener('pointermove',function(e){if(lite)return;var c2=e.target.closest&&e.target.closest(TS);if(!c2)return;
  var r=c2.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  c2.style.transition='transform .08s';c2.style.transform='perspective(900px) rotateX('+(-y*6)+'deg) rotateY('+(x*7)+'deg) translateY(-4px)'},{passive:true});
 document.addEventListener('pointerout',function(e){var c2=e.target.closest&&e.target.closest(TS);if(c2&&!c2.contains(e.relatedTarget)){c2.style.transition='transform .35s';c2.style.transform=''}})}

/* ---- entrance stagger, active menu item, count-up ---- */
function stagger(sel){document.querySelectorAll(sel).forEach(function(el){var n=0;Array.prototype.forEach.call(el.children,function(ch){ch.style.setProperty('--i',Math.min(n++,12))})})}
function run(){
 stagger('.main,.main-content,.page-container,.stats-grid,.license-grid,.row,tbody,.login-card,.register-card,#sidebar,aside,.zw-grid');
 document.querySelectorAll('.zw-card').forEach(function(el,i){el.style.setProperty('--i',i)});
 var cur=location.pathname.split('/').pop()||'index.php';
 document.querySelectorAll('.sidebar-btn').forEach(function(b){var m=(b.getAttribute('onclick')||'').match(/location\.href=['"]([^'"?#]+)/);if(m&&m[1]===cur)b.classList.add('zx-cur')});
 document.querySelectorAll('.kpi-value,.stat-value,.usage-stat-value').forEach(function(el){
  var t=el.textContent.trim();if(!/^\d{1,9}$/.test(t))return;var to=+t,st=null,d=Math.min(1000,350+to*4);el.classList.add('zx-count');
  function step(ts){if(!st)st=ts;var k=Math.min(1,(ts-st)/d);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(step)}
  el.textContent='0';requestAnimationFrame(step)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();

/* ---- click ripple ---- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.btn,button,.btn-ios,.btn-save,.sidebar-btn');if(!b||b.closest('#zx-sw'))return;
 var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');d.className='zx-rip';
 d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
 if(getComputedStyle(b).position==='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(d);setTimeout(function(){d.remove()},700)});
})();
