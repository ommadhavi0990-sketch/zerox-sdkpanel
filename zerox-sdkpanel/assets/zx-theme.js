(function(){
var T={purple:['#c15bff','#7a2cff','#fff'],blue:['#2cc4ff','#2f5bff','#bfe9ff'],fire:['#ffb020','#ff3a1a','#ff7a1a']};
var cv=document.createElement('canvas');cv.id='zx-bg';document.body.prepend(cv);
var c=cv.getContext('2d'),W,H,P=[],th=document.documentElement.getAttribute('data-zx')||'purple';
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}rs();addEventListener('resize',rs);
function mk(){var k=T[th];return{x:Math.random()*W,y:th=='fire'?H+Math.random()*60:Math.random()*H,r:Math.random()*2.4+.6,vx:(Math.random()-.5)*.5,vy:th=='fire'?-(Math.random()*1.6+.5):(Math.random()-.5)*.6,col:k[Math.floor(Math.random()*3)],l:Math.random()*.6+.3}}
function seed(){P=[];for(var i=0;i<Math.min(110,W/12);i++)P.push(mk())}seed();
(function f(){c.clearRect(0,0,W,H);
for(var i=0;i<P.length;i++){var p=P[i];p.x+=p.vx;p.y+=p.vy;if(th=='fire'){p.vx+=Math.sin(p.y/40)*.02}
if(p.x<0||p.x>W||p.y<-10||p.y>H+70){P[i]=mk();if(th=='fire')P[i].y=H+10;continue}
c.globalAlpha=p.l;c.fillStyle=p.col;c.shadowBlur=12;c.shadowColor=p.col;c.beginPath();c.arc(p.x,p.y,p.r,0,6.3);c.fill();
if(th!='fire')for(var j=i+1;j<P.length;j++){var q=P[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<120){c.globalAlpha=(1-d/120)*.25;c.strokeStyle=p.col;c.shadowBlur=0;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}}}
requestAnimationFrame(f)})();
var sw=document.createElement('div');sw.id='zx-sw';
['purple','blue','fire'].forEach(function(t){var b=document.createElement('button');b.dataset.t=t;b.title=t+' theme';b.setAttribute('aria-label',t+' theme');if(t==th)b.className='on';
b.onclick=function(){th=t;document.documentElement.setAttribute('data-zx',t);try{localStorage.setItem('zx-theme',t)}catch(e){}
sw.querySelectorAll('button').forEach(function(x){x.className=x.dataset.t==t?'on':''});seed()};sw.appendChild(b)});
document.body.appendChild(sw);
})();

/* ===== ZEROX v3 extras: scanlines, cursor glow, progress bar, ripples, 3D tilt ===== */
(function(){
function add(id){var d=document.createElement('div');d.id=id;document.body.appendChild(d);return d}
add('zx-scan');add('zx-vig');var g=add('zx-glow');var bar=add('zx-bar');
bar.style.width='35%';addEventListener('load',function(){bar.style.width='100%';setTimeout(function(){bar.style.opacity=0},500)});
var mx=0,my=0,tk=false;
addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY;if(!tk){tk=true;requestAnimationFrame(function(){g.style.transform='translate('+mx+'px,'+my+'px)';tk=false})}},{passive:true});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.btn,button,.btn-ios,.btn-save,.sidebar-btn');if(!b||b.id&&b.id.indexOf('zx')==0)return;
var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');d.className='zx-rip';
d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
if(getComputedStyle(b).position=='static')b.style.position='relative';b.style.overflow='hidden';b.appendChild(d);setTimeout(function(){d.remove()},700)});
if(matchMedia('(hover:hover)').matches){
document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.license-card,.stat-card,.package-box');if(!c)return;
var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
c.style.transform='perspective(900px) rotateX('+(-y*5)+'deg) rotateY('+(x*6)+'deg) translateY(-6px)'},{passive:true});
document.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.license-card,.stat-card,.package-box');if(c&&!c.contains(e.relatedTarget))c.style.transform=''})}
})();
