// MM PC Servis - the intro on the home page: a black and white loading percentage in a repair shop's style, about two seconds long.
// Loaded only when it will be shown: a one-line script in the <head> of index.html and en.html decides that (first visit, no #part in the
// address, not coming from another page of the site, animations allowed) and names the intro. The page loads and stays readable underneath.
// A press, a key or scrolling skips it. The percentage follows the intro's own time. ?intro=NAME in the address always shows that one.
// Four intros: vijci (screws), ekran (cracked screen), rendgen (x-ray), dijagnostika (start-up check).
(function(){
'use strict';
const T=document.documentElement.lang==='en'?{
  skip:'Skip',screw:['Removing screw ',' of 4'],open:'Open',fix:'Repairing the screen',fixed:'Good as new',scan:['Looking for the fault','Fan clean','Processor cool','Memory works'],found:'Fault found',diag:'diagnostics',rows:[['Processor','OK'],['Viruses','none'],['Waiting','0 min']]
}:{
  skip:'Preskoči',screw:['Odvijam vijak ',' od 4'],open:'Otvoreno',fix:'Popravljam ekran',fixed:'Ko nov',scan:['Tražim kvar','Ventilator čist','Procesor hladan','Memorija radi'],found:'Kvar pronađen',diag:'dijagnostika',rows:[['Procesor','radi'],['Virusi','nema'],['Čekanje','0 min']]
};
const CSS=`.in{position:absolute;inset:0;overflow:hidden;color:#fff;font-family:var(--sans)}
.in *{position:absolute;box-sizing:border-box}
.in .st{font:500 clamp(13px,3.1cqmin,26px)/1.3 var(--mono);white-space:nowrap}
.in .n{font-weight:800;line-height:.8;letter-spacing:-.03em;white-space:nowrap}
.sk{position:absolute;left:0;right:0;bottom:max(12px,2.4cqh);text-align:center;font:500 13px/1.3 var(--mono);color:#fff;mix-blend-mode:difference;opacity:.75;pointer-events:none;z-index:9}
#intro{position:fixed;inset:0;z-index:1000;container-type:size;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#intro.off{opacity:0;transition:opacity .15s}
@media print{#intro{display:none}}
/* 1 screws */
.v .plate{inset:0;background:repeating-linear-gradient(92deg,rgba(255,255,255,.022) 0 1px,transparent 1px 3px),linear-gradient(155deg,#3a3a3e,#1b1b1e 38%,#0d0d0f 75%,#1d1d20);box-shadow:0 -20px 60px #000;will-change:transform}
.v .rim{inset:3.4cqmin;border-radius:4cqmin;border:1px solid #000;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.16),0 1.5px 0 rgba(255,255,255,.14),inset 0 0 8cqmin rgba(0,0,0,.45)}
.v .vent{left:26cqw;right:26cqw;height:9cqmin;background:repeating-linear-gradient(90deg,#000 0 1.1cqmin,transparent 1.1cqmin 2.7cqmin);-webkit-mask:linear-gradient(#000,#000);filter:drop-shadow(0 1px 0 rgba(255,255,255,.2))}
.v .vent.a{top:8.5cqmin}.v .vent.b{bottom:12cqmin;height:4cqmin}
.v .n{left:0;right:0;top:50%;transform:translateY(-54%);text-align:center;font-size:min(44cqmin,60cqh)}
.v .n i{position:static;font-style:normal;font-size:.42em;letter-spacing:0;vertical-align:.78em;margin-left:.06em}
.v .st{left:0;right:0;text-align:center;top:calc(50% + 24cqmin);color:#c9cad0}
.v .hole{width:9cqmin;height:9cqmin;border-radius:50%;background:radial-gradient(circle,#000 38%,#0b0b0c 40%,#2b2b2f 62%,#111 66%);box-shadow:0 1px 0 rgba(255,255,255,.18)}
.v .scr{width:9cqmin;height:9cqmin;will-change:transform;overflow:visible}
.p0{left:7.5cqmin;top:7.5cqmin}.p1{right:7.5cqmin;bottom:7.5cqmin}.p2{right:7.5cqmin;top:7.5cqmin}.p3{left:7.5cqmin;bottom:7.5cqmin}
/* 2 cracked screen */
.k .g{inset:0;-webkit-backdrop-filter:grayscale(1) contrast(1.15) brightness(.85);backdrop-filter:grayscale(1) contrast(1.15) brightness(.85)}
.k canvas{inset:0;width:100%;height:100%}
.k .sh{inset:45% 0 0;background:linear-gradient(transparent,rgba(0,0,0,.92) 62%)}
.k .n{left:5cqmin;bottom:13cqmin;font-size:42cqmin}.k .n i{position:static;font-style:normal;font-size:.5em;letter-spacing:0}
.k .st{left:5cqmin;bottom:52cqmin;background:#fff;color:#0a0a0b;padding:.3em .7em .35em;font:800 clamp(19px,5.6cqmin,52px)/1.1 var(--sans);letter-spacing:-.01em;transform:rotate(-2deg);box-shadow:0 8px 30px rgba(0,0,0,.6)}
/* phones: a page-wide filter is slow there, so only the coloured headline turns grey */
@container (max-aspect-ratio:1/1){.k .g{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(10,10,11,.3)}}
html.intro-on[data-intro=ekran] .bench .grad{filter:grayscale(1)}
html.intro-on.lit .bench .grad{filter:none!important;transition:filter .35s}
/* 3 x-ray */
.x .l{inset:0;background:#fff;color:#0a0a0b}.x .b{background:#0a0a0b;color:#fff}
.x svg{width:min(56cqw,96cqh);right:5cqw;top:50%;transform:translateY(-50%);overflow:visible}
.x .n{left:4cqw;top:47%;transform:translateY(-50%);font-size:min(14cqw,56cqh)}
.x .st{left:4.6cqw;top:calc(47% + min(8cqw,32cqh))}
.x .pt{display:none}
.x .ln{top:0;bottom:0;width:5px;margin-left:-2px;background:#fff;box-shadow:0 0 0 2px #0a0a0b,-8px 0 34px 8px rgba(255,255,255,.75)}
@container (max-aspect-ratio:1/1){.x .la{display:none}.x .pt{display:block;width:auto;height:min(63cqh,132cqw);aspect-ratio:270/400;top:4.5cqh;right:auto;left:50%;transform:translateX(-50%)}
.x .n{left:5cqw;top:71cqh;transform:none;font-size:min(35cqw,20cqh)}.x .st{left:6cqw;top:calc(71cqh + min(31cqw,18cqh));font-size:clamp(15px,4.4cqw,30px)}
.x .ln{left:0;right:0;bottom:auto;width:auto;height:5px;margin:-2px 0 0;box-shadow:0 0 0 2px #0a0a0b,0 -8px 34px 8px rgba(255,255,255,.75)}}
/* 4 diagnostics */
.o .h{left:0;right:0;height:50.2%;background:#0a0a0b}.o .h1{top:0}.o .h2{bottom:0}
.o .crt{inset:0;will-change:transform}
.o .hd{left:6cqw;right:6cqw;top:6cqmin;padding-bottom:3cqmin;border-bottom:2px solid #fff;font:500 clamp(13px,3.1cqmin,26px)/1.3 var(--mono)}
.o .px{left:6cqw;width:min(40cqw,70cqh);top:50%;transform:translateY(-50%);overflow:visible}
.o .rows{right:6cqw;width:40cqw;top:50%;transform:translateY(-50%);font:500 clamp(18px,5cqmin,46px)/2.1 var(--mono)}
.o .rows div{position:static;display:flex;gap:.6em}.o .rows span,.o .rows b{position:static;font-weight:500}.o .rows b{background:#fff;color:#0a0a0b;padding:0 .5em;line-height:1.5;align-self:center}
.o .rows span:nth-child(2){flex:1;overflow:hidden;color:#6b6d75}
.o .br{left:6cqw;right:6cqw;bottom:13cqmin;height:4.4cqmin;border:2px solid #fff;padding:3px}.o .br i{left:3px;top:3px;bottom:3px;background:repeating-linear-gradient(90deg,#fff 0 2cqmin,transparent 2cqmin 2.6cqmin)}
.o .sl{inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px)}
.o .fl{left:0;right:0;top:50%;height:3px;margin-top:-1px;background:#fff;box-shadow:0 0 30px 6px #fff}
@container (max-aspect-ratio:1/1){.o .px{width:88cqw;top:31%}.o .rows{left:6cqw;width:auto;top:64%;font-size:clamp(19px,5.8cqw,46px)}}`;
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),io=u=>u<.5?2*u*u:1-2*(1-u)*(1-u),out=u=>1-(1-u)**3;
const mk=(h,c)=>{const e=document.createElement('div');e.className='in '+c;e.innerHTML=h;return e};
const logo='M26 51h12M32 42v9M17 35V20l5.5 8 5.5-8v15M36 35V20l5.5 8 5.5-8v15';
const pick=(a,p)=>a[Math.min(a.length-1,Math.floor(p*a.length))];

/* every intro: dur = length in ms, make() returns [element, at(ms)] */
const screws=()=>{
  const S=430,D=[-1,1,1,-1];
  const scr=i=>`<svg class="scr p${i}" viewBox="0 0 100 100"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#b9bac0"/><stop offset="1" stop-color="#5d5e66"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#sg)" stroke="#0a0a0b" stroke-width="2"/><circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M42 18h16v24h24v16H58v24H42V58H18V42h24z" fill="#0d0d0f"/></svg>`;
  const e=mk(`<div class="plate"><div class="rim"></div><div class="vent a"></div><div class="vent b"></div>${[0,1,2,3].map(i=>`<div class="hole p${i}"></div>`).join('')}<div class="n"><span style="position:static"></span><i>%</i></div><div class="st"></div></div>${[0,1,2,3].map(scr).join('')}`,'v');
  const pl=e.querySelector('.plate'),n=e.querySelector('.n span'),st=e.querySelector('.st'),sc=[...e.querySelectorAll('.scr')];
  return[e,t=>{
    const q=C(Math.floor(t/S),0,4),f=C((t-q*S)/(S*.8));
    n.textContent=Math.round(C(q+(q<4?io(f):0),0,4)*25);
    st.textContent=q<4?T.screw[0]+(q+1)+T.screw[1]:T.open;
    sc.forEach((s,i)=>{const u=C((t-i*S)/(S*.74)),w=C((t-i*S-S*.62)/(S*1.25));
      s.style.transform=`translate(${D[i]*w*9}cqmin,${(-26*w+150*w*w)}cqmin) rotate(${-820*io(u)-260*w}deg) scale(${1+.32*u+.5*w})`;
      s.style.filter=`drop-shadow(0 ${1+u*7}px ${2+u*8}px rgba(0,0,0,.8))`;s.style.visibility=w>=1?'hidden':''});
    const x=C((t-4*S-110)/430);pl.style.transform=`translateY(${118*x*x}%) rotate(${-7*x*x}deg)`;
  }]};

const crack=()=>{
  const e=mk('<div class="g"></div><canvas></canvas><div class="sh"></div><div class="st"></div><div class="n"><span style="position:static"></span><i>%</i></div>','k');
  const cv=e.querySelector('canvas'),g=e.querySelector('.g'),n=e.querySelector('.n span'),st=e.querySelector('.st'),sh=e.querySelector('.sh');
  let W=0,H=0,cells=[],lines=[],cx,cy;
  const plan=()=>{
    let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
    cx=W*.6;cy=H*.36;const far=Math.hypot(W*.6,H*.64),M=Math.hypot(W,H),N=17,K=[0,.035,.09,.17,.28,.43,.64,1.05];
    const an=[...Array(N)].map((_,j)=>(j+(R()-.5)*.7)/N*6.2832);
    const P=K.map(k=>an.map(a=>{const r=k*M*(1+(R()-.5)*.36),b=a+(R()-.5)*.14;return[cx+Math.cos(b)*r,cy+Math.sin(b)*r]}));
    cells=[];
    for(let k=0;k<K.length-1;k++)for(let j=0;j<N;j++){const a=P[k][j],b=P[k][(j+1)%N],c=P[k+1][(j+1)%N],d=P[k+1][j];
      for(const q of k>1&&R()<.6?[[a,b,c],[a,c,d]]:[[a,b,c,d]])cells.push({q,h:(1-Math.min(1,Math.hypot(a[0]/2+d[0]/2-cx,a[1]/2+d[1]/2-cy)/far))*.76+R()*.14,a:R()<.24?-(.12+R()*.5):[.1,.35,.7,.95][Math.floor(R()*4)],dx:(R()-.5)*3})}
    lines=[[.11,2,.9,.5],[.125,1,.9,.5],[.83,14,1,.38],[.862,1,.8,.62],[.9,3,.5,.3]];
  };
  return[e,t=>{
    const w=e.clientWidth,h=e.clientHeight,up=h>=w,r=Math.min(up?1.25:2,devicePixelRatio||1);
    if(w!==W||h!==H){W=w;H=h;cv.width=w*r;cv.height=h*r;plan()}
    const p=C(t/1750),x=cv.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);x.lineJoin='round';
    for(const l of lines)if(p<l[3]){x.fillStyle=l[1]>9?'#000':`rgba(255,255,255,${l[2]})`;x.fillRect(W*l[0],0,l[1],H)}
    for(const c of cells){const u=C((p-c.h)/.09);if(u>=1)continue;
      x.beginPath();c.q.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.closePath();
      x.fillStyle=u>0?`rgba(255,255,255,${.85*(1-u)})`:c.a<0?`rgba(255,255,255,${-c.a})`:`rgba(4,4,5,${c.a})`;x.fill();
      x.lineWidth=1.5;x.strokeStyle=`rgba(255,255,255,${.8*(1-u)})`;x.stroke();
      if(!u){x.save();x.translate(c.dx,1.6);x.lineWidth=.7;x.strokeStyle='rgba(0,0,0,.7)';x.stroke();x.restore()}}
    const rad=130*(1-p*p),mk=`radial-gradient(circle at 60% 36%,#000 ${rad}%,transparent ${rad+6}%)`;
    if(up)g.style.opacity=1-p*p;else{g.style.webkitMaskImage=mk;g.style.maskImage=mk}g.style.display=p>=1?'none':'';if(p>.72&&e.isConnected)document.documentElement.classList.add('lit');
    n.textContent=Math.round(100*p);st.textContent=p<1?T.fix:T.fixed;
    const o=1-C((t-1950)/250);e.style.opacity=o;
  }]};

const xray=()=>{
  const bl=[...Array(9)].map((_,i)=>`<path d="M80 78q6-20 24-22" transform="rotate(${i*40} 80 78)"/>`).join('');
  const ram=y=>`<rect x="250" y="${y}" width="118" height="22" rx="2" fill-opacity=".14"/>${[0,1,2,3,4].map(i=>`<rect x="${257+i*22}" y="${y+4}" width="16" height="11" fill-opacity=".75" stroke="none"/>`).join('')}`;
  const inside=`<g fill="currentColor" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="384" height="254" rx="16" fill-opacity=".05" stroke-width="3"/><path d="M26 30h348v116H232l-14 14H26z" fill-opacity=".09"/><circle cx="80" cy="78" r="40" fill-opacity=".1"/><g fill="none" stroke-width="3">${bl}</g><circle cx="80" cy="78" r="9" fill-opacity=".9"/><path d="M120 62h52M120 74h52M120 86h52" stroke-width="5" stroke-opacity=".6" fill="none"/><rect x="170" y="48" width="54" height="54" rx="3" fill-opacity=".25"/><rect x="184" y="62" width="26" height="26" fill-opacity=".95"/>${ram(40)}${ram(68)}<rect x="250" y="102" width="100" height="24" rx="2" fill-opacity=".16"/><rect x="258" y="107" width="22" height="14" fill-opacity=".8" stroke="none"/><rect x="286" y="107" width="22" height="14" fill-opacity=".8" stroke="none"/><rect x="314" y="107" width="22" height="14" fill-opacity=".8" stroke="none"/>${[0,1,2,3].map(i=>`<rect x="${30+i*86}" y="172" width="80" height="70" rx="6" fill-opacity="${.3+.08*(i%2)}"/>`).join('')}<path d="M176 116v26M190 116v20h40M204 116v12h32M140 122h-34v18M150 128v18" fill="none" stroke-width="1.2"/>${[[20,20],[380,20],[20,250],[380,250],[200,166],[238,30]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill-opacity=".9"/>`).join('')}</g>`;
  const lid=`<rect x="8" y="8" width="384" height="254" rx="16" fill="#0a0a0b"/><g transform="translate(120 52) scale(2.5)" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="12" width="44" height="30" rx="4"/><path d="${logo}"/></g>`;
  const lidUp=lid.replace('translate(120 52)','translate(55 116)').replace('<rect x="8" y="8" width="384" height="254"','<rect x="8" y="8" width="254" height="384"');
  const lay=(c,s,u)=>`<div class="l ${c}"><svg class="la" viewBox="0 0 400 270">${s}</svg><svg class="pt" viewBox="0 0 270 400">${u}</svg><div class="n"></div><div class="st"></div></div>`;
  const e=mk(lay('',lid,lidUp)+lay('b',inside,`<g transform="translate(270 0) rotate(90)">${inside}</g>`)+'<div class="ln"></div>','x');
  const b=e.querySelector('.b'),ln=e.querySelector('.ln'),ns=e.querySelectorAll('.n'),ss=e.querySelectorAll('.st');
  return[e,t=>{
    const p=io(C(t/1650))*.35+C(t/1650)*.65,z=C((t-1780)/380),y=z*z*(3-2*z);
    const up=e.clientHeight>=e.clientWidth,g=100-p*100,m=(y>0?y:p)*100+'%';
    b.style.clipPath=up?`inset(0 0 ${g}% 0)`:`inset(0 ${g}% 0 0)`;ln.style.left=up?'0':m;ln.style.top=up?m:'0';
    e.style.clipPath=up?`inset(${y*100}% 0 0 0)`:`inset(0 0 0 ${y*100}%)`;
    ns.forEach(q=>q.textContent=Math.round(100*p)+'%');ss.forEach(q=>q.textContent=p<1?pick(T.scan,p):T.found);
  }]};

const diag=()=>{
  const G={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[31,2,4,2,1,17,14],4:[2,6,10,18,31,2,2],5:[31,16,30,1,1,17,14],6:[6,8,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,2,12],'%':[24,25,2,4,8,19,3]};
  const path=(s,all)=>{let d='';[...s].forEach((c,k)=>{for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(all||(G[c]&&G[c][y]>>(4-x)&1))d+=`M${k*6+x} ${y}h.86v.86h-.86z`});return d};
  const R=T.rows;
  const e=mk(`<div class="h h1"></div><div class="h h2"></div><div class="crt"><div class="hd">MM PC Servis · ${T.diag}</div><svg class="px" viewBox="0 0 22.9 6.9"><path d="${path('0000',1)}" fill="#1d1d20"/><path class="on" fill="#fff"/></svg><div class="rows">${R.map(r=>`<div><span>${r[0]}</span><span>................................</span><b>${r[1]}</b></div>`).join('')}</div><div class="br"><i></i></div><div class="sl"></div></div><div class="fl"></div>`,'o');
  const on=e.querySelector('.on'),crt=e.querySelector('.crt'),rw=[...e.querySelectorAll('.rows div')],br=e.querySelector('.br i'),fl=e.querySelector('.fl'),h1=e.querySelector('.h1'),h2=e.querySelector('.h2');let last='';
  return[e,t=>{
    const p=C(t/1650),k=C(Math.floor(p*24)/24+(p>=1?1:0)),s=String(Math.round(k*100)).padStart(3,' ')+'%';
    if(s!==last)on.setAttribute('d',path(last=s));
    rw.forEach((r,i)=>{r.style.visibility=p>i*.27?'':'hidden';r.lastChild.style.visibility=p>i*.27+.13?'':'hidden'});
    br.style.width=`calc(${k*100}% - 6px)`;
    const a=C((t-1800)/150),c=C((t-1950)/330),y=out(c);
    crt.style.transform=`scaleY(${1-.997*a})`;crt.style.visibility=a>=1?'hidden':'';
    fl.style.opacity=a>0?C(a*2)*(1-c):0;
    h1.style.transform=`translateY(${-101*y}%)`;h2.style.transform=`translateY(${101*y}%)`;
  }]};

const LIST={vijci:{make:screws,dur:2260,peek:1040},ekran:{make:crack,dur:2200,peek:620},rendgen:{make:xray,dur:2160,peek:930},dijagnostika:{make:diag,dur:2280,peek:1100}};
const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);

const root=document.documentElement,o=LIST[root.dataset.intro];
if(!root.classList.contains('intro')||!o){root.classList.remove('intro');self.mmpcIntro={LIST,T};return}

const box=document.createElement('div');box.id='intro';box.setAttribute('aria-hidden','true');
const cur=o.make(),sk=document.createElement('div');sk.className='sk';sk.textContent=T.skip;
box.append(cur[0],sk);root.appendChild(box);root.classList.add('intro-on');
try{localStorage.setItem('mmpc-intro','1')}catch(e){}
let on=true,t=0,last=0;
function end(){
  if(!on)return;on=false;
  root.classList.remove('intro','intro-on','lit');box.remove();css.remove();
  ['wheel','touchmove','keydown'].forEach(n=>removeEventListener(n,skip));
  if(self.performance&&performance.mark)performance.mark('introend');
  dispatchEvent(new Event('introend')); // site.js starts the 3D bench now, so it does not make the intro stutter
}
function skip(){if(!on||box.className)return;box.className='off';setTimeout(end,150)}
box.addEventListener('click',skip);
['wheel','touchmove','keydown'].forEach(n=>addEventListener(n,skip,{passive:true}));
cur[1](0);
// at most 80 ms a frame, so a busy phone does not jump over half of it, but never longer than 3.5 s in all
let first=0;
requestAnimationFrame(function f(now){
  if(!on)return;first=first||now;t+=last?Math.min(80,now-last):0;last=now;
  if(t>=o.dur||now-first>3500)return end();
  if(t>o.dur-450)sk.hidden=true;
  cur[1](t);requestAnimationFrame(f);
});
})();
