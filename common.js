/* Shared by all pages: flower config, bouquet layout, and saved state (localStorage). */
// Flower images. hx/hy = center of the flower head in the image (px), hd = head diameter (px).
// To add a flower: save a cut-out image in /images, then add an entry here.
const D = {
  wrap: '/images/wrap.png',   // the kraft paper cone
  wrapSize: [523, 612],      // width and height of wrap.png in px
  wrapBox: [71, 48, 460, 572],// where the paper is inside the picture: left, top, right, bottom (px). Everything outside is just empty space.
  flowers: [
    {
        "id": "rose",
        "name": "Rose",
        "w": 280,
        "h": 600,
        "hx": 140.0,
        "hy": 87.0,
        "hd": 200,
        "src": "/images/rose.png",
        "thumb": "images/square-rose.png"
    },
    {
        "id": "daisy",
        "name": "Daisy",
        "w": 201,
        "h": 400,
        "hx": 100.3,
        "hy": 90.8,
        "hd": 200,
        "src": "/images/daisy.png",
        "thumb": "images/square-daisy.png"
    },
    {
        "id": "sunflower",
        "name": "sunflower",
        "w": 160,
        "h": 320,
        "hx": 80.0,
        "hy": 102.5,
        "hd": 200,
        "src": "/images/sunflower.png",
        "thumb": "images/square-sunflower.png"
    },
    {
        "id": "delphinium",
        "name": "delphinium",
        "w": 200,
        "h": 200,
        "hx": 100.0,
        "hy": 102.5,
        "hd": 200,
        "src": "/images/delphinium.png",
        "thumb": "images/square-delphinium.png"
    },
    {
        "id": "antirrhinum",
        "name": "antirrhinum",
        "w": 200,
        "h": 250,
        "hx": 100.0,
        "hy": 102.5,
        "hd": 200,
        "src": "/images/antirrhinum.png",
        "thumb": "images/square-antirrhinum.png"
    },
    {
        "id": "cymbidium",
        "name": "cymbidium",
        "w": 180,
        "h": 180,
        "hx": 80.0,
        "hy": 102.5,
        "hd": 200,
        "src": "/images/cymbidium.png",
        "thumb": "images/square-cymbidium.png"
    }
]
};

// W and H = the size of the bouquet box in "units". They MUST match the box's aspect-ratio in your CSS:
// .bq { aspect-ratio: 480/500 }  ->  W=480, H=500.  (If you change one, change the other.)
const W=480, H=500, AX=240;
const $=id=>document.getElementById(id);
/* The paper wrap is drawn in layers so the flowers look like they are INSIDE it:
   .pb = back of the cone (behind the flowers) with a dark inside, .pf = front of the cone (in front of the flowers).
   The picture is trimmed to the paper automatically using wrapBox, so any wrap.png with empty space around it works. */
function wrapLayer(extra){
  const [iw,ih]=D.wrapSize, [l,t,r,b]=D.wrapBox, bw=r-l, bh=b-t;
  const img=`<img class="paper" alt="" src="${D.wrap}" style="left:${-l/bw*100}%;top:${-t/bh*100}%;width:${iw/bw*100}%;height:${ih/bh*100}%">`;
  return `<div class="pc" style="aspect-ratio:${bw}/${bh}">${img}${extra}</div>`;
}
const wrapHTML=()=>`<div class="pb">${wrapLayer('<div class="inshadow"></div>')}</div><div class="pf">${wrapLayer('')}</div>`;

/* SIZING: everything is measured against the width of the wrap, so the proportions always stay the same.
   The wrap only grows a little as you add flowers (1 flower = 73% size, 10+ flowers = full size). */
const WRAP_W=.5, WRAP_RATIO=524/389, LIP=.17;   // wrap = 50% of the box wide; LIP = how far down the wrap its front rim is
const bouquetScale=n=>Math.min(1,.7+.03*Math.max(n,1));

/* geom(n) works out all the sizes and positions for a bouquet with n flowers.
   It also CENTERS the bouquet up and down inside the box:
   it measures the whole bouquet (top of the flowers down to the bottom of the wrap),
   then leaves the same empty space above and below it. */
function geom(n){
  const k=bouquetScale(n), ww=WRAP_W*W*k, hgt=ww*WRAP_RATIO;
  const size=Math.max(.65,.75-.014*n)*ww;                // flower head size (bigger = bigger flowers)
  const rise=.24*hgt+size*.5;                            // about how far the flowers reach up above the rim
  const content=rise+(1-LIP)*hgt;                        // height of the whole bouquet
  const bot=(H-content)/4;                               // empty space under the wrap (= empty space above the flowers)
  const bottomY=H-bot, lip=bottomY-hgt*(1-LIP);          // bottomY = y of the bottom of the wrap, lip = y of its front rim
  return {k,ww,hgt,size,bot,lip,ay:lip+.05*hgt};         // ay = where the stems come together (just inside the wrap)
}
function setWrap(box,n){                    // resize and place the wrap (smoothly, thanks to the CSS transition)
  const g=geom(n);
  box.querySelectorAll('.pb,.pf').forEach(e=>{
    e.style.width=WRAP_W*100*g.k+'%';
    e.style.left=(50-WRAP_W*50*g.k)+'%';
    e.style.bottom=(g.bot/H*100)+'%';       // this replaces "bottom" in your CSS
  });
}
function layout(list){
  const n=list.length, g=geom(n), {ww,hgt,size,lip,ay}=g;
  const R=Math.min(1,.45+.1*n), rx=.52*ww, EXTRA=25;     // rx = how wide the flowers spread
  return list.map((it,j)=>{
    const f=D.flowers.find(q=>q.id===it.type), t=n>1?j/n:0, th=j*2.39996, r=Math.sqrt(t)*R;
    const dx=Math.cos(th)*r*rx;
    // .13 = how high the middle of the flowers sits above the rim (smaller = flowers sit deeper inside the wrap)
    // the last number makes the flowers at the sides dip lower, so the bouquet looks round and tucked in
    const x=AX+dx, y=lip-.13*hgt+Math.sin(th)*r*.11*hgt+.07*hgt*(dx/rx)*(dx/rx);
    let a=Math.atan2(x-AX,ay-y)*180/Math.PI; a=Math.max(-50,Math.min(50,a));
    // cut each stem so it ends inside the wrap
    const s=size/f.hd, stem=(f.h-f.hy)*s, keep=Math.hypot(x-AX,y-ay)+EXTRA;
    const clip=stem>keep?(stem-keep)/(f.h*s)*100:0;
    return {f,x,y,a,clip,w:s*f.w/W*100,z:Math.round(y)};
  });
}
function place(el,p){
  const f=p.f, ox=f.hx/f.w*100, oy=f.hy/f.h*100;
  el.style.left=p.x/W*100+'%'; el.style.top=p.y/H*100+'%'; el.style.width=p.w+'%'; el.style.zIndex=p.z;
  el.style.transformOrigin=ox+'% '+oy+'%';
  el.style.transform=`translate(${-ox}%,${-oy}%) rotate(${p.a}deg)`;
  el.style.clipPath=p.clip?`inset(0 0 ${p.clip}% 0)`:'none';
  el.firstChild.style.setProperty('--o',ox+'% '+oy+'%');
}
function mk(p,id){const d=document.createElement('div');d.className='fl';if(id)d.dataset.id=id;d.innerHTML=`<img alt="${p.f.name}" src="${p.f.src}">`;return d}

/* Draw a finished (non-interactive) bouquet into a .bq element */
function drawStatic(box,items){
  box.innerHTML='';
  layout(items).forEach(p=>{const el=mk(p);box.appendChild(el);place(el,p)});
  box.insertAdjacentHTML('beforeend',wrapHTML());
  setWrap(box,items.length);
}
/* Saved between pages: 'flowers' (list of flower ids) and 'card' ({to,msg,from}) */
const store={
  get(k,d){try{const v=localStorage.getItem('bq_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('bq_'+k,JSON.stringify(v))}catch(e){}},
  clear(){try{localStorage.removeItem('bq_flowers');localStorage.removeItem('bq_card')}catch(e){}}
};
