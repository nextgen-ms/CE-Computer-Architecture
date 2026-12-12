/* NextGen Academy — interactive widgets (unit pages only) */
(function(){
  var W={};
  function q(el,s){return el.querySelector(s)}
  function qa(el,s){return Array.prototype.slice.call(el.querySelectorAll(s))}
  function num(el,n,d){var x=parseFloat((q(el,'[name='+n+']')||{}).value);return isNaN(x)?d:x}
  function bind(el,fn){qa(el,'input,select').forEach(function(i){i.addEventListener('input',fn);i.addEventListener('change',fn)});fn()}
  function pad(s,n){s=String(s);while(s.length<n)s='0'+s;return s}
  function fix(x,d){return (+x).toFixed(d).replace(/\.?0+$/,'')}

  /* ---------- Unit 1 ---------- */
  W.perf=function(el){var o=q(el,'.out');bind(el,function(){
    var ic=num(el,'ic',1000),cpi=num(el,'cpi',2),g=num(el,'ghz',2);
    var t=ic*1e6*cpi/(g*1e9);
    o.innerHTML='Clock cycles = IC × CPI = <b>'+fix(ic*cpi,2)+' M</b><br>CPU Time = Cycles ÷ Clock Rate = <b>'+fix(t*1000,3)+' ms</b><br>MIPS ≈ <b>'+fix(g*1000/cpi,1)+'</b>';
  })};
  W.amdahl=function(el){var o=q(el,'.out'),pv=q(el,'[data-v=p]'),sv=q(el,'[data-v=s]');bind(el,function(){
    var p=num(el,'p',60)/100,s=num(el,'s',10);pv.textContent=Math.round(p*100)+'%';sv.textContent=s+'×';
    var sp=1/((1-p)+p/s),mx=p>=1?Infinity:1/(1-p);
    o.innerHTML='Speedup = 1 / [(1−P) + P/S] = <b>'+fix(sp,2)+'×</b><br>أقصى speedup ممكن (إذا كان S → ∞) = <b>'+(isFinite(mx)?fix(mx,2)+'×':'∞')+'</b>';
  })};

  /* ---------- Unit 2 ---------- */
  W.conv=function(el){var o=q(el,'.out');bind(el,function(){
    var d=Math.floor(num(el,'dec',0));if(d<0)d=0;if(d>4294967295)d=4294967295;
    var b=d.toString(2),g=b.replace(/\B(?=(.{4})+$)/g,' ');
    if(b.length%4){g=pad(b,Math.ceil(b.length/4)*4).replace(/(.{4})(?=.)/g,'$1 ')}
    o.innerHTML='Decimal : <b>'+d+'</b><br>Binary  : <b>'+g+'</b><br>Octal   : <b>'+d.toString(8)+'</b><br>Hex     : <b>0x'+d.toString(16).toUpperCase()+'</b>';
  })};
  W.bits=function(el){var box=q(el,'.bits'),o=q(el,'.out'),n=+(el.getAttribute('data-n')||8),v=[];
    for(var i=0;i<n;i++){v.push(i===n-3||i===n-1?1:0)}v=[0,0,0,0,0,1,0,1].slice(-n);
    var btns=v.map(function(_,i){var b=document.createElement('button');b.className='bit';b.innerHTML='<span></span><small>'+(i===0?'−':'')+Math.pow(2,n-1-i)+'</small>';b.addEventListener('click',function(){v[i]^=1;draw()});box.appendChild(b);return b});
    function draw(){var u=0;v.forEach(function(x,i){u=u*2+x;btns[i].classList.toggle('on',!!x);btns[i].firstChild.textContent=x});
      var s=v[0]?u-Math.pow(2,n):u;
      var neg=((~u+1)&(Math.pow(2,n)-1)),h=u.toString(16).toUpperCase();
      o.innerHTML='Bits = <b>'+v.join('')+'</b>  →  Hex = <b>0x'+pad(h,n/4)+'</b><br>Unsigned = <b>'+u+'</b><br>Signed (2\'s complement) = <b>'+s+'</b><br>−('+s+') = invert + 1 = <b>'+pad(neg.toString(2),n)+'</b> '+(s===-Math.pow(2,n-1)?'<span class="hi">(لا يوجد لهذا العدد مقابل موجب بعدد الـ bits نفسه!)</span>':'');
    }draw()};
  W.float=function(el){var o=q(el,'.out');bind(el,function(){
    var x=num(el,'val',6.5),f=new Float32Array([x]),u=new Uint32Array(f.buffer)[0],b=pad(u.toString(2),32);
    var s=b[0],e=b.slice(1,9),m=b.slice(9),ed=parseInt(e,2);
    o.innerHTML='<span style="color:var(--pink)">'+s+'</span> <span style="color:var(--orange)">'+e+'</span> <span style="color:var(--cyan)">'+m+'</span><br>Sign = <b>'+s+'</b> ('+(s==='1'?'سالب':'موجب')+') &nbsp; Exponent = <b>'+ed+'</b> → '+ed+'−127 = <b>'+(ed-127)+'</b><br>Hex = <b>0x'+pad(u.toString(16).toUpperCase(),8)+'</b> &nbsp; Stored value = <b>'+f[0]+'</b>';
  })};

  /* ---------- Unit 3 ---------- */
  function toggles(el){var st={};qa(el,'[data-t]').forEach(function(b){st[b.getAttribute('data-t')]=0;b.addEventListener('click',function(){var k=b.getAttribute('data-t');st[k]^=1;b.classList.toggle('on',!!st[k]);b.textContent=k+' = '+st[k];el._upd(st)});b.textContent=b.getAttribute('data-t')+' = 0'});return st}
  /* ---------- Unit 4 ---------- */
  /* ---------- Unit 5 : CPU stepper ---------- */
  /* ---------- Unit 6 ---------- */
  var ST=['IF','ID','EX','MEM','WB'];
  function ptable(rows,cols){var h='<table><tr><th>Instruction</th>';for(var c=1;c<=cols;c++)h+='<th>'+c+'</th>';h+='</tr>';
    rows.forEach(function(r){h+='<tr><th style="text-align:left;white-space:nowrap">'+r.t+'</th>';for(var c=1;c<=cols;c++){var i=c-r.s,x=i>=0&&i<r.c.length?r.c[i]:'';h+='<td class="'+x+'">'+(x==='S'?'stall':x)+'</td>'}h+='</tr>'});return h+'</table>'}
  /* ---------- Unit 7 ---------- */
  /* ---------- Unit 8 ---------- */
  document.addEventListener('DOMContentLoaded',function(){qa(document,'[data-w]').forEach(function(el){var f=W[el.getAttribute('data-w')];if(f)try{f(el)}catch(e){console.error(e)}})});
})();
