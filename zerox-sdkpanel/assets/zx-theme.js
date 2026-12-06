/* ZEROX theme v4 - tiny: just the theme switcher (no canvas, no loops) */
(function(){
var th=document.documentElement.getAttribute('data-zx')||'purple';
var sw=document.createElement('div');sw.id='zx-sw';
['purple','blue','fire'].forEach(function(t){
  var b=document.createElement('button');b.type='button';b.dataset.t=t;b.title=t+' theme';b.setAttribute('aria-label',t+' theme');
  if(t===th)b.className='on';
  b.onclick=function(){th=t;document.documentElement.setAttribute('data-zx',t);try{localStorage.setItem('zx-theme',t)}catch(e){}
    sw.querySelectorAll('button').forEach(function(x){x.className=x.dataset.t===t?'on':''})};
  sw.appendChild(b)});
document.body.appendChild(sw);
})();
