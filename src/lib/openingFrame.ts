// Full-page frame for pages 1 and 2 (original artwork): a compact framed circle in the
// middle of the page, with rich border work filling the space above and below it.

const SIDE = 34;    // outer border at each side of the central block
const BORDER = 13;  // the block's own vine border
const PANEL = 40;   // title and ornament panels
const GAP = 5;

/** Where everything sits for a page of this size. */
export function openingLayout(W: number, H: number) {
  const bw = W - 2 * SIDE;
  const iw = bw - 2 * BORDER - 4;
  const bh = 2 * (BORDER + 2) + 2 * PANEL + 2 * GAP + iw;
  const by = Math.round((H - bh) / 2);
  return {
    side: SIDE, bx: SIDE, bw, bi: BORDER, th: PANEL, ix: SIDE + BORDER + 2, iw, bh, by,
    /** Radius of the space for the text. */
    radius: iw / 2 - 8,
    title: { x: W / 2 - iw * 0.3, y: by + BORDER + 2, width: iw * 0.6, height: PANEL },
  };
}

/** The drawing, as SVG elements for a W x H page. */
export function openingFrame(W: number, H: number): string {
const deep='#093518',pale='#effae9',green='#1d7233',lite='#a9d89c',paper='#fbfef8',pink='#d4387f',blush='#f4cfe0',grey='#dfe3dc';
let o='';
const P=(d: string,f?: string|0,s?: string,w?: number)=>`<path d="${d}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w||1}"`:''} stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x: number,y: number,r: number,f: string|0,s?: string,w?: number)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w||.6}"`:''}/>`;
const R=(x: number,y: number,w: number,h: number,f?: string|0,s?: string,sw?: number)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${sw||1}"`:''}/>`;
const G=(t: string,c: string)=>`<g transform="${t}">${c}</g>`;
const petal=(a: number,l: number,wd: number,f: string)=>G(`rotate(${a})`,P(`M0 0C${-wd} ${-l*.3} ${-wd*.9} ${-l*.75} 0 ${-l}C${wd*.9} ${-l*.75} ${wd} ${-l*.3} 0 0Z`,f,deep,.5));
const daisy=(x: number,y: number,r: number,n: number,c1: string,c2: string)=>{let s='';for(let i=0;i<n;i++)s+=petal(i*360/n,r,r*.38,c1);return G(`translate(${x} ${y})`,s+C(0,0,r*.32,c2,deep,.5)+C(0,0,r*.12,paper))};
const lotus=(x: number,y: number,s: number)=>G(`translate(${x} ${y}) scale(${s/20})`,petal(-72,15,6,blush)+petal(72,15,6,blush)+petal(-40,19,6.5,pink)+petal(40,19,6.5,pink)+petal(0,22,7,blush)+petal(0,15,4,pink)+petal(-115,11,4,lite)+petal(115,11,4,lite)+C(0,1,3.2,paper,deep,.6)+P('M-9 4Q0 11 9 4Q0 7 -9 4Z',green,deep,.5));
const leaf=(x: number,y: number,a: number,l: number,f: string)=>G(`translate(${x} ${y}) rotate(${a})`,P(`M0 0C${l*.3} ${-l*.42} ${l*.75} ${-l*.32} ${l} 0C${l*.7} ${l*.28} ${l*.3} ${l*.28} 0 0Z`,f,deep,.45)+P(`M${l*.1} 0H${l*.8}`,0,paper,.4));
const curl=(x: number,y: number,r: number,d: number,c: string,w?: number)=>P(`M${x} ${y}c${r*d} ${-r*.3} ${r*1.7*d} ${r*.8} ${r*.7*d} ${r*1.25}s${-r*d} ${-r*.45} ${-r*.2*d} ${-r*.65}`,0,c,w||.9);
// ogee arch with a lotus, repeating along a row of width w and height h
const archRow=(w: number,h: number,bg: string)=>{const n=Math.max(1,Math.round(w/(h*.92))),L=w/n;let s=R(0,0,w,h,bg,deep,.8);for(let i=0;i<n;i++){const x=i*L,c=x+L/2;
 const arch=(k: number)=>`M${x+k} ${h-k*.5}C${x+k} ${h*.45} ${c-L*.14} ${h*.42} ${c} ${k+1}C${c+L*.14} ${h*.42} ${x+L-k} ${h*.45} ${x+L-k} ${h-k*.5}`;
 s+=P(arch(1),paper,deep,.8)+P(arch(4),lite,deep,.6)+P(arch(7),green,paper,.8)+lotus(c,h*.74,Math.min(h*.5,L*.56))
  +daisy(x,h*.2,h*.13,8,paper,pink)+daisy(x+L,h*.2,h*.13,8,paper,pink)+leaf(x,h*.34,60,h*.2,lite)+leaf(x+L,h*.34,120,h*.2,lite)+curl(x+7,h*.12,h*.09,1,paper)+curl(x+L-7,h*.12,h*.09,-1,paper)}
 return s};
// grey domes with white scrolls
const domeRow=(w: number,h: number)=>{const n=Math.max(1,Math.round(w/(h*1.25))),L=w/n;let s=R(0,0,w,h,green,deep,.8);for(let i=0;i<n;i++){const c=i*L+L/2,r=Math.min(L*.48,h*.82);
 s+=P(`M${c-r} ${h*.9}C${c-r} ${h*.9-r*1.25} ${c+r} ${h*.9-r*1.25} ${c+r} ${h*.9}Z`,grey,deep,.9)+P(`M${c-r*.78} ${h*.86}C${c-r*.78} ${h*.9-r*.95} ${c+r*.78} ${h*.9-r*.95} ${c+r*.78} ${h*.86}`,0,paper,1.2)
 +curl(c-r*.5,h*.48,h*.12,1,deep)+curl(c+r*.5,h*.48,h*.12,-1,deep)+daisy(c,h*.6,h*.2,10,paper,pink)+leaf(c-r*.25,h*.72,190,h*.24,lite)+leaf(c+r*.25,h*.72,-10,h*.24,lite)
 +daisy(i*L,h*.2,h*.14,6,blush,green)+daisy((i+1)*L,h*.2,h*.14,6,blush,green)+P(`M${i*L} ${h*.34}V${h}`,0,paper,1)}return s};
// scrolling vine band
const vine=(w: number,h: number,bg: string)=>{const n=Math.max(1,Math.round(w/(h*1.9))),L=w/n,m=h/2;let s=R(0,0,w,h,bg,deep,.8);for(let i=0;i<n;i++){const x=i*L,a=h*.3;
 s+=P(`M${x} ${m}C${x+L*.25} ${m-a*1.7} ${x+L*.25} ${m-a*1.7} ${x+L*.5} ${m}S${x+L*.75} ${m+a*1.7} ${x+L} ${m}`,0,paper,1)+leaf(x+L*.08,m-h*.1,40,h*.32,lite)+leaf(x+L*.42,m-h*.28,-25,h*.28,lite)+leaf(x+L*.6,m+h*.28,155,h*.28,lite)+leaf(x+L*.92,m+h*.1,220,h*.32,lite)
 +daisy(x+L*.25,m+h*.06,h*.24,6,paper,pink)+daisy(x+L*.75,m-h*.06,h*.34,8,pink,blush)}return s};
const rope=(w: number,h: number)=>{let a='',b='';for(let x=0;x<w;x+=h*1.5){a+=`M${x} ${h*.15}q${h*.75} ${h*1.4} ${h*1.5} 0`;b+=`M${x} ${h*.85}q${h*.75} ${-h*1.4} ${h*1.5} 0`}return R(0,0,w,h,paper,deep,.7)+P(a,0,green,1.3)+P(b,0,pink,1.1)};
// pointed scallop edge; arrows point inward from beyond it
const lace=(w: number,h: number)=>{const n=Math.round(w/(h*1.15)),L=w/n;let s='';for(let i=0;i<n;i++){const x=i*L,c=x+L/2;
 s+=P(`M${x} ${h}V${h*.62}C${x} ${h*.3} ${c-L*.18} ${h*.42} ${c} 0C${c+L*.18} ${h*.42} ${x+L} ${h*.3} ${x+L} ${h*.62}V${h}Z`,green,deep,.9)
 +P(`M${x+2.5} ${h}C${x+2.5} ${h*.5} ${c-L*.14} ${h*.55} ${c} ${h*.22}C${c+L*.14} ${h*.55} ${x+L-2.5} ${h*.5} ${x+L-2.5} ${h}`,grey,paper,.8)+daisy(c,h*.72,h*.2,6,blush,pink)
 +P(`M${c} 0V-11`,0,deep,.7)+P(`M${c-2.4} -5L${c} -2L${c+2.4} -5`,0,deep,.7)+C(c,-12.5,1.6,pink)+P(`M${x} ${h*.45}V-5`,0,deep,.6)+C(x,-6.5,1.2,green)}return s};
const around=(x: number,y: number,w: number,h: number,draw: (len: number)=>string)=>G(`translate(${x} ${y})`,draw(w))+G(`translate(${x+w} ${y+h}) rotate(180)`,draw(w))+G(`translate(${x+w} ${y}) rotate(90)`,draw(h))+G(`translate(${x} ${y+h}) rotate(-90)`,draw(h));
const corner=(x: number,y: number,r: number)=>R(x-r,y-r,r*2,r*2,deep,paper,.8)+daisy(x,y,r*.98,12,paper,pink)+daisy(x,y,r*.55,8,pink,blush);

// compact framed circle in the middle
const {bx,bw,bi,th,ix,iw,bh,by,radius}=openingLayout(W,H);
// ---- outer field: fill everything around the block ----
const e=16;                                       // room for the arrows
o+=around(e,e,W-2*e,H-2*e,l=>lace(l,13));
const fx=e+13, fw=W-2*fx, fy=e+13;
o+=R(fx,fy,fw,H-2*fy,green,deep,1);
// side columns
const sw=bx-fx;
o+=G(`translate(${fx+sw} ${fy}) rotate(90)`,vine(H-2*fy,sw,green))+G(`translate(${W-fx-sw} ${H-fy}) rotate(-90)`,vine(H-2*fy,sw,green));
// rows above and below the block
const zone=by-fy;                                  // height of each
const rows: [string,number][]=zone>150?[['arch',.44],['vine',.14],['dome',.32],['rope',.10]]:zone>90?[['arch',.56],['dome',.34],['rope',.10]]:[['arch',.85],['rope',.15]];
for(const top of [true,false]){let s='',y=0;for(const [k,f] of rows){const h=zone*f;s+=G(`translate(0 ${y})`,k==='arch'?archRow(bw,h,green):k==='dome'?domeRow(bw,h):k==='vine'?vine(bw,h,lite):rope(bw,h));y+=h}
 o+=top?G(`translate(${bx} ${fy})`,s):G(`translate(${bx} ${H-fy}) scale(1 -1)`,s)}
for(const [x,y] of [[fx+sw/2,fy+sw/2],[W-fx-sw/2,fy+sw/2],[fx+sw/2,H-fy-sw/2],[W-fx-sw/2,H-fy-sw/2],[fx+sw/2,by],[W-fx-sw/2,by],[fx+sw/2,by+bh],[W-fx-sw/2,by+bh]])o+=corner(x,y,sw*.5);
// block
o+=R(bx,by,bw,bh,paper,deep,1.6)+around(bx+1,by+1,bw-2,bh-2,l=>vine(l,bi-1,green))+R(bx+bi,by+bi,bw-2*bi,bh-2*bi,blush,deep,1);
const panel=(y: number,title: boolean)=>{let s=R(ix,y,iw,th,green,deep,1);for(const x of [ix+17,ix+iw-17])s+=lotus(x,y+th*.68,19);for(const x of [ix+40,ix+iw-40])s+=daisy(x,y+th/2,7,8,paper,pink)+leaf(x,y+th*.3,-90,9,lite)+leaf(x,y+th*.7,90,9,lite);
 const cw=title?iw*.66:iw*.5,cx=W/2;s+=P(`M${cx-cw/2} ${y+th/2}Q${cx-cw/2+10} ${y+2} ${cx-cw/2+28} ${y+4}H${cx+cw/2-28}Q${cx+cw/2-10} ${y+2} ${cx+cw/2} ${y+th/2}Q${cx+cw/2-10} ${y+th-2} ${cx+cw/2-28} ${y+th-4}H${cx-cw/2+28}Q${cx-cw/2+10} ${y+th-2} ${cx-cw/2} ${y+th/2}Z`,lite,deep,1);
 if(!title)s+=lotus(cx,y+th*.72,24)+curl(cx-22,y+12,8,-1,deep)+curl(cx+22,y+12,8,1,deep)+daisy(cx-44,y+th/2,6,6,blush,pink)+daisy(cx+44,y+th/2,6,6,blush,pink);return s};
const tY=by+bi+2, bY=by+bh-bi-2-th; o+=panel(tY,true)+panel(bY,false);
const cy=by+bh/2, cx=W/2, r=radius+6, sy=cy-r-2;
o+=R(ix,sy,iw,2*r+4,green,deep,1);
for(const [sx,syy,a] of [[ix,sy,0],[ix+iw,sy,90],[ix+iw,sy+2*r+4,180],[ix,sy+2*r+4,270]])o+=G(`translate(${sx} ${syy}) rotate(${a})`,lotus(19,30,17)+curl(34,5,11,1,paper,1.4)+curl(5,34,11,1,paper,1.4)+leaf(30,12,15,20,lite)+leaf(12,30,75,20,lite)+daisy(52,9,6,8,paper,pink)+daisy(9,52,6,8,paper,pink)+leaf(62,7,5,14,blush)+leaf(7,62,85,14,blush));
o+=C(cx,cy,r,lite,deep,4)+C(cx,cy,r-3.5,0,paper,2)+`<circle cx="${cx}" cy="${cy}" r="${r-3.5}" fill="none" stroke="${deep}" stroke-width="1.6" stroke-dasharray="3 3"/>`+C(cx,cy,r-6.5,pale,green,1);
return o;
}
