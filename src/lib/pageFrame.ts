// Illuminated page borders, generated as SVG sized to the page (original artwork).
// Pages 1 and 2 get the full frame with a medallion; every other page a narrow vine border.

// ground, deep, mid, accent, paper, gold
const GREEN_AND_ROSE = ["#cfe8cf", "#14532d", "#2f8a4c", "#c2457e", "#fbfdf6", "#8aa84a"];

/** Space the narrow border takes, so the text can be laid out inside it. */
export const FRAME_PADDING = "22px 24px";

// Ornate frame: distance from its edge to the title panel, and the panel's height.
const PANEL_INSET = 45;
const PANEL_HEIGHT = 48;
const MEDALLION_TOP = PANEL_INSET + PANEL_HEIGHT + 6;

/** Sizes of the pages 1-2 frame: just tall enough for a round medallion, within the space given. */
export function ornateLayout(W: number, H: number) {
  const width = W - 2 * PANEL_INSET;
  const height = Math.min(H, Math.round(width + 2 * MEDALLION_TOP + 24));
  return {
    height,
    radius: Math.min(width / 2 - 3, (height - 2 * MEDALLION_TOP) / 2 - 4),
    title: { x: PANEL_INSET, y: PANEL_INSET, width, height: PANEL_HEIGHT },
  };
}

export function pageFrameSvg(W: number, H: number, ornate: boolean): string {
const [ground, deep, mid, accent, paper, gold] = GREEN_AND_ROSE;
let o='';
const P=(d: string, f?: string | 0, s?: string, w?: number)=>`<path d="${d}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w||1}"`:''} stroke-linecap="round"/>`;
const C=(x: number, y: number, r: number, f: string, s?: string, w?: number)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="${w||.6}"`:''}/>`;
const R=(x: number, y: number, w: number, h: number, f?: string | 0, s?: string, sw?: number)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${sw||1}"`:''}/>`;
const bloom=(x: number, y: number, r: number, n: number, c1: string, c2: string)=>{let s=`<g transform="translate(${x} ${y})">`;for(let i=0;i<n;i++)s+=`<g transform="rotate(${i*360/n})">`+P(`M0 0C${-r*.75} ${-r*.35} ${-r*.6} ${-r*1.1} 0 ${-r*.85}C${r*.6} ${-r*1.1} ${r*.75} ${-r*.35} 0 0Z`,c1,deep,.45)+P(`M0 ${-r*.2}L0 ${-r*.65}`,0,paper,.5)+'</g>';
 s+=C(0,0,r*.34,c2,deep,.45)+C(0,0,r*.13,paper);return s+'</g>'};
const leaf=(x: number, y: number, a: number, l: number, c: string)=>`<g transform="translate(${x} ${y}) rotate(${a})">`+P(`M0 0C${l*.3} ${-l*.45} ${l*.75} ${-l*.35} ${l} 0C${l*.7} ${l*.3} ${l*.3} ${l*.3} 0 0Z`,c,deep,.4)+P(`M0 0Q${l*.5} ${-l*.08} ${l*.85} 0`,0,paper,.45)+'</g>';
const curl=(x: number, y: number, r: number, dir: number, c: string)=>P(`M${x} ${y}c${r*dir} ${-r*.2} ${r*1.5*dir} ${r*.9} ${r*.6*dir} ${r*1.2}s${-r*.9*dir} ${-r*.5} ${-r*.2*dir} ${-r*.6}`,0,c,.7);
// vine band of height h and length len, drawn left to right
const vine=(len: number, h: number, bg: string)=>{const n=Math.max(1,Math.round(len/(h*2.3))),L=len/n,m=h/2;let s=R(0,0,len,h,bg);
 for(let i=0;i<n;i++){const x=i*L,a=h*.3;
  s+=P(`M${x} ${m}C${x+L*.25} ${m-a*1.7} ${x+L*.25} ${m-a*1.7} ${x+L*.5} ${m}S${x+L*.75} ${m+a*1.7} ${x+L} ${m}`,0,mid,1.1);
  s+=leaf(x+L*.1,m-h*.12,35,h*.3,mid)+leaf(x+L*.4,m-h*.3,-20,h*.28,ground)+leaf(x+L*.6,m+h*.3,160,h*.28,ground)+leaf(x+L*.9,m+h*.12,215,h*.3,mid);
  s+=curl(x+L*.3,m+h*.06,h*.17,-1,deep)+curl(x+L*.72,m-h*.34,h*.15,1,deep);
  s+=bloom(x+L*.25,m+h*.1,h*.2,5,paper,accent)+bloom(x+L*.75,m-h*.08,h*.29,8,accent,gold)+C(x+L*.5,h*.14,h*.045,accent)+C(x+L*.02,h*.84,h*.045,accent)}
 return s};
const rope=(len: number, h: number)=>{const s=R(0,0,len,h,paper);let a='',b='';for(let x=0;x<len;x+=h*1.6){a+=`M${x} ${h*.15}q${h*.8} ${h*1.4} ${h*1.6} 0`;b+=`M${x} ${h*.85}q${h*.8} ${-h*1.4} ${h*1.6} 0`}return s+P(a,0,mid,.9)+P(b,0,deep,.9)};
const around=(x: number, y: number, w: number, h: number, th: number, draw: (len: number, h: number) => string)=>`<g transform="translate(${x} ${y})">${draw(w,th)}</g><g transform="translate(${x+w} ${y+h}) rotate(180)">${draw(w,th)}</g><g transform="translate(${x+w} ${y}) rotate(90)">${draw(h,th)}</g><g transform="translate(${x} ${y+h}) rotate(-90)">${draw(h,th)}</g>`;
const rosette=(x: number, y: number, r: number)=>R(x-r,y-r,r*2,r*2,deep,gold,1)+bloom(x,y,r*.92,12,paper,accent)+bloom(x,y,r*.55,8,accent,gold);
// lace edge: pointed arches with a palmette and a fine finial
const lace=(len: number, h: number)=>{const n=Math.round(len/(h*.95)),L=len/n;let s='';for(let i=0;i<n;i++){const x=i*L,c=x+L/2;
  s+=P(`M${x} ${h}C${x} ${h*.45} ${c-L*.12} ${h*.5} ${c} ${h*.08}C${c+L*.12} ${h*.5} ${x+L} ${h*.45} ${x+L} ${h}Z`,ground,deep,.8);
  s+=leaf(c,h*.92,-90,h*.5,mid)+leaf(c,h*.95,-138,h*.38,paper)+leaf(c,h*.95,-42,h*.38,paper)+bloom(c,h*.72,h*.15,6,accent,gold);
  s+=P(`M${c} ${h*.08}V${-h*.3}`,0,deep,.6)+C(c,-h*.34,1.1,accent)+P(`M${x} ${h*.55}V${h*.12}`,0,mid,.6)+C(x,h*.08,.9,deep)}return s};
if(!ornate){ // every other page: beading, vine, fine rules
 const b=15;o+=R(1,1,W-2,H-2,0,deep,1.4)+around(3,3,W-6,H-6,b,(l,h)=>vine(l,h,ground));
 o+=R(3,3,W-6,H-6,0,gold,1)+R(3+b,3+b,W-6-2*b,H-6-2*b,0,gold,1.4)+R(3+b+2.2,3+b+2.2,W-10.4-2*b,H-10.4-2*b,0,deep,.6);
 for(const [x,y] of [[10.5,10.5],[W-10.5,10.5],[10.5,H-10.5],[W-10.5,H-10.5]])o+=rosette(x,y,9);
}else{
 let k=12;o+=around(k,k,W-2*k,H-2*k,11,(l,h)=>`<g transform="translate(0 ${-h+1})">${lace(l,h)}</g>`);
 o+=R(k,k,W-2*k,H-2*k,paper,deep,1.4);
 o+=around(k+1.5,k+1.5,W-2*k-3,H-2*k-3,22,(l,h)=>vine(l,h,ground));
 for(const [x,y] of [[k+12,k+12],[W-k-12,k+12],[k+12,H-k-12],[W-k-12,H-k-12]])o+=rosette(x,y,12);
 k+=24;o+=R(k,k,W-2*k,H-2*k,0,gold,1.6)+around(k+1,k+1,W-2*k-2,H-2*k-2,4.5,rope);k+=7;o+=R(k,k,W-2*k,H-2*k,0,deep,1);
 const x0=k+2,w=W-2*x0,ph=PANEL_HEIGHT;
 // top panel is left plain for the surah title; the bottom one carries ornament
 o+=R(x0,k+2,w,ph,paper,gold,1.4)+R(x0+2.5,k+4.5,w-5,ph-5,0,deep,.6);
 {const y=H-k-2-ph;o+=`<g transform="translate(${x0} ${y})">`+R(0,0,w,ph,ground,deep,1)+`<g transform="translate(0 2)">${vine(w,ph-4,ground)}</g>`;
   o+=P(`M${w*.22} ${ph/2}C${w*.27} 2 ${w*.32} 5 ${w*.5} 4C${w*.68} 5 ${w*.73} 2 ${w*.78} ${ph/2}C${w*.73} ${ph-2} ${w*.68} ${ph-5} ${w*.5} ${ph-4}C${w*.32} ${ph-5} ${w*.27} ${ph-2} ${w*.22} ${ph/2}Z`,paper,gold,1.6)+bloom(w*.5,ph/2,9,10,accent,gold)+leaf(w*.56,ph/2,0,18,mid)+leaf(w*.44,ph/2,180,18,mid)+'</g>'}
 // round text medallion with filled spandrels
 const top=k+ph+8,hh=H-2*top,cx=W/2,cy=H/2,r=Math.min(w/2-3,hh/2-4);
 const med=`M${cx} ${cy-r}A${r} ${r} 0 1 1 ${cx} ${cy+r}A${r} ${r} 0 1 1 ${cx} ${cy-r}Z`;
 o+=R(x0,top-4,w,hh+8,ground,gold,1.2);
 let fill='';for(let y=top+8,r=0;y<top+hh;y+=26,r++)for(let x=x0+10+(r%2)*13;x<x0+w;x+=26)fill+=curl(x-11,y-9,7,1,mid)+leaf(x,y,(r*70+x)%360,13,mid)+leaf(x,y,(r*70+x+150)%360,11,paper)+bloom(x,y,5.5,6,(r%2?accent:paper),gold);
 o+=fill+P(med,paper,deep,5)+P(med,0,gold,2.6)+P(med,0,paper,.8);
 o+=`<g transform="translate(${cx} ${cy}) scale(.958) translate(${-cx} ${-cy})">`+P(med,0,mid,1)+'</g>';
 for(const y of [cy-r,cy+r])o+=bloom(cx,y,11,10,accent,gold);
}
return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" overflow="visible" aria-hidden="true">${o}</svg>`;
}
