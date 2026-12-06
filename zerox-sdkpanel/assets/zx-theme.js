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
