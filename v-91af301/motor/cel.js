// Mundo em 3D de verdade com cara de desenho animado: luz em faixas, contorno a tinta e sombra no chão.
// Fica num canvas próprio, atrás da tela de pixels. Onde a tela tem a cor VAZIO, o mundo aparece.
// Unidades: x para a direita, y para cima, z para a frente. Tudo em milhares de unidades da estrada.
export const VAZIO = 63;

const COMUM = `#version 300 es
precision highp float;
uniform vec3 uCam; uniform float uYaw; uniform vec4 uLente; uniform vec2 uTela; uniform float uOrto;
vec3 paraCamera(vec3 w){ vec3 d=w-uCam; float c=cos(uYaw), s=sin(uYaw); return vec3(d.x*c-d.z*s, d.y, d.x*s+d.z*c); }
// uLente: foco em pixels, linha do horizonte, perto, longe
vec4 projeta(vec3 v){ float f=uLente.x, n=uLente.z, l=uLente.w; float x=v.x*f*2./uTela.x, y=v.y*f*2./uTela.y+(1.-2.*uLente.y/uTela.y)*v.z; return vec4(x, y, (l+n)/(l-n)*v.z-2.*l*n/(l-n), v.z); }
`;
const VS = COMUM + `
layout(location=0) in vec3 aPos; layout(location=1) in vec4 aNorm; layout(location=2) in vec4 aCor; layout(location=3) in vec2 aUv;
layout(location=4) in vec4 iPos; layout(location=5) in vec4 iEsc; layout(location=6) in vec4 iTom; layout(location=7) in vec4 iRot;
uniform float uSombra, uAereo; uniform vec3 uSol;
out vec3 vMundo, vNorm; out vec4 vCor; out vec2 vUv; out float vId;
void main(){
  int tp=int(aCor.a*255.+.5); vec3 q=aPos, m=aNorm.xyz;
  if(tp==8||tp==9){ // roda: gira em volta do eixo (aUv: altura e comprimento do centro) e, na frente, esterça
    float a=cos(iTom.g), b=sin(iTom.g); vec2 r=q.yz-aUv; q.yz=aUv+vec2(r.x*a-r.y*b, r.x*b+r.y*a); m.yz=vec2(m.y*a-m.z*b, m.y*b+m.z*a);
    if(tp==9){ float e=cos(iTom.b), f=sin(iTom.b); vec2 o=vec2(aNorm.w/2.5,aUv.y), d=q.xz-o; q.xz=o+vec2(d.x*e+d.y*f, d.y*e-d.x*f); m.xz=vec2(m.x*e+m.z*f, m.z*e-m.x*f); } }
  if(iRot.x!=0.||iRot.y!=0.){ // mortal (x) e capotada (y), em volta da altura iRot.z: é o que gira() faz em js
    q.y-=iRot.z; float cp=cos(iRot.x), sp=sin(iRot.x), cr=cos(iRot.y), sr=sin(iRot.y); q.yz=vec2(q.y*cp+q.z*sp, q.z*cp-q.y*sp); m.yz=vec2(m.y*cp+m.z*sp, m.z*cp-m.y*sp); q.xy=vec2(q.x*cr-q.y*sr, q.x*sr+q.y*cr); m.xy=vec2(m.x*cr-m.y*sr, m.x*sr+m.y*cr); q.y+=iRot.z; }
  float c=cos(iPos.w), s=sin(iPos.w); vec3 p=q*iEsc.xyz, n=m/iEsc.xyz;
  vec3 g=vec3(p.x*c+p.z*s, p.y, p.z*c-p.x*s); n=vec3(n.x*c+n.z*s, n.y, n.z*c-n.x*s);
  if(uSombra>.5){ float voa=uAereo>.5&&iPos.y>.2?iPos.y-.06:0.; g.xz-=uSol.xz/max(uSol.y,.2)*(g.y+voa); g.y=.012-voa+iEsc.w*(g.z*c+g.x*s); } // uAereo: o chão é plano, então a sombra de quem flutua desce até ele else g.y+=iEsc.w*(g.z*c+g.x*s);
  vMundo=g+iPos.xyz; vNorm=normalize(n); vCor=vec4(tp==2?aCor.rgb:aCor.rgb*iTom.r, aCor.a); vUv=aUv; vId=iTom.a;
  gl_Position=projeta(paraCamera(vMundo));
}`;
/** Duas versões: a dos carros e pessoas (RICO) tem brilho, vidro e cromado; a do cenário não paga por isso. CORTA abre a parede entre a câmera e o carro. */
const FS = (rico, corta) => `#version 300 es
${rico ? '#define RICO\n' : ''}${corta ? '#define CORTA\n' : ''}precision highp float;
in vec3 vMundo, vNorm; in vec4 vCor; in vec2 vUv; in float vId;
uniform vec3 uCam, uSol, uNeb, uFrio, uQuente, uJog, uDir; uniform vec4 uNoite; uniform vec2 uAlc; uniform vec4 uLuz[8]; uniform float uCorta; uniform vec3 uFaixa, uAsf, uZebraA, uZebraB; uniform float uVias;
layout(location=0) out vec4 oCor; layout(location=1) out vec4 oNorm;
float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float faixa(float d, float l){ float a=fwidth(d); return 1.-smoothstep(l-a, l+a, abs(d)); }
void main(){
#ifdef CORTA
  if(vMundo.y>.12&&length(vMundo.xz-uCam.xz)<uCorta) discard;
#endif
  int tipo=int(vCor.a*255.+.5); vec3 c=vCor.rgb, n=normalize(vNorm); float tinta=1., brilho=0., alfa=1.;
#ifdef RICO
  vec3 V=normalize(uCam-vMundo), fc=cross(dFdx(vMundo),dFdy(vMundo)); if(dot(fc,V)<0.) fc=-fc;
  bool forro=tipo==7&&dot(n,fc)<0.; if(forro) c=vec3(.15,.15,.2); // lataria vista por dentro
  if(tipo==2) brilho=1.; else if(tipo==4) tinta=0.;
#else
  if(tipo==1){ // asfalto: uv.x vai de -1 a 1 na largura, uv.y conta faixas de comprimento
    float u=vUv.x, v=vUv.y; c=uAsf*(.96+.04*h2(floor(vec2(u*9., v*1.5)))); float marca=faixa(abs(u)-.42, .13)*.05+faixa(abs(u)-.2,.09)*.03; c*=1.-marca;
    if(vNorm.y>0.){ float b=faixa(abs(u)-.955, .014); c=mix(c, vec3(.93,.94,.98), b);
      float tr=step(.5, fract(v/6.)); for(float i=1.; i<uVias; i++) c=mix(c, uFaixa, tr*faixa(u+1.-2.*i/uVias, .013)); }
  } else if(tipo==5){ vec2 q=floor(vec2(vUv.x*6., vUv.y*1.5)); c=mod(q.x+q.y,2.)<.5?vec3(.07,.07,.12):vec3(.97); }
  else if(tipo==2){ brilho=1.; }
  else if(tipo==3){ // fachada: janelas em grade
    vec2 g=vUv, cel=floor(g), f=fract(g); float j=step(.2,f.x)*step(f.x,.8)*step(.26,f.y)*step(f.y,.8); float ac=h2(cel+floor(vId*97.)); float dist=length(vMundo-uCam);
    vec3 vid=uNoite.x>.5?(ac>.52?vec3(1.,.84,.45):vec3(.1,.12,.24)):mix(vec3(.38,.6,.78),vec3(.72,.88,.95),step(.62,f.y+f.x*.35-.2)); if(cel.y<.5){ vid=c*.55; j*=step(.3,fract(g.x*.5)); }
    c=mix(c,vid,j); if(uNoite.x>.5&&j>.5&&ac>.52&&cel.y>.5) brilho=.95; }
  else if(tipo==4){ tinta=0.; }
#endif
  float d=dot(n,uSol), wd=min(.08,fwidth(d)+.002), t=smoothstep(-wd,wd,d)*.5+smoothstep(.52-wd,.52+wd,d)*.5; if(tipo==1||tipo==5||tipo==4) t=.75;
  vec3 claro=mix(c*uFrio, c, min(1.,t*2.)); claro=mix(claro, min(vec3(1.),c*uQuente), max(0.,t*2.-1.));
#ifdef RICO
  vec3 R=reflect(-V,n); float wr=min(.1,fwidth(R.y)+.003), sp=dot(n,normalize(uSol+V)), lus=uNoite.x>.5?.35:1.;
  if(tipo==10){ float h=R.y+R.x*.06; c=h>.5?vec3(.97,.98,1.):h>.12?mix(uNeb,vec3(.86,.9,.96),.6):h>-.06?vec3(.2,.21,.3):h>-.4?vec3(.5,.52,.6):vec3(.72,.74,.8); c*=.55+.45*vCor.rgb; claro=c; } // cromado: céu, horizonte e chão em faixas
  if(tipo==6||tipo==11){ float fr=1.-abs(dot(n,V)), q=vUv.x*.62+vUv.y*.5, l=step(abs(q-.12),.085)+step(abs(q-.33),.03); c=mix(vec3(.13,.19,.27),mix(uNeb,vec3(.55,.72,.86),.5),smoothstep(.3,.36,R.y)*.22+smoothstep(.62,.68,fr)*.3); c=mix(c,vec3(.8,.91,.98),l*.66); claro=c; alfa=tipo==11?1.:clamp(.36+smoothstep(.62,.68,fr)*.3+l*.16,0.,.9); }
#endif
  if(uNoite.x>.5){
    vec3 v=vMundo-uJog; float fr=dot(v,uDir), la=abs(v.x*uDir.z-v.z*uDir.x), cone=smoothstep(.3+fr*.5, .14+fr*.36, la)*smoothstep(.2,.55,fr)*(1.-smoothstep(4.5,11.,fr))*(1.-smoothstep(.9,2.6,v.y)); float l=cone*(.55+.45*max(0.,1.-fr/8.)); vec3 mor=vec3(0.);
    for(int i=0;i<8;i++){ if(uLuz[i].w<=0.) continue; vec3 q=vMundo-uLuz[i].xyz; q.y*=.45; float k=1.-length(q)/uLuz[i].w; if(k>0.) mor+=vec3(1.,.72,.36)*smoothstep(0.,.08,k)*(.35+.4*smoothstep(.42,.46,k)); }
    float q=floor(l*4.+.35)/4.; vec3 amb=vec3(.23,.26,.5)*(.75+.35*t)*(1.+uNoite.y); claro=c*(amb+vec3(1.,.95,.8)*q+min(mor,vec3(.85))); }
#ifdef RICO
  if(tipo==7&&!forro){ claro=mix(claro,claro*.72+uNeb*.28,smoothstep(.52-wr,.52+wr,R.y)*.26*lus); claro=mix(claro,claro*.62+.38,smoothstep(.966,.971,sp)*.45*lus); claro=mix(claro,vec3(1.),smoothstep(.9945,.9965,sp)*.6*lus); }
#endif
  c=mix(claro, c, brilho);
  float z=length(vMundo-uCam), nb=smoothstep(uAlc.x,uAlc.y,z); nb=floor(nb*14.+.5)/14.; c=mix(c,uNeb,nb*(1.-brilho*.4));
  oCor=vec4(c,alfa); oNorm=vec4(n*.5+.5, tinta*(.1+.9*fract(vId*7.31+.013)));
}`;
const FSSOMBRA = `#version 300 es
precision mediump float; layout(location=0) out vec4 oCor; void main(){ oCor=vec4(1.); }`;
const VSCHAPA = COMUM + `
layout(location=0) in vec2 aP; uniform vec3 uOnde; uniform vec4 uTam; uniform vec4 uUv; out vec2 vUv; out vec3 vMundo;
// uTam: largura, altura, giro no chão, virada para a câmera (1) ou presa ao mundo (0)
void main(){ float g=mix(uTam.z,uYaw+uTam.z,uTam.w), c=cos(g), s=sin(g); vec3 p=uOnde+vec3(aP.x*uTam.x*c, aP.y*uTam.y, -aP.x*uTam.x*s); vMundo=p; vUv=vec2(mix(uUv.x,uUv.z,aP.x+.5), mix(uUv.w,uUv.y,aP.y)); gl_Position=projeta(paraCamera(p)); gl_Position.z-=.0004*gl_Position.w; }`;
const FSCHAPA = `#version 300 es
precision highp float;
in vec2 vUv; in vec3 vMundo; uniform sampler2D uFig; uniform vec3 uNeb, uCam, uJog, uDir; uniform vec4 uNoite; uniform vec2 uAlc; uniform vec4 uLuz[8]; uniform float uProprio; uniform vec2 uFigT;
layout(location=0) out vec4 oCor; layout(location=1) out vec4 oNorm;
void main(){ // aumenta sem borrar: cada pixel do sprite fica quadrado e com a beirada lisa
  vec2 p=vUv*uFigT, i=floor(p-.5)+.5, f=p-i, a=max(fwidth(p),vec2(1e-4)); vec2 uv=(i+clamp((f-.5)/a+.5,0.,1.))/uFigT; vec4 q=texture(uFig,uv); if(q.a<.5) discard; vec3 c=q.rgb/q.a;
  if(uNoite.x>.5&&uProprio<.9){ vec3 v=vMundo-uJog; float fr=dot(v,uDir), la=abs(v.x*uDir.z-v.z*uDir.x), l=smoothstep(.6+fr*.3,.3+fr*.2,la)*smoothstep(.2,.55,fr)*(1.-smoothstep(5.,10.5,fr)), m=0.; for(int k=0;k<8;k++) if(uLuz[k].w>0.){ vec3 q=vMundo-uLuz[k].xyz; q.y*=.45; m+=.5*smoothstep(0.,.3,1.-length(q)/uLuz[k].w); } float lum=dot(c,vec3(.3,.59,.11)), viva=(uProprio>.3?.42:0.)+smoothstep(.3,.5,c.r-max(c.g,c.b))+smoothstep(.86,.95,lum)*.6; c*=min(vec3(1.05),vec3(.36,.4,.62)+vec3(1.,.95,.82)*(floor(l*4.+.35)/4.*.8+min(m,.6))+viva*.7); }
  float z=length(vMundo-uCam), nb=smoothstep(uAlc.x,uAlc.y,z); c=mix(c,uNeb,floor(nb*14.+.5)/14.*step(uProprio,.9)); oCor=vec4(c,1.); oNorm=vec4(.5,.5,.5,0.); }`;
const VSQ = `#version 300 es
layout(location=0) in vec2 aP; out vec2 vP; void main(){ vP=aP*.5+.5; gl_Position=vec4(aP,0.,1.); }`;
// o céu fica no fundo de tudo e é pintado depois: só onde nada o cobriu
const VSCEU = VSQ.replace('0.,1.)', '1.,1.)');
const FSCEU = `#version 300 es
precision highp float;
in vec2 vP; uniform vec2 uTela; uniform vec4 uLente; uniform float uYaw, uTempo; uniform vec3 uCeu[3]; uniform vec3 uMonte[3]; uniform vec3 uSolCor, uNuvem, uNeb; uniform vec4 uAstro; uniform vec4 uTipo; uniform vec4 uNoite;
layout(location=0) out vec4 oCor; layout(location=1) out vec4 oNorm;
float h1(float p){ return fract(sin(p*127.1)*43758.5453); } float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float r1(float x, float n){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(mod(i,n)+n), h1(mod(i+1.,n)+n), f); }
void main(){
  vec2 p=vec2(vP.x,1.-vP.y)*uTela; float x=(p.x-uTela.x*.5)/uLente.x, az=uYaw+atan(x), el=(uLente.y-p.y)/uLente.x/sqrt(1.+x*x), px=1./uLente.x;
  float g=clamp(el/.95,0.,1.); g=floor(pow(g,.8)*11.+.5)/11.; vec3 c=g<.45?mix(uCeu[2],uCeu[1],g/.45):mix(uCeu[1],uCeu[0],(g-.45)/.55);
  if(uNoite.x>.5){ vec2 q=vec2(az*26.,el*26.), i=floor(q); float s=h2(i); vec2 o=vec2(h2(i+3.),h2(i+9.))*.7+.15; if(s>.86) c=mix(c,vec3(.95,.97,1.),smoothstep(.07,.03,length(fract(q)-o))*(.45+.55*h2(i+5.))*smoothstep(.05,.3,el)); }
  float d=length(vec2(atan(sin(az-uAstro.x),cos(az-uAstro.x)),el-uAstro.y)); c=mix(c,mix(c,uSolCor,.22),smoothstep(px,-px,d-uAstro.z*2.1)); c=mix(c,mix(c,uSolCor,.35),smoothstep(px,-px,d-uAstro.z*1.5)); c=mix(c,uSolCor,smoothstep(px,-px,d-uAstro.z));
  if(uTipo.x>.0){ // nuvens de desenho: bolas com barriga reta
    for(float k=0.;k<2.;k++){ float esc=k<.5?1.55:2.6, a=az*esc+uTempo*.004*(1.+k)+k*3.7, i=floor(a), v=h1(i+k*31.), y0=.24+k*.2+v*.16; if(v<uTipo.x){ float tm=k<.5?1.:.62; vec2 q=vec2((fract(a)-.5)/esc, el-y0)/tm; float m=1e3; for(float j=0.;j<5.;j++){ float w=h1(i*7.+j+k*11.); m=min(m,length(q-vec2((j-2.)*.062,.012+w*.012))-(.036+.034*w*(1.-abs(j-2.)*.35))); } m*=tm; q*=tm; m=max(m,-q.y-.012); float s=max(m,0.); c=mix(c,mix(uNuvem,c,.32),smoothstep(px*1.4,-px*1.4,m)); c=mix(c,mix(uNuvem,vec3(1.),.35*(1.-uNoite.x)),smoothstep(px*1.4,-px*1.4,max(m+.012,-(q.y-.03)))); } } }
  for(int k=0;k<3;k++){ float a=az*(3.2+float(k)*2.3), y=uTipo.y>.5?0.:(r1(a,64.)*.1+r1(a*3.1+7.,64.)*.035)*(1.25-float(k)*.36)+.05-float(k)*.022;
    if(uTipo.y>.5){ float e=9.+float(k)*7., b=floor(az*e), t=h1(b+float(k)*50.); y=(.05+t*t*.2)*(1.1-float(k)*.3)+.02; if(el<y&&uTipo.w>.5&&k>0){ vec2 w=vec2(az*e*4.,el*95.); if(h2(floor(w)+float(k))>.72&&fract(w.x)>.3&&fract(w.y)>.4&&el>.0){ c=vec3(1.,.82,.45); continue; } } }
    c=mix(c,uMonte[k],smoothstep(px,-px,el-y)); }
  // abaixo do horizonte: o vale lá longe, em camadas que clareiam até a cor da neblina
  if(el<.0){ c=mix(uMonte[2],uNeb,.35); for(int k=0;k<4;k++){ float f=float(k), a=az*(6.+f*3.)+f*9., y=-.035-f*.06-(uTipo.y>.5?floor(h1(floor(a*2.2))*4.)*.012:r1(a,64.)*.05); c=mix(c,mix(uMonte[2],uNeb,.5+f*.16),smoothstep(px,-px,el-y)); } }
  oCor=vec4(c,1.); oNorm=vec4(.5,.5,.5,0.);
}`;
const FSFIM = `#version 300 es
precision highp float;
in vec2 vP; uniform sampler2D uC, uN, uZ; uniform vec2 uPx; uniform vec4 uLente; uniform float uFade, uGrossura, uSil; uniform vec3 uTinta; out vec4 o;
float z(vec2 p){ float d=texture(uZ,p).r*2.-1.; return 2.*uLente.z*uLente.w/(uLente.w+uLente.z-d*(uLente.w-uLente.z)); }
void main(){ vec3 c=texture(uC,vP).rgb; vec4 n=texture(uN,vP); float z0=z(vP), e=0.; vec2 g=uPx*uGrossura;
  vec4 a=texture(uN,vP+vec2(g.x,0.)), b=texture(uN,vP-vec2(g.x,0.)), d=texture(uN,vP+vec2(0.,g.y)), f=texture(uN,vP-vec2(0.,g.y)); float za=z(vP+vec2(g.x,0.)), zb=z(vP-vec2(g.x,0.)), zd=z(vP+vec2(0.,g.y)), zf=z(vP-vec2(0.,g.y));
  // silhueta: a profundidade dobra de repente. quina: a direção da face muda. sprites (a=0) já têm contorno próprio
  float zs=min(z0,min(min(za,zb),min(zd,zf))), sil=max(abs(za+zb-2.*z0),abs(zd+zf-2.*z0))/z0*uSil; bool sp=n.a<.05||(a.a<.05&&za<=z0)||(b.a<.05&&zb<=z0)||(d.a<.05&&zd<=z0)||(f.a<.05&&zf<=z0);
  if(!sp){ e=smoothstep(.05,.12,sil); vec3 m=n.xyz*2.-1.; float q=min(min(dot(m,a.xyz*2.-1.),dot(m,b.xyz*2.-1.)),min(dot(m,d.xyz*2.-1.),dot(m,f.xyz*2.-1.))); if(a.a>.05&&b.a>.05&&d.a>.05&&f.a>.05) e=max(e,(1.-smoothstep(.35,.6,q))*.75); }
  e*=1.-smoothstep(uLente.w*.16,uLente.w*.46,zs); c=mix(c,uTinta,e); o=vec4(c*(1.-uFade),1.); }`;

// Materiais (tipo): 0 fosco, 1 asfalto, 2 aceso, 3 fachada, 4 liso sem tinta, 5 xadrez, 6 vidro que deixa ver, 7 lataria com brilho, 8 e 9 roda de trás e da frente
// (a fração do tipo guarda o centro da roda na largura: .5 + x * 1,25), 10 cromado, 11 vidro fechado. Nas cópias, o tom é [claridade, giro da roda, esterço].
const COR3 = h => typeof h === 'string' ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) : h;
export const cor3 = COR3;

/** Monta malhas: cada peça junta triângulos com posição, normal, cor e tipo de material. */
export class Malha {
  constructor() { this.b = new Float32Array(12 * 4096); this.n = 0; }
  /** Os números já escritos, 12 por vértice. */
  get v() { return this.b.subarray(0, this.n); }
  vert(p, n, c, tipo = 0, u = 0, v = 0) { let i = this.n; if (i + 12 > this.b.length) { const q = new Float32Array(this.b.length * 2); q.set(this.b); this.b = q; } const b = this.b; b[i] = p[0]; b[++i] = p[1]; b[++i] = p[2]; b[++i] = n[0]; b[++i] = n[1]; b[++i] = n[2]; b[++i] = c[0]; b[++i] = c[1]; b[++i] = c[2]; b[++i] = tipo; b[++i] = u; b[++i] = v; this.n += 12; }
  tri(a, b, c, cor, tipo = 0, n) { if (!n) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...n) || 1; n = n.map(q => q / m); } cor = COR3(cor); for (const p of [a, b, c]) this.vert(p, n, cor, tipo); return this; }
  quad(a, b, c, d, cor, tipo = 0, uv, n) { cor = COR3(cor); if (!n) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const m = Math.hypot(...n) || 1; n = n.map(q => q / m); } const t = uv || [[0, 0], [0, 0], [0, 0], [0, 0]], P = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) this.vert(P[i], n, cor, tipo, t[i][0], t[i][1]); return this; }
  /** Caixa com centro na base. janelas: [colunas, andares, sorteio] pinta fachada nos quatro lados. */
  caixa(x, y, z, w, h, d, cor, { tipo = 0, topo, janelas } = {}) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, g = y + h, T = janelas ? 3 : tipo, L = janelas ? janelas[0] : 0, H = janelas ? janelas[1] : 0, K = janelas ? Math.max(1, Math.round(L * d / w)) : 0, J = janelas?.[2] || 0, uv = l => janelas ? [[J, 0], [J, H], [J + l, H], [J + l, 0]] : null;
    this.quad([a, y, e], [a, g, e], [b, g, e], [b, y, e], cor, T, uv(L), [0, 0, -1]); this.quad([b, y, f], [b, g, f], [a, g, f], [a, y, f], cor, T, uv(L), [0, 0, 1]); this.quad([a, y, f], [a, g, f], [a, g, e], [a, y, e], cor, T, uv(K), [-1, 0, 0]); this.quad([b, y, e], [b, g, e], [b, g, f], [b, y, f], cor, T, uv(K), [1, 0, 0]); this.quad([a, g, e], [a, g, f], [b, g, f], [b, g, e], topo || cor, tipo, null, [0, 1, 0]); return this;
  }
  /** Tronco de cone com n lados: r0 embaixo, r1 em cima. */
  cone(x, y, z, r0, r1, h, n, cor, { tipo = 0, liso = true, tampa = true } = {}) {
    cor = COR3(cor); const q = (r0 - r1) / h, m = Math.hypot(1, q), P = i => { const a = i / n * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; };
    for (let i = 0; i < n; i++) { const A = P(i), B = P(i + 1), M = P(i + .5), nA = liso ? A : M, nB = liso ? B : M, p = [[A, r0, y, nA], [A, r1, y + h, nA], [B, r1, y + h, nB], [A, r0, y, nA], [B, r1, y + h, nB], [B, r0, y, nB]]; for (const [d, r, yy, nn] of p) this.vert([x + d[0] * r, yy, z + d[1] * r], [nn[0] / m, q / m, nn[1] / m], cor, tipo); if (tampa && r1 > 0) for (const v of [[0, 0], B, A]) this.vert([x + v[0] * r1, y + h, z + v[1] * r1], [0, 1, 0], cor, tipo); } return this;
  }
  /** Bola achatável, com ruído opcional: copa de árvore, pedra, arbusto. */
  bola(x, y, z, rx, ry, rz, cor, { n = 8, ruido = 0, semente = 1, tipo = 0, faces = false } = {}) {
    cor = COR3(cor); const m = Math.max(4, n >> 1) + 1, h = (i, j) => { const s = Math.sin((i % n) * 91.7 + j * 47.3 + semente * 13.1) * 43758.5; return 1 + (s - Math.floor(s) - .5) * ruido; };
    const P = (i, j) => { const a = i / n * Math.PI * 2, b = j / m * Math.PI, d = [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)], k = j === 0 || j === m ? 1 : h(i, j); return { p: [x + d[0] * rx * k, y + d[1] * ry * k, z + d[2] * rz * k], n: d }; };
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), T = q => { if (faces) { this.tri(q[0].p, q[1].p, q[2].p, cor, tipo); return; } for (const v of q) this.vert(v.p, v.n, cor, tipo); }; if (j) T([a, b, c]); if (j < m - 1) T([a, c, d]); } return this;
  }
}

/** O vidro (tipo 6) vai para o fim, porque é pintado depois de tudo. */
const separa = v => { let k = 0; for (let i = 9; i < v.length; i += 12) if (v[i] === 6) k += 12; if (!k) return [v, v.length / 12]; const o = new Float32Array(v.length); let a = 0, b = v.length - k; for (let i = 0; i < v.length; i += 12) { const g = v[i + 9] === 6, q = g ? b : a; for (let j = 0; j < 12; j++) o[q + j] = v[i + j]; if (g) b += 12; else a += 12; } return [o, a / 12]; };
/** Gira um ponto do jeito das cópias: mortal (rx, nariz para cima), capotada (rz, lado direito para cima) em volta da altura piv, e depois o rumo a. */
export const gira = ([x, y, z], rx, rz, a, piv = 0) => { y -= piv; const cp = Math.cos(rx), sp = Math.sin(rx), cr = Math.cos(rz), sr = Math.sin(rz); [y, z] = [y * cp + z * sp, z * cp - y * sp]; [x, y] = [x * cr - y * sr, x * sr + y * cr]; y += piv; const c = Math.cos(a), s = Math.sin(a); return [x * c + z * s, y, z * c - x * s]; };
const TAM = 28; // posição 12, normal 4, cor 4, uv 8
/** Aperta a malha no formato da placa de vídeo. Não precisa de tela, então roda também fora da página. cheio: onde começa o vidro. rico: tem brilho, vidro ou roda. */
export const empacota = m => { let rico = false; const [v, cheio] = separa(m.v || m), n = v.length / 12, b = new ArrayBuffer(n * TAM), F = new Float32Array(b), I8 = new Int8Array(b), U8 = new Uint8Array(b); for (let i = 0; i < n; i++) { const o = i * 12, f = i * 7, q = i * TAM; F[f] = v[o]; F[f + 1] = v[o + 1]; F[f + 2] = v[o + 2]; for (let k = 0; k < 3; k++) { I8[q + 12 + k] = Math.round(v[o + 3 + k] * 127); U8[q + 16 + k] = Math.max(0, Math.min(255, Math.round(v[o + 6 + k] * 255))); } const tp = Math.floor(v[o + 9]); U8[q + 19] = tp; if (tp > 5) rico = true; if (tp === 8 || tp === 9) I8[q + 15] = Math.round((v[o + 9] - tp - .5) * 254); F[f + 5] = v[o + 10]; F[f + 6] = v[o + 11]; }
  return { pacote: true, b, n, cheio, rico }; };

/** O mundo: cuida do canvas, dos programas e das passadas. Devolve null se o aparelho não tem WebGL2. */
export function criaCel(tela, aoVoltar) {
  if (typeof document === 'undefined' || !tela?.parentNode) return null;
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none';
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const compila = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error('cel: ' + gl.getShaderInfoLog(q)); gl.attachShader(p, q); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('cel: ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), nome = a.name.replace('[0]', ''); u[nome] = gl.getUniformLocation(p, a.name); } return { p, u }; };
  let P; try { P = { solido: compila(VS, FS(false, false)), corta: compila(VS, FS(false, true)), carro: compila(VS, FS(true, false)), sombra: compila(VS, FSSOMBRA), chapa: compila(VSCHAPA, FSCHAPA), ceu: compila(VSCEU, FSCEU), fim: compila(VSQ, FSFIM) }; } catch (e) { console.warn(e.message); return null; }
  tela.parentNode.insertBefore(cv, tela); tela.style.position = 'relative'; tela.style.background = 'transparent';
  const quadro = gl.createVertexArray(), qb = gl.createBuffer(); gl.bindVertexArray(quadro); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const chapa = gl.createVertexArray(), cb = gl.createBuffer(); gl.bindVertexArray(chapa); gl.bindBuffer(gl.ARRAY_BUFFER, cb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-.5, 0, .5, 0, -.5, 1, .5, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const inst = gl.createBuffer(), giros = gl.createBuffer(); let alvo = null, larg = 0, alt = 0, morto = false; cv.addEventListener('webglcontextlost', e => { e.preventDefault(); morto = true; cv.style.display = 'none'; }); cv.addEventListener('webglcontextrestored', () => aoVoltar?.());
  const textura = (w, h, i, f, t) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  const prepara = (w, h) => { if (alvo && w === larg && h === alt) return; if (alvo) { for (const t of [alvo.c, alvo.n, alvo.z]) gl.deleteTexture(t); gl.deleteFramebuffer(alvo.f); } larg = cv.width = w; alt = cv.height = h; const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); const c = textura(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), n = textura(w, h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE), z = textura(w, h, gl.DEPTH24_STENCIL8, gl.DEPTH_STENCIL, gl.UNSIGNED_INT_24_8); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, n, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.TEXTURE_2D, z, 0); alvo = { f, c, n, z }; };
  /** Manda uma malha para a placa: uma Malha, os números dela ou um pacote pronto de empacota(). Devolve { vao, n, cheio, rico }. */
  const sobe = m => { const { b, n, cheio, rico } = m.pacote ? m : empacota(m);
    const vao = gl.createVertexArray(), vb = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, TAM, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.BYTE, true, TAM, 12); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, TAM, 16); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, TAM, 20);
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let k = 0; k < 3; k++) { gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 48, k * 16); gl.vertexAttribDivisor(4 + k, 1); } gl.bindBuffer(gl.ARRAY_BUFFER, giros); gl.vertexAttribPointer(7, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(7, 1); gl.bindVertexArray(null); return { vao, vb, n, cheio, rico }; };
  const figuras = new WeakMap();
  /** Sprite da paleta vira textura uma vez só. */
  const figura = (img, pal) => { let t = figuras.get(img); if (t && t.versao === img.versao) return t; const d = new Uint8Array(img.w * img.h * 4); for (let i = 0; i < img.px.length; i++) { const c = img.px[i]; if (c === 255) continue; const q = pal.base[c]; d[i * 4] = q & 255; d[i * 4 + 1] = q >> 8 & 255; d[i * 4 + 2] = q >> 16 & 255; d[i * 4 + 3] = 255; } const x = textura(img.w, img.h, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, img.w, img.h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); figuras.set(img, t = { x, w: img.w, h: img.h, versao: img.versao }); return t; };
  const poe = ({ p, u }, o) => { gl.useProgram(p); for (const k in o) { const l = u[k], v = o[k]; if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (k === 'uLuz') gl.uniform4fv(l, v); else gl.uniform3fv(l, v); } };
  /**
   * Desenha um quadro. cam: { pos, yaw, foco, hz } em pixels da tela do jogo (w × h). fixas: malhas soltas [{ m, de, n }].
   * grupos: Map(malha → lista de 12 números por cópia; .rot, se houver, tem 4 por cópia: mortal, capotada, altura do eixo). chapas: sprites [{ img, x, y, z, w, h, giro, vira, proprio, uv }].
   */
  const quadroNovo = ({ w, h, escala, cam, tema, fixas, grupos, chapas, luzes, jogador, tempo, pal, fade = 0, perto = .12, longe = 34, claro = 0, sil = 1, corta = 0, plano = false }) => {
    if (morto) return false; const W = Math.round(w * escala), H = Math.round(h * escala); prepara(W, H); cv.style.display = 'block'; gl.bindFramebuffer(gl.FRAMEBUFFER, alvo.f); gl.viewport(0, 0, W, H); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    const base = { uCam: cam.pos, uYaw: cam.yaw, uLente: [cam.foco, cam.hz, perto, longe], uTela: [w, h], uSol: tema.sol, uNeb: tema.neb, uFrio: tema.frio, uQuente: tema.quente, uNoite: [tema.noite ? 1 : 0, claro, 0, 0], uAlc: tema.alcance, uLuz: luzes, uJog: jogador.pos, uDir: jogador.dir, uFaixa: tema.faixa, uAsf: tema.asfalto, uVias: tema.vias, uCorta: corta };
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearDepth(1); gl.clearStencil(0); gl.clear(gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.depthFunc(gl.LEQUAL);
    // cópias: uma ida à placa por tipo de objeto
    let tot = 0; for (const l of grupos.values()) tot += l.length; const dados = new Float32Array(tot); let o = 0; const cada = []; const gd = new Float32Array(tot / 3); for (const [m, l] of grupos) { dados.set(l, o); if (l.rot?.length === l.length / 3) gd.set(l.rot, o / 3); cada.push([m, o / 12, l.length / 12]); o += l.length; } cada.sort((a, b) => (b[0].rico ? 1 : 0) - (a[0].rico ? 1 : 0)); gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, dados, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, giros); gl.bufferData(gl.ARRAY_BUFFER, gd, gl.DYNAMIC_DRAW);
    const copias = (parte, rico) => { for (const [m, de, n] of cada) { if (rico !== undefined && !!m.rico !== rico) continue; const v0 = parte === 1 ? m.cheio : 0, vn = parte === 1 ? m.n - m.cheio : parte ? m.n : m.cheio; if (!vn || parte === 2 && m.semSombra) continue; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, inst); for (let k = 0; k < 3; k++) { gl.enableVertexAttribArray(4 + k); gl.vertexAttribPointer(4 + k, 4, gl.FLOAT, false, 48, de * 48 + k * 16); } gl.bindBuffer(gl.ARRAY_BUFFER, giros); gl.enableVertexAttribArray(7); gl.vertexAttribPointer(7, 4, gl.FLOAT, false, 16, de * 16); gl.drawArraysInstanced(gl.TRIANGLES, v0, vn, n); for (let k = 4; k < 8; k++) gl.disableVertexAttribArray(k); } };
    // do que está na frente para o fundo: carros, casas, chão e por último o céu. O que ficou coberto não é pintado
    poe(P.carro, { ...base, uSombra: 0 }); copias(0, true); poe(corta ? P.corta : P.solido, { ...base, uSombra: 0 }); copias(0, false);
    for (const f of fixas) { gl.bindVertexArray(f.m.vao); gl.vertexAttrib4f(4, 0, 0, 0, 0); gl.vertexAttrib4f(5, 1, 1, 1, 0); gl.vertexAttrib4f(6, 1, 1, 1, 0); gl.vertexAttrib4f(7, 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, f.de || 0, f.n ?? f.m.n); }
    poe(P.ceu, { ...base, uTempo: tempo, uCeu: tema.ceu.flat(), uMonte: tema.montes.flat(), uSolCor: tema.astroCor, uNuvem: tema.nuvem, uAstro: tema.astro, uTipo: [tema.nuvens, tema.cidade ? 1 : 0, 0, tema.noite || tema.janelas ? 1 : 0] }); gl.bindVertexArray(quadro); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
    if (!tema.noite && tema.sombra) { gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ZERO, gl.CONSTANT_COLOR, gl.ZERO, gl.ONE); gl.blendColor(...tema.sombra, 1); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false); poe(P.sombra, { ...base, uSombra: 1, uAereo: plano ? 1 : 0 }); copias(2); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthMask(true); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); }
    poe(P.chapa, base); gl.bindVertexArray(chapa); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(P.chapa.u.uFig, 0); for (const q of chapas) { const t = figura(q.img, pal); gl.bindTexture(gl.TEXTURE_2D, t.x); gl.uniform3f(P.chapa.u.uOnde, q.x, q.y, q.z); gl.uniform4f(P.chapa.u.uTam, q.w, q.h, q.giro || 0, q.vira ? 0 : 1); gl.uniform4f(P.chapa.u.uUv, q.flipX ? 1 : 0, 0, q.flipX ? 0 : 1, 1); gl.uniform2f(P.chapa.u.uFigT, t.w, t.h); gl.uniform1f(P.chapa.u.uProprio, q.proprio || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    // vidros por último: primeiro a profundidade do mais próximo, depois a cor por cima do que já está lá dentro
    if (cada.some(([m]) => m.n > m.cheio)) { poe(P.carro, { ...base, uSombra: 0 }); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1]); copias(1); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); copias(1); gl.disable(gl.BLEND); gl.depthMask(true); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); poe(P.fim, { uPx: [1 / W, 1 / H], uLente: base.uLente, uFade: fade, uGrossura: Math.max(1, escala * .5), uSil: sil, uTinta: tema.tinta }); [alvo.c, alvo.n, alvo.z].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.uniform1i(P.fim.u.uC, 0); gl.uniform1i(P.fim.u.uN, 1); gl.uniform1i(P.fim.u.uZ, 2); gl.bindVertexArray(quadro); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0); return true;
  };
  return { gl, canvas: cv, sobe, quadro: quadroNovo, solta(m) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.vb); }, esconde() { cv.style.display = 'none'; }, get vivo() { return !morto; } };
}
