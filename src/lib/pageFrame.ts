// Illuminated page borders, generated as SVG sized to the page (original artwork).
// Pages 1 and 2 use openingFrame.ts; every other page gets a narrow vine border.

// ground, deep, mid, accent, paper, gold
const GREEN_AND_ROSE = ["#aed6b0", "#0b3b1f", "#1f6b37", "#c2457e", "#fbfdf6", "#8aa84a"];

import { openingFrame } from "./openingFrame";

/** Space the narrow border takes, so the text can be laid out inside it. */
export const FRAME_PADDING = "22px 24px";

/** Margin around the frame image, for the finials that poke past its edge. */
export const FRAME_BLEED = 4;

export function pageFrameSvg(W: number, H: number, ornate: boolean, scale: number): string {
if (ornate) return wrap(openingFrame(W, H), W, H, scale);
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
const around=(x: number, y: number, w: number, h: number, th: number, draw: (len: number, h: number) => string)=>`<g transform="translate(${x} ${y})">${draw(w,th)}</g><g transform="translate(${x+w} ${y+h}) rotate(180)">${draw(w,th)}</g><g transform="translate(${x+w} ${y}) rotate(90)">${draw(h,th)}</g><g transform="translate(${x} ${y+h}) rotate(-90)">${draw(h,th)}</g>`;
const rosette=(x: number, y: number, r: number)=>R(x-r,y-r,r*2,r*2,deep,gold,1)+bloom(x,y,r*.92,12,paper,accent)+bloom(x,y,r*.55,8,accent,gold);
// beading, vine, fine rules
{
 const b=15;o+=R(1,1,W-2,H-2,0,deep,1.4)+around(3,3,W-6,H-6,b,(l,h)=>vine(l,h,ground));
 o+=R(3,3,W-6,H-6,0,gold,1)+R(3+b,3+b,W-6-2*b,H-6-2*b,0,gold,1.4)+R(3+b+2.2,3+b+2.2,W-10.4-2*b,H-10.4-2*b,0,deep,.6);
 for(const [x,y] of [[10.5,10.5],[W-10.5,10.5],[10.5,H-10.5],[W-10.5,H-10.5]])o+=rosette(x,y,9);
}
return wrap(o, W, H, scale);
}

function wrap(body: string, W: number, H: number, scale: number) {
  const B = FRAME_BLEED;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round((W + 2 * B) * scale)}" height="${Math.round((H + 2 * B) * scale)}" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}">${body}</svg>`;
}
