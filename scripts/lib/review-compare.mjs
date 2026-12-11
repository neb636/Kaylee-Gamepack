// The review page's side-by-side section (review.mjs, `compare` in review/review.json): two versions of every scene,
// grouped by country and toy. A tap opens a pair full screen: side by side with the same zoom in both, or one over the
// other with a line to slide. Under each pair you can pick one; the picks copy with the answers.
//
//   "compare": {
//     "a": { "label": "Soft contour", "pr": 740 }, "b": { "label": "Plus contact shadow", "pr": 741 },
//     "query": "look=soft",                                      // added to the "open it" links
//     "scenes": [{ "place": "Thailand", "activity": "Road Trip to Nan", "label": "The salt wells",
//                  "name": "thailand-nan-trip-salt", "hash": "#/world/thailand/nan-trip/salt",
//                  "a": "compare/a/<name>.webp", "b": "compare/b/<name>.webp" }]
//   }
// scripts/compare-previews.mjs --page writes all of it.

export const compareStyle = `
.cmp-wide{max-width:1900px}
.cmp-nav{position:sticky;top:0;z-index:5;background:var(--bg);padding:8px 0;display:flex;gap:6px;overflow-x:auto;border-bottom:1px solid var(--line)}
.cmp-nav a{flex:none;background:var(--lav);color:var(--ink);text-decoration:none;border-radius:99px;padding:8px 14px;font-size:14px;font-weight:700}
.cmp h3{margin:26px 0 8px;font-size:19px;scroll-margin-top:64px}.cmp h2{scroll-margin-top:64px;font-size:22px;letter-spacing:0;text-transform:none;color:var(--ink);margin:38px 0 0}
.cmp-grid{display:grid;gap:22px}
.cmp-open{all:unset;display:grid;grid-template-columns:1fr 1fr;gap:4px;cursor:zoom-in;width:100%}.cmp-open:focus-visible{outline:3px solid var(--pink);outline-offset:3px;border-radius:12px}
.cmp-open span{position:relative;display:block}.cmp-open img{width:100%;aspect-ratio:4/3;display:block;border-radius:10px;background:var(--lav)}
.cmp b.tag,.cmp-v b.tag{position:absolute;left:8px;top:8px;background:rgba(30,18,40,.72);color:#fff;font-size:12px;border-radius:99px;padding:2px 10px;pointer-events:none}
.cmp-row{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-top:8px}.cmp-row p{flex:1 1 240px;margin:0;font-size:15px}
.cmp-row a{font-size:13px}
button.cmp-pick{background:var(--lav);color:var(--ink);padding:8px 14px;min-height:44px;font-size:14px;margin:0}button.cmp-pick[aria-pressed=true]{background:var(--pink);color:var(--bg)}
.cmp-v{position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;background:#15101b;color:#f6eefb;overflow:hidden}
.cmp-v[open]{display:grid;grid-template-rows:auto 1fr}
.cmp-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px max(10px,env(safe-area-inset-left,0px))}.cmp-bar p{flex:1 1 200px;margin:0;font-size:15px}
.cmp-bar button{background:#3a2c45;color:#f6eefb;margin:0;padding:8px 14px;min-height:44px;font-size:14px}.cmp-bar button[aria-pressed=true]{background:#ff7ab4;color:#1d1524}
.cmp-stage{position:relative;min-height:0;touch-action:none;user-select:none;-webkit-user-select:none}
.cmp-pane{position:absolute;top:0;bottom:0;overflow:hidden}.cmp-pane img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transform-origin:0 0;-webkit-user-drag:none}
.side .cmp-pane{width:calc(50% - 2px);cursor:zoom-in}.side .pb{right:0}.slide .cmp-pane{inset:0;cursor:ew-resize}.slide .pb{clip-path:inset(0 0 0 var(--x,50%))}.slide .pb b.tag{left:auto;right:8px}
.cmp-line{display:none}.slide .cmp-line{display:block;position:absolute;top:0;bottom:0;left:var(--x,50%);width:3px;margin-left:-1px;background:#fff;pointer-events:none}
@media (max-width:700px) and (orientation:portrait){.side .cmp-pane{width:100%;height:calc(50% - 2px)}.side .pa{bottom:auto}.side .pb{top:auto}}
`

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export function compareHtml(c, esc) {
  const places = [...new Set(c.scenes.map((s) => s.place))]
  const url = (v, s) => `https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-${v.pr}/?${c.query ?? ''}${s.hash}`
  const card = (s) => {
    const i = c.scenes.indexOf(s)
    const pick = (k) => `<button class="cmp-pick" data-i="${i}" data-k="${k}" aria-pressed="false">${esc(c[k].label)}</button>`
    return `<article><button class="cmp-open" data-i="${i}" aria-label="Compare: ${esc(s.label)}"><span><img src="${esc(s.a)}" alt="" loading="lazy"><b class="tag">${esc(c.a.label)}</b></span><span><img src="${esc(s.b)}" alt="" loading="lazy"><b class="tag">${esc(c.b.label)}</b></span></button>
<div class="cmp-row"><p>${esc(s.label)} <a href="${esc(url(c.a, s))}">#${c.a.pr}</a> <a href="${esc(url(c.b, s))}">#${c.b.pr}</a></p>${pick('a')}${pick('b')}</div></article>`
  }
  return `<nav class="cmp-nav" aria-label="Countries">${places.map((p) => `<a href="#${slug(p)}">${esc(p)} (${c.scenes.filter((s) => s.place === p).length})</a>`).join('')}</nav>
<div class="cmp">${places
    .map((p) => {
      const here = c.scenes.filter((s) => s.place === p)
      return `<h2 id="${slug(p)}">${esc(p)}</h2>${[...new Set(here.map((s) => s.activity))].map((t) => `<h3>${esc(t)}</h3><div class="cmp-grid">${here.filter((s) => s.activity === t).map(card).join('\n')}</div>`).join('\n')}`
    })
    .join('\n')}</div>
<dialog class="cmp-v side" aria-label="Compare two pictures"><div class="cmp-bar"><button data-do="prev" aria-label="Previous scene">←</button><button data-do="next" aria-label="Next scene">→</button><p></p>
<button data-do="side" aria-pressed="true">Side by side</button><button data-do="slide" aria-pressed="false">Slide</button><button data-do="a" aria-pressed="false">Pick ${esc(c.a.label)}</button><button data-do="b" aria-pressed="false">Pick ${esc(c.b.label)}</button><button data-do="close">Close</button></div>
<div class="cmp-stage"><div class="cmp-pane pa"><img alt=""><b class="tag">${esc(c.a.label)}</b></div><div class="cmp-pane pb"><img alt=""><b class="tag">${esc(c.b.label)}</b></div><div class="cmp-line"></div></div></dialog>`
}

/** The page's script for it. `window.comparePicks()` gives the picks as lines to copy with the answers. */
export const compareScript = (c) => `<script>
(()=>{const S=${JSON.stringify(c.scenes.map(({ name, activity, label, a, b }) => ({ name, activity, label, a, b }))).replace(/</g, '\\u003c')},L=${JSON.stringify({ a: c.a.label, b: c.b.label })},KEY='compare-${c.a.pr}-${c.b.pr}'
let picks={};try{picks=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const v=document.querySelector('.cmp-v'),stage=v.querySelector('.cmp-stage'),imgs=[...v.querySelectorAll('img')],btn=k=>v.querySelector('[data-do='+k+']')
let i=0,z=1,px=0,py=0
const paint=()=>{document.querySelectorAll('.cmp-pick').forEach(b=>b.setAttribute('aria-pressed',picks[S[b.dataset.i].name]===b.dataset.k))
  for(const k of ['a','b'])btn(k).setAttribute('aria-pressed',picks[S[i].name]===k)
  const n=Object.values(picks),el=document.getElementById('cmp-tally');if(el)el.textContent=n.length?L.a+': '+n.filter(x=>x==='a').length+' · '+L.b+': '+n.filter(x=>x==='b').length:'No picks yet.'}
const pick=(n,k)=>{if(picks[S[n].name]===k)delete picks[S[n].name];else picks[S[n].name]=k;try{localStorage.setItem(KEY,JSON.stringify(picks))}catch{}paint()}
const move=()=>imgs.forEach(m=>m.style.transform='translate('+px+'px,'+py+'px) scale('+z+')')
const show=n=>{i=(n+S.length)%S.length;z=1;px=py=0;move();imgs[0].src=S[i].a;imgs[1].src=S[i].b;v.querySelector('p').textContent=(i+1)+' of '+S.length+' · '+S[i].activity+': '+S[i].label;paint()}
const mode=m=>{v.classList.toggle('side',m==='side');v.classList.toggle('slide',m==='slide');btn('side').setAttribute('aria-pressed',m==='side');btn('slide').setAttribute('aria-pressed',m==='slide');z=1;px=py=0;move()}
document.querySelectorAll('.cmp-open').forEach(b=>b.addEventListener('click',()=>{show(+b.dataset.i);v.showModal()}))
document.querySelectorAll('.cmp-pick').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.i,b.dataset.k)))
const act={prev:()=>show(i-1),next:()=>show(i+1),side:()=>mode('side'),slide:()=>mode('slide'),a:()=>pick(i,'a'),b:()=>pick(i,'b'),close:()=>v.close()}
for(const k in act)btn(k).addEventListener('click',act[k])
v.addEventListener('keydown',e=>{const k={ArrowLeft:'prev',ArrowRight:'next',1:'a',2:'b',s:v.classList.contains('side')?'slide':'side'}[e.key];if(k){e.preventDefault();act[k]()}})
// Side by side: a tap zooms both pictures to that spot, a drag moves both. Slide: the line follows the finger.
let down=null
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);const p=e.target.closest('.cmp-pane')||stage.querySelector('.pa'),r=p.getBoundingClientRect();down={x:e.clientX,y:e.clientY,px,py,r,moved:false};if(v.classList.contains('slide'))line(e)})
const line=e=>{const r=stage.getBoundingClientRect();stage.style.setProperty('--x',Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))+'%')}
const clamp=r=>{px=Math.min(0,Math.max(r.width*(1-z),px));py=Math.min(0,Math.max(r.height*(1-z),py))}
stage.addEventListener('pointermove',e=>{if(!down)return;if(v.classList.contains('slide'))return line(e);const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>6)down.moved=true;if(z>1&&down.moved){px=down.px+dx;py=down.py+dy;clamp(down.r);move()}})
stage.addEventListener('pointerup',e=>{const d=down;down=null;if(!d||d.moved||v.classList.contains('slide'))return
  if(z>1){z=1;px=py=0}else{z=3;px=(e.clientX-d.r.left)*(1-z);py=(e.clientY-d.r.top)*(1-z);clamp(d.r)}move()})
stage.addEventListener('pointercancel',()=>down=null)
window.comparePicks=()=>S.filter(s=>picks[s.name]).map(s=>s.activity+', '+s.label+': '+L[picks[s.name]])
paint()})()
</script>`
