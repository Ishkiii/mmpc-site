// MM PC Servis - the intro on the home page: a black and white loading percentage in a repair shop's style, about two seconds long.
// Loaded only when it will be shown: a one-line script in the <head> of index.html and en.html decides that (every time someone comes
// to the page; not with a #part in the address, from another page of the site or with the Back button, and only if animations are allowed). The page loads and stays readable underneath.
// A press, a key or scrolling skips it. The percentage follows the intro's own time. mmpc.info/?intro always shows it.
(function(){
'use strict';
const T=document.documentElement.lang==='en'?{
  skip:'Skip',screw:['Removing screw ',' of 4'],open:'Open'
}:{
  skip:'Preskoči',screw:['Odvijam vijak ',' od 4'],open:'Otvoreno'
};
// .iv, not .in: site.js marks everything it has revealed with .in, and the intro must not touch the page under it
const CSS=`.iv{position:absolute;inset:0;overflow:hidden;color:#fff;font-family:var(--sans)}
.iv *{position:absolute;box-sizing:border-box}
.iv .st{font:500 clamp(13px,3.1cqmin,26px)/1.3 var(--mono);white-space:nowrap}
.iv .n{font-weight:800;line-height:.8;letter-spacing:-.03em;white-space:nowrap}
.sk{position:absolute;left:0;right:0;bottom:max(12px,2.4cqh);text-align:center;font:500 13px/1.3 var(--mono);color:#fff;mix-blend-mode:difference;opacity:.75;pointer-events:none;z-index:9}
#intro{position:fixed;inset:0;z-index:1000;container-type:size;overflow:hidden;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#intro.off{opacity:0;transition:opacity .15s}
@media print{#intro{display:none}}
.v .plate{inset:0;background:repeating-linear-gradient(92deg,rgba(255,255,255,.022) 0 1px,transparent 1px 3px),linear-gradient(155deg,#3a3a3e,#1b1b1e 38%,#0d0d0f 75%,#1d1d20);box-shadow:0 -20px 60px #000;will-change:transform}
.v .rim{inset:3.4cqmin;border-radius:4cqmin;border:1px solid #000;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.16),0 1.5px 0 rgba(255,255,255,.14),inset 0 0 8cqmin rgba(0,0,0,.45)}
.v .vent{left:26cqw;right:26cqw;height:9cqmin;background:repeating-linear-gradient(90deg,#000 0 1.1cqmin,transparent 1.1cqmin 2.7cqmin);-webkit-mask:linear-gradient(#000,#000);filter:drop-shadow(0 1px 0 rgba(255,255,255,.2))}
.v .vent.a{top:8.5cqmin}.v .vent.b{bottom:12cqmin;height:4cqmin}
.v .n{left:0;right:0;top:50%;transform:translateY(-54%);text-align:center;font-size:min(38cqw,44cqmin,60cqh)}
.v .n i{position:static;font-style:normal;font-size:.42em;letter-spacing:0;vertical-align:.78em;margin-left:.06em}
.v .st{left:0;right:0;text-align:center;top:calc(50% + 24cqmin);color:#c9cad0}
.v .hole{width:9cqmin;height:9cqmin;border-radius:50%;background:radial-gradient(circle,#000 38%,#0b0b0c 40%,#2b2b2f 62%,#111 66%);box-shadow:0 1px 0 rgba(255,255,255,.18)}
.v .scr{width:9cqmin;height:9cqmin;will-change:transform;overflow:visible}
.p0{left:7.5cqmin;top:7.5cqmin}.p1{right:7.5cqmin;bottom:7.5cqmin}.p2{right:7.5cqmin;top:7.5cqmin}.p3{left:7.5cqmin;bottom:7.5cqmin}`;
const C=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),io=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
const mk=(h,c)=>{const e=document.createElement('div');e.className='iv '+c;e.innerHTML=h;return e};

// a laptop's bottom cover with four screws: one comes out at every 25%, then the cover drops. Returns the element and a function that draws moment t (ms)
const screws=()=>{
  const S=430,D=[-1,1,1,-1]; // D = to which side a screw drifts: only a little, so it stays on a narrow screen, and it falls out at the bottom however tall the phone is
  const scr=i=>`<svg class="scr p${i}" viewBox="0 0 100 100"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#b9bac0"/><stop offset="1" stop-color="#5d5e66"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#sg)" stroke="#0a0a0b" stroke-width="2"/><circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M42 18h16v24h24v16H58v24H42V58H18V42h24z" fill="#0d0d0f"/></svg>`;
  const e=mk(`<div class="plate"><div class="rim"></div><div class="vent a"></div><div class="vent b"></div>${[0,1,2,3].map(i=>`<div class="hole p${i}"></div>`).join('')}<div class="n"><span style="position:static"></span><i>%</i></div><div class="st"></div></div>${[0,1,2,3].map(scr).join('')}`,'v');
  const pl=e.querySelector('.plate'),n=e.querySelector('.n span'),st=e.querySelector('.st'),sc=[...e.querySelectorAll('.scr')];
  return[e,t=>{
    const q=C(Math.floor(t/S),0,4),f=C((t-q*S)/(S*.8));
    n.textContent=Math.round(C(q+(q<4?io(f):0),0,4)*25);
    st.textContent=q<4?T.screw[0]+(q+1)+T.screw[1]:T.open;
    sc.forEach((s,i)=>{const u=C((t-i*S)/(S*.74)),w=C((t-i*S-S*.62)/(S*1.25));
      s.style.transform=`translate(${D[i]*w*3}cqmin,calc(${-26*w}cqmin + ${w*w}*(100cqh + 40cqmin))) rotate(${-820*io(u)-260*w}deg) scale(${1+.32*u+.5*w})`;
      s.style.filter=`drop-shadow(0 ${1+u*7}px ${2+u*8}px rgba(0,0,0,.8))`;s.style.visibility=w>=1?'hidden':''});
    const x=C((t-4*S-110)/430);pl.style.transform=`translateY(${118*x*x}%) rotate(${-7*x*x}deg)`;
  }]};

const DUR=2260;
const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);

const root=document.documentElement;
if(!root.classList.contains('intro'))return;

const box=document.createElement('div');box.id='intro';box.setAttribute('aria-hidden','true');
const cur=screws(),sk=document.createElement('div');sk.className='sk';sk.textContent=T.skip;
box.append(cur[0],sk);root.appendChild(box);root.classList.add('intro-on');
try{localStorage.removeItem('mmpc-intro')}catch(e){} // the old "already shown" mark, no longer used
let on=true,t=0,last=0;
function end(){
  if(!on)return;on=false;
  root.classList.remove('intro','intro-on');box.remove();css.remove();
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
  if(t>=DUR||now-first>3500)return end();
  if(t>DUR-450)sk.hidden=true;
  cur[1](t);requestAnimationFrame(f);
});
})();
