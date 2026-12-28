(function(){
'use strict';
var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
var K=window.KP||{casinos:[],pages:[]},base=K.base||'/';
var mem={};function get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]||null}}function set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}
var nf=function(n,x){return n.toLocaleString('nl-NL',{minimumFractionDigits:x||0,maximumFractionDigits:x||0})},eur=function(n){return '€ '+nf(n,n%1?2:0)};
function open(g){if(g.showModal)g.showModal();else g.setAttribute('open','')}
/* gokreclame */
var ads=$('[data-ads]');function paint(){var off=get('kp-ads')==='uit';d.documentElement.classList.toggle('noads',off);if(ads)ads.textContent=off?'Gokreclame tonen':'Gokreclame verbergen'}
if(ads)ads.addEventListener('click',function(){set('kp-ads',get('kp-ads')==='uit'?'aan':'uit');paint();tray()});paint();
/* menu */
var nav=$('.nav'),bg=$('.burger');function shut(x){$$('.nav button[aria-expanded=true]').forEach(function(b){if(b!==x)b.setAttribute('aria-expanded','false')})}
if(bg)bg.addEventListener('click',function(){var o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
$$('.nav>div>button').forEach(function(b){b.addEventListener('click',function(){var o=b.getAttribute('aria-expanded')==='true';shut(b);b.setAttribute('aria-expanded',!o)})});
d.addEventListener('click',function(e){if(!e.target.closest('.top')){shut();if(nav&&nav.classList.contains('open')){nav.classList.remove('open');bg.setAttribute('aria-expanded','false')}}var l=$('.lay');if(l&&l.open&&!e.target.closest('.lay'))l.open=false});
d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;var b=$('.nav button[aria-expanded=true]');if(b){shut();b.focus()}else if(nav&&nav.classList.contains('open')){nav.classList.remove('open');bg.setAttribute('aria-expanded','false');bg.focus()}var l=$('.lay');if(l&&l.open){l.open=false;$('summary',l).focus()}});
/* dialogen */
$$('[data-close]').forEach(function(b){b.addEventListener('click',function(){b.closest('dialog').close()})});$$('dialog').forEach(function(g){g.addEventListener('click',function(e){if(e.target===g)g.close()})});
d.addEventListener('click',function(e){var o=e.target.closest('[data-out]');if(!o)return;e.preventDefault();$('#outn').textContent=o.getAttribute('data-out');open($('#out'))});
/* zoeken */
var sb=$('[data-search]'),si=$('#q'),sl=$('#ql');function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’'!]/g,'')}
function find(){var q=norm(si.value.trim()),h=K.pages.filter(function(p){return !q||norm(p[1]+' '+p[2]).indexOf(q)>-1}).slice(0,q?12:6);sl.innerHTML='';h.forEach(function(p){var li=d.createElement('li'),a=d.createElement('a');a.href=base+p[0].slice(1);a.textContent=p[1];li.appendChild(a);sl.appendChild(li)});$('#qs').textContent=q?(h.length?h.length+(h.length===1?' pagina':' pagina’s')+' gevonden':'Niets gevonden. Probeer een casinonaam, spel of betaalmethode.'):'Veel bekeken'}
if(sb){sb.addEventListener('click',function(){open($('#srch'));si.focus();find()});si.addEventListener('input',find)}
/* lay-outkiezer */
var ls=$('.lay select');if(ls)ls.addEventListener('change',function(){if(ls.value)location.href=ls.value});
/* lijsten met filters */
$$('[data-list]').forEach(function(root){
 var ul=$('[data-items]',root),items=$$('[data-item]',ul),form=$('form',root),lim=+root.getAttribute('data-limit')||0,all=false;if(!form)return;
 var kies=form.hasAttribute('data-kies');
 function run(){
  var f=[],sort=root.getAttribute('data-sort')||'';
  $$('input,select',form).forEach(function(i){if((i.type==='radio'||i.type==='checkbox')&&!i.checked)return;if(!i.value)return;if(i.name==='sort'){sort=i.value;return}f.push([i.name,i.value])});
  $$('[data-val]',form).forEach(function(o){var i=form.elements[o.getAttribute('data-val')];o.textContent=(o.getAttribute('data-pre')||'')+nf(+i.value,0)+(o.getAttribute('data-suf')||'')});
  var ok=items.filter(function(it){return f.every(function(x){var k=x[0],v=x[1];if(k==='q')return norm(it.dataset.name).indexOf(norm(v))>-1;if(k.indexOf('max_')===0){var a=it.dataset[k.slice(4)];return a!==''&&+a<=+v}if(k.indexOf('min_')===0){var b=it.dataset[k.slice(4)];return b!==''&&+b>=+v}if(k==='focus'||k==='spel')return true;return (' '+it.dataset[k]+' ').indexOf(' '+v+' ')>-1})});
  if(kies){var g=form.elements.spel.value,z=form.elements.focus.value;ok.forEach(function(it){var s=it.dataset;it._m=.25*s.score+.3*s[g]+.45*s[z]});ok.sort(function(a,b){return b._m-a._m});
   ok.forEach(function(it){var w=$('[data-why]',it);if(w)w.textContent=form.elements.focus.selectedOptions[0].getAttribute('data-l')+' '+nf(+it.dataset[z],1)+', '+form.elements.spel.selectedOptions[0].getAttribute('data-l')+' '+nf(+it.dataset[g],1)})}
  else if(sort){var p=sort.split(':'),m=p[1]==='asc'?1:-1;ok.sort(function(a,b){var x=a.dataset[p[0]],y=b.dataset[p[0]];if(x===''||y==='')return (x==='')-(y==='');if(p[0]==='name')return m*x.localeCompare(y,'nl',{numeric:true});return m*(x-y)})}
  items.forEach(function(i){i.hidden=true;if(ok.indexOf(i)<0)ul.appendChild(i)});ok.slice().reverse().forEach(function(i){ul.insertBefore(i,ul.firstChild)});ok.forEach(function(i,n){i.hidden=!!(lim&&!all&&n>=lim);var r=$('[data-rank]',i);if(r)r.textContent=n+1});
  
  var c=$('[data-count]',root);if(c)c.textContent=ok.length;var em=$('[data-empty]',root);if(em)em.hidden=ok.length>0;ul.hidden=!ok.length;
  var mb=$('[data-more]',root);if(mb){mb.hidden=!lim||ok.length<=lim;mb.textContent=all?'Toon minder':'Toon alle '+ok.length+' casino’s'}
 }
 form.addEventListener('input',run);form.addEventListener('change',run);form.addEventListener('submit',function(e){e.preventDefault();run()});
 $$('[data-reset]',root).forEach(function(b){b.addEventListener('click',function(){form.reset();run()})});
 var mb=$('[data-more]',root);if(mb)mb.addEventListener('click',function(){all=!all;run()});run();
});
/* vergelijken */
var sel=[];try{sel=JSON.parse(get('kp-cmp')||'[]').filter(function(s){return K.casinos.some(function(c){return c.s===s})})}catch(e){sel=[]}
function tray(){var t=$('.tray');if(!t)return;$$('[data-cmp]').forEach(function(i){i.checked=sel.indexOf(i.value)>-1});var on=sel.length>0;t.hidden=!on;d.body.classList.toggle('has-tray',on);$('[data-tt]',t).textContent=sel.map(function(s){return K.casinos.filter(function(c){return c.s===s})[0].n}).join(', ')+(sel.length<2?'. Kies er nog één.':'');$('[data-cgo]',t).disabled=sel.length<2;set('kp-cmp',JSON.stringify(sel));size()}
d.addEventListener('change',function(e){var i=e.target;if(!i.matches||!i.matches('[data-cmp]'))return;if(i.checked){if(sel.length>2){i.checked=false;$('[data-tt]').textContent='Je kunt maximaal 3 casino’s vergelijken.';return}sel.push(i.value)}else sel=sel.filter(function(s){return s!==i.value});tray()});
/* hoogte van de vergelijkbalk, zodat de lay-outknop er altijd boven staat */
function size(){var t=$('.tray');if(t)d.documentElement.style.setProperty('--tray',t.offsetHeight+'px')}
if(window.ResizeObserver&&$('.tray'))new ResizeObserver(size).observe($('.tray'));
function hint(){var t=$('#cmpt'),h=$('#cmph');if(t&&h)h.hidden=t.scrollWidth<=t.clientWidth+1}window.addEventListener('resize',function(){size();hint()});
var clr=$('[data-clr]');if(clr)clr.addEventListener('click',function(){sel=[];tray()});
var go=$('[data-cgo]');if(go)go.addEventListener('click',function(){var cs=sel.map(function(s){return K.casinos.filter(function(c){return c.s===s})[0]}),rows=[['Kanspeil-score','score'],['Uitbetaling (score)','uit'],['Verwerking opname','proc'],['Minimale storting','min'],['Gemiddelde RTP','rtp'],['Gokkasten','slots'],['Livetafels','live'],['Betaalmethoden','pay'],['App','app'],['Welkomstaanbod','bonus']];
 var h='<table><thead><tr><th scope="col">Kenmerk</th>'+cs.map(function(c){return '<th scope="col">'+c.n+'</th>'}).join('')+'</tr></thead><tbody>'+rows.filter(function(r){return r[1]!=='bonus'||get('kp-ads')!=='uit'}).map(function(r){return '<tr><th scope="row">'+r[0]+'</th>'+cs.map(function(c){return '<td>'+(c[r[1]]||'Onbekend')+'</td>'}).join('')+'</tr>'}).join('')+'<tr><th scope="row">Review</th>'+cs.map(function(c){return '<td><a href="'+base+'reviews/'+c.s+'/">Lees review</a></td>'}).join('')+'</tr></tbody></table>';
 $('#cmpt').innerHTML=h;open($('#cmpd'));$('#cmpt').scrollLeft=0;hint()});tray();
/* rekenhulpen */
function calc(id,fn){var f=$('#'+id);if(!f)return;var o=$('#'+id+'-r');function run(){var v={};$$('input,select',f).forEach(function(i){v[i.name]=+i.value;var l=$('[data-o="'+i.name+'"]',f);if(l)l.textContent=(l.getAttribute('data-pre')||'')+nf(+i.value,i.step&&i.step.indexOf('.')>-1?2:0)+(l.getAttribute('data-suf')||'')});o.innerHTML=fn(v)}f.addEventListener('input',run);f.addEventListener('submit',function(e){e.preventDefault()});run()}
calc('c-rtp',function(v){var t=v.inzet*v.spins,l=t*(1-v.rtp/100);return '<p>Gemiddeld verwacht verlies</p><strong>'+eur(Math.round(l*100)/100)+'</strong><p>Bij '+eur(t)+' totale inzet en '+nf(v.rtp,1)+'% RTP. Eén speelsessie kan sterk afwijken.</p>'});
calc('c-bonus',function(v){var t=v.bonus*v.x,l=t*(1-v.rtp/100),r=v.bonus-l;return '<p>Zoveel moet je in totaal inzetten</p><strong>'+eur(t)+'</strong><p>Het gemiddelde verwachte verlies onderweg is '+eur(Math.round(l*100)/100)+'. '+(r>0?'Van de bonus blijft gemiddeld '+eur(Math.round(r*100)/100)+' over.':'Dat is evenveel als of meer dan de bonus zelf.')+'</p>'});
calc('c-spins',function(v){var w=v.n*v.w;return '<p>Totale waarde van de spins</p><strong>'+eur(Math.round(w*100)/100)+'</strong><p>'+(v.x?'Win je hetzelfde bedrag, dan zet je daarna nog '+eur(Math.round(w*v.x*100)/100)+' in voordat je kunt opnemen.':'Je winst uit de spins is zonder extra inzet opneembaar.')+'</p>'});
calc('c-pot',function(v){var m=v.winst*v.x;return '<p>Je moet nog inzetten</p><strong>'+eur(m)+'</strong><p>Daarna neem je hoogstens '+eur(Math.min(v.winst,v.cap))+' op'+(v.winst>v.cap?'. De overige '+eur(v.winst-v.cap)+' vervalt door de opnamelimiet.':'.')+'</p>'});
/* vergunning controleren */
var lf=$('#c-ksa');if(lf){lf.addEventListener('submit',function(e){e.preventDefault();var q=norm(lf.elements.naam.value.trim()).replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\.nl.*$/,'').replace(/\s/g,''),o=$('#c-ksa-r');if(!q){o.innerHTML='<p>Vul eerst de naam van een casino in.</p>';return}
 var m=K.casinos.filter(function(c){var a=norm(c.n).replace(/\s/g,''),b=c.s.replace(/-/g,'');return a===q||b===q||(q.length>2&&(a.indexOf(q)===0||b.indexOf(q)===0))})[0];
 o.innerHTML=m?'<p>In onze lijst</p><strong>'+m.n+'</strong><p>Controleer de site en vergunninghouder daarna zelf in het Ksa-register. <a href="'+base+'reviews/'+m.s+'/">Lees de review</a></p>':'<p>Niet in onze lijst</p><strong>Speel nog niet</strong><p>Dat bewijst nog niet dat de site illegaal is. Zoek de exacte website eerst op in het Ksa-register.</p>'})}
/* roulette */
var bt=$('[data-bets]');if(bt){bt.addEventListener('change',function(e){var i=e.target,n=i.getAttribute('data-n').split(',').map(Number);$$('.board span').forEach(function(s){s.classList.toggle('on',n.indexOf(+s.textContent)>-1)});var p=n.length/37;$('#bet-r').innerHTML='<p>Kans op winst</p><strong>'+nf(p*100,1)+'%</strong><p>'+n.length+' van de 37 nummers. Uitbetaling '+i.value+' op 1. Bij € 10 inzet win je '+eur(10*+i.value)+' en krijg je ook je inzet terug.</p>'})}
/* blackjack: meerdere spellen, dealer past op soft 17, verdubbelen na splitsen */
function bj(h,D){var t=h[0],n=+h.slice(1),i=function(a,b){return D>=a&&D<=b};if(t==='p'){if(n===11||n===8)return 'Splitsen';if(n===10)return 'Passen';if(n===9)return i(2,6)||i(8,9)?'Splitsen':'Passen';if(n===7||n===3||n===2)return i(2,7)?'Splitsen':'Kaart';if(n===6)return i(2,6)?'Splitsen':'Kaart';if(n===4)return i(5,6)?'Splitsen':'Kaart';return i(2,9)?'Verdubbelen':'Kaart'}
 if(t==='s'){if(n>=19)return 'Passen';if(n===18)return i(3,6)?'Verdubbelen':D===2||i(7,8)?'Passen':'Kaart';if(n===17)return i(3,6)?'Verdubbelen':'Kaart';if(n>=15)return i(4,6)?'Verdubbelen':'Kaart';return i(5,6)?'Verdubbelen':'Kaart'}
 if(n>=17)return 'Passen';if(n>=13)return i(2,6)?'Passen':'Kaart';if(n===12)return i(4,6)?'Passen':'Kaart';if(n===11)return i(2,10)?'Verdubbelen':'Kaart';if(n===10)return i(2,9)?'Verdubbelen':'Kaart';if(n===9)return i(3,6)?'Verdubbelen':'Kaart';return 'Kaart'}
window.KPbj=bj;var bf=$('#c-bj');if(bf){var bjr=function(){var a=bj(bf.elements.hand.value,+bf.elements.dealer.value);$('#c-bj-r').innerHTML='<p>Volgens de basisstrategie</p><strong>'+a+'</strong><p>'+({Kaart:'Je huidige hand is te zwak om te blijven staan.',Passen:'Een extra kaart vergroot hier vooral je kans om boven 21 uit te komen, of je staat al sterk.',Verdubbelen:'Je zet één keer extra in en krijgt nog precies één kaart. Mag dat niet, neem dan een kaart. Bij soft 18 pas je.',Splitsen:'Je maakt van de twee kaarten twee handen, elk met een eigen inzet.'})[a]+'</p>'};bf.addEventListener('input',bjr);bjr()}
/* tabs per apparaat of methode */
$$('[data-tabs]').forEach(function(t){function r(){var i=$('input:checked',t);$$('[data-tab]',t.closest('section')).forEach(function(p){p.hidden=p.getAttribute('data-tab')!==i.value})}t.addEventListener('change',r);r()});
/* demo */
var ds=$('[data-demo]');if(ds)ds.addEventListener('click',function(){$('#demo-p').hidden=true;ds.hidden=true;var m=$('#demo-m');m.hidden=false;m.focus()});
var dr=$('[data-demo-r]');if(dr)dr.addEventListener('click',function(){$('#demo-m').hidden=true;$('#demo-p').hidden=false;ds.hidden=false;ds.focus()});
var fs=$('[data-full]');if(fs){if(!d.fullscreenEnabled)fs.hidden=true;fs.addEventListener('click',function(){var b=$('.demo-box');if(d.fullscreenElement)d.exitFullscreen();else b.requestFullscreen()})}
/* actieve sectie */
var sn=$$('.sub a');if(sn.length&&window.IntersectionObserver){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)sn.forEach(function(a){if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})})},{rootMargin:'-20% 0px -70% 0px'});sn.forEach(function(a){var t=$(a.hash);if(t)io.observe(t)})}
})();
