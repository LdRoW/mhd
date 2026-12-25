// Trouble-code explorer for firmware/hts.html: a B16B-style engine in WebGL, drawn at reduced resolution,
// the lamp's blink pattern, the storage pipeline, the code table and a byte decoder.
(function(){
const root=document.getElementById("dtc");if(!root||!window.HTS_DTC)return;
const $=s=>root.querySelector(s);
const DTC=window.HTS_DTC, byN=new Map(DTC.map(d=>[d.n,d]));
const ST={live:"can be stored",off:"off in stock calibration",dead:"never set by this ROM"};
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- the model: triangles from scripts/engine.sculta (assets/data/engine-mesh.js) ---- */
const LABEL={block:"Engine block",pulley:"Timing cover, pulleys",head:"Cylinder head",gbox:"Gearbox",intake:"Intake manifold",
 exhaust:"Exhaust manifold",inj:"Injectors",map:"MAP sensor",tps:"Throttle position",iat:"Intake air temp",iacv:"Idle air valve",
 egr:"EGR (not fitted)",ect:"Coolant temp",dist:"Distributor (CKP / TDC / CYP)",vtec:"VTEC solenoid",vpsw:"VTEC pressure switch",
 knock:"Knock sensor",o2:"O2 sensor",vss:"Speed sensor",eld:"Fuse box / ELD",ecu:"ECU",lamp:"Check-engine lamp"};
const LENS="#4a3410";
const PARTS={},groups=[],verts=[];          // verts: x y z  nx ny nz  r g b
for(const [id,colour,tri] of window.ENGINE_MESH){
 const rgb=[1,3,5].map(i=>parseInt(colour.substr(i,2),16)/255);
 const pos=new Float32Array(tri.length),first=verts.length/9;
 for(let i=0;i<tri.length;i+=3){pos[i]=tri[i]/100;pos[i+1]=tri[i+2]/100;pos[i+2]=-tri[i+1]/100} // Z up -> Y up
 for(let i=0;i<pos.length;i+=9){
  const u=[0,1,2].map(k=>pos[i+3+k]-pos[i+k]),v=[0,1,2].map(k=>pos[i+6+k]-pos[i+k]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
  for(let k=0;k<9;k+=3)verts.push(pos[i+k],pos[i+k+1],pos[i+k+2],n[0]/l,n[1]/l,n[2]/l,...rgb);
 }
 groups.push({id,colour,pos,first,count:pos.length/3});
 const p=PARTS[id]||(PARTS[id]={label:LABEL[id]||id,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]});
 for(let i=0;i<pos.length;i++){p.lo[i%3]=Math.min(p.lo[i%3],pos[i]);p.hi[i%3]=Math.max(p.hi[i%3],pos[i])}
}
for(const p of Object.values(PARTS))p.c=p.lo.map((v,i)=>(v+p.hi[i])/2);

/* ---- view ---- */
const cv=$(".dtc-3d"),ov=$(".dtc-over"),g=ov.getContext("2d"),lab=$(".dtc-label");
const gl=cv.getContext("webgl",{antialias:false,alpha:true});
const PIX=1.5;                     // one canvas pixel = PIX screen pixels
const CENTRE=[0,6,-1];
let yaw=-.5,pitch=.6,scale=1,W=0,H=0,sel=byN.get(7),hover=null,drag=null,idle=0,t0=performance.now();
let U={};
function initGL(){
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s};
 const pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p,n,c;uniform mat3 rot;uniform vec3 centre;uniform vec2 zoom;
uniform float dim,mixv,glow;uniform vec3 tint;varying vec3 col;
void main(){
 vec3 q=rot*(p-centre),m=rot*n;
 float light=.55+.7*max(dot(m,vec3(-.37,.74,.56)),0.)+.12*abs(m.x);
 col=mix(mix(c*light*dim,tint,mixv),vec3(1.,.69,.08),glow);
 gl_Position=vec4(q.x*zoom.x,q.y*zoom.y,-q.z/200.,1.);
}`));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 col;uniform float alpha;
void main(){gl_FragColor=vec4(col*alpha,alpha);}`));
 gl.linkProgram(pr);gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
 ["p","n","c"].forEach((a,i)=>{const at=gl.getAttribLocation(pr,a);gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,3,gl.FLOAT,false,36,i*12)});
 for(const u of ["rot","centre","zoom","dim","mixv","glow","tint","alpha"])U[u]=gl.getUniformLocation(pr,u);
}
if(gl){
 initGL();
 cv.addEventListener("webglcontextlost",e=>e.preventDefault());
 cv.addEventListener("webglcontextrestored",()=>{initGL();go()});
}else $(".dtc-key").textContent="This browser has no WebGL, so the model cannot be drawn.";
function size(){
 const r=cv.getBoundingClientRect();
 W=cv.width=ov.width=Math.max(1,Math.round(r.width/PIX));H=cv.height=ov.height=Math.max(1,Math.round(r.height/PIX));
 scale=Math.min(W/55,H/37);
}
// columns: where the model's x, y and z axes go on screen (z of the result: larger = nearer)
function rotation(){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 return [cy, sy*sp, -sy*cp,  0, cp, sp,  sy, -cy*sp, cy*cp];
}
function projector(){
 const m=rotation();
 return (a,i=0)=>{
  const x=a[i]-CENTRE[0],y=a[i+1]-CENTRE[1],z=a[i+2]-CENTRE[2];
  return [W/2+(m[0]*x+m[3]*y+m[6]*z)*scale, H/2-(m[1]*x+m[4]*y+m[7]*z)*scale, m[2]*x+m[5]*y+m[8]*z];
 };
}
function lampLit(t){
 let u=t%blink.total;
 for(const [lit,d] of blink.seq){if(u<d)return lit;u-=d;}
 return false;
}
let blink={seq:[[false,1]],total:1};
function pattern(n){ // ticks of 0.1 s, as task c (0x314C) times them
 const seq=[[false,2.8]];
 for(let i=0;i<Math.floor(n/10);i++)seq.push([true,1.3],[false,.45]);
 for(let i=0;i<n%10;i++)seq.push([true,.3],[false,.42]);
 seq.push([false,.6]);
 return {seq,total:seq.reduce((a,s)=>a+s[1],0)};
}
function drawModel(lit,pulse){
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix3fv(U.rot,false,rotation());gl.uniform3fv(U.centre,CENTRE);
 gl.uniform2f(U.zoom,2*scale/W,2*scale/H);gl.uniform3f(U.tint,1,.91,.47);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.uniform1f(U.alpha,1);
 for(const o of groups){
  const on=o.id===sel.part;
  gl.uniform1f(U.dim,on||o.id==="lamp"||o.id==="ecu"?1:.85);
  gl.uniform1f(U.mixv,on?.25+.45*pulse:o.id===hover?.3:0);
  gl.uniform1f(U.glow,o.colour===LENS&&lit?1:0);
  gl.drawArrays(gl.TRIANGLES,o.first,o.count);
 }
 // the selected part again, see-through, so it shows from behind the engine too
 if(sel.part==="ecu")return;
 gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.uniform1f(U.alpha,.25+.25*pulse);gl.uniform1f(U.mixv,1);gl.uniform1f(U.glow,0);
 for(const o of groups)if(o.id===sel.part)gl.drawArrays(gl.TRIANGLES,o.first,o.count);
}
function draw(now){
 const t=(now-t0)/1000, lit=sel.st!=="dead"&&lampLit(t), pulse=.5+.5*Math.sin(t*5);
 if(gl)drawModel(lit,pulse);
 const project=projector();
 g.clearRect(0,0,W,H);
 // wires and the signal: part -> ECU -> lamp
 const A=PARTS[sel.part].c,B=PARTS.ecu.c,C=PARTS.lamp.c;
 const up=(a,b)=>[(a[0]+b[0])/2,Math.max(a[1],b[1])+7,(a[2]+b[2])/2];
 const bez=(a,c,b,u)=>[0,1,2].map(i=>(1-u)*(1-u)*a[i]+2*u*(1-u)*c[i]+u*u*b[i]);
 const wire=(a,b,colour,live)=>{
  const c=up(a,b);
  g.fillStyle="rgba(150,165,185,.55)";
  for(let i=0;i<=26;i++){const p=project(bez(a,c,b,i/26));g.fillRect(p[0]|0,p[1]|0,1,1)}
  if(live)for(let j=0;j<3;j++){const p=project(bez(a,c,b,(t*.45+j/3)%1));g.fillStyle=colour;g.fillRect((p[0]|0)-1,(p[1]|0)-1,3,3)}
 };
 if(sel.part!=="ecu")wire(A,B,"#4cc2ff",sel.st!=="dead");
 wire(B,C,"#ffb014",lit);
 const p=project(A);
 lab.textContent=PARTS[sel.part].label;
 lab.style.left=Math.min(Math.max(p[0]*PIX,100),W*PIX-100)+"px";lab.style.top=Math.max(p[1]*PIX-34,4)+"px";
 // blink strip playhead and pipeline step
 $(".dtc-lamp").classList.toggle("lit",lit);
 const head=$(".dtc-head");if(head)head.setAttribute("x",((t%blink.total)/blink.total*600).toFixed(1));
 const steps=root.querySelectorAll(".dtc-flow li");
 const s=sel.st==="dead"?0:Math.floor(t/1.3)%steps.length;
 steps.forEach((el,i)=>el.classList.toggle("on",i===s));
}
let visible=true,raf=0,last=0;
function loop(now){
 raf=0;
 if(!drag&&!still&&now>idle)yaw+=.13*Math.min(.1,(now-last)/1000); // by time, not by frame
 last=now;
 draw(now);
 if(visible)raf=requestAnimationFrame(loop);
}
const go=()=>{if(!raf)raf=requestAnimationFrame(loop)};
new IntersectionObserver(e=>{visible=e[0].isIntersecting;if(visible)go()}).observe(cv);
new ResizeObserver(()=>{size();go()}).observe(cv); // site.js re-lays out the column after this script

/* ---- pointer ---- */
function pick(e){ // the nearest triangle under the pointer
 const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
 const project=projector();let best=null,depth=-1e9;
 for(const o of groups)for(let i=0;i<o.pos.length;i+=9){
  const a=project(o.pos,i),b=project(o.pos,i+3),c=project(o.pos,i+6);
  const d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  if(Math.abs(d)<1e-6)continue;
  const u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d,v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;
  if(u<0||v<0||u+v>1)continue;
  const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);
  if(z>depth){depth=z;best=o.id}
 }
 return best;
}
const codesOf=id=>DTC.filter(d=>d.part===id);
cv.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,moved:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener("pointermove",e=>{
 if(drag){
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);
  yaw+=dx*.01;pitch=Math.min(1.3,Math.max(.05,pitch+dy*.006));drag.x=e.clientX;drag.y=e.clientY;
 }else{hover=pick(e);cv.style.cursor=hover&&codesOf(hover).length?"pointer":"grab"}
 go();
});
cv.addEventListener("pointerup",e=>{
 if(drag&&drag.moved<6){
  const list=codesOf(pick(e));
  if(list.length)select(list[(list.indexOf(sel)+1)%list.length].n); // click again: next code of the part
 }
 drag=null;idle=performance.now()+6000;
});
cv.addEventListener("pointercancel",()=>drag=null);

/* ---- panel ---- */
function select(n){
 sel=byN.get(n);t0=performance.now();blink=pattern(sel.n);
 root.querySelectorAll(".dtc-codes button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.n===n));
 const i=sel.s-1,bit="0x"+(0x11A+(i>>3)).toString(16).toUpperCase()+"."+(i&7);
 const delay=sel.delay===null?"—":sel.delay==="events"?"a count of bad events (25 to 45, table at 0x6BEA), forgiven slowly":typeof sel.delay==="number"?sel.delay+" s, then 0.5 s more":sel.delay;
 $(".dtc-info").innerHTML=`<h4><b>${sel.n}</b> ${sel.name}</h4><p><span class="tag dtc-${sel.st}">${ST[sel.st]}</span> <span class="tag">stored as bit ${bit}</span></p>
<dl class="spec"><dt>Set when</dt><dd>${sel.when}</dd><dt>Confirmed after</dt><dd>${delay}</dd><dt>Fail-safe</dt><dd>${sel.safe}</dd></dl>`;
 let x=0;
 const bars=blink.seq.map(([lit,d])=>{const w=d/blink.total*600,r=lit?`<rect x="${x.toFixed(1)}" y="4" width="${w.toFixed(1)}" height="20" rx="2" fill="#ffb014"/>`:"";x+=w;return r}).join("");
 $(".dtc-strip").innerHTML=sel.st==="dead"?"<p class='src'>This code is never stored, so it never blinks.</p>":
  `<svg viewBox="0 0 600 28" preserveAspectRatio="none" role="img" aria-label="${Math.floor(sel.n/10)} long and ${sel.n%10} short blinks"><rect width="600" height="28" fill="var(--code)"/>${bars}<rect class="dtc-head" y="0" width="2" height="28" fill="var(--acc2)"/></svg>
<p class="src">${Math.floor(sel.n/10)} long (1.3 s) and ${sel.n%10} short (0.3 s) blinks, repeating · ${blink.total.toFixed(1)} s</p>`;
 go();
}
$(".dtc-codes").innerHTML=DTC.map(d=>`<button type="button" class="chip dtc-${d.st}" data-n="${d.n}" title="${d.name}">${d.n}</button>`).join("");
$(".dtc-codes").addEventListener("click",e=>{const b=e.target.closest("button");if(b)select(+b.dataset.n)});

/* ---- table and decoder ---- */
$(".dtc-table").innerHTML="<table><tr><th>Code</th><th>Fault</th><th>In HTS 1.15</th><th>Set when</th></tr>"+DTC.map(d=>`<tr><td><a href="#dtc" data-n="${d.n}">${d.n}</a></td><td>${d.name}</td><td><span class="tag dtc-${d.st}">${ST[d.st]}</span></td><td>${d.when}</td></tr>`).join("")+"</table>";
$(".dtc-table").addEventListener("click",e=>{const a=e.target.closest("a[data-n]");if(a)select(+a.dataset.n)});
const inp=$(".dtc-bytes"),out=$(".dtc-decoded");
function decode(){
 const b=inp.value.trim().split(/[\s,]+/).filter(Boolean);
 const ok=b.length===4&&b.every(s=>/^(0x)?[0-9a-f]{1,2}$/i.test(s));
 inp.classList.toggle("bad",!ok);
 if(!ok){out.textContent="Enter four hex bytes.";return}
 const found=[];
 b.forEach((s,i)=>{const v=parseInt(s.replace(/^0x/i,""),16);
  for(let j=0;j<8;j++)if(v>>j&1){const n=i*8+j+1,d=DTC.find(d=>d.s===n);found.push(d?`${d.n}  ${d.name}`:`bit ${i}.${j}  not used`)}});
 out.textContent=found.join("\n")||"No codes stored.";
}
inp.addEventListener("input",decode);

const q=+new URLSearchParams(location.search).get("code");
size();select(byN.has(q)?q:7);decode();
})();
