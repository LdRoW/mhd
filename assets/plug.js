// Interactive OBD1 ECU plug map.
// Pin data transcribed as text from two public diagrams (credited on the page):
//  - Dodo Upgrades, "OBD1 Pinouts" (dodo-upgrades.nl)
//  - the Pinterest pin "OBD1 ECU Pinout Schematics" (original author not shown)
// Wire colours differ between cars (Civic / Integra / year): check your own harness.
(function(){
const G={inj:"Injectors",ign:"Ignition / crank sensors",sens:"Sensors & switches",out:"Outputs (relays, solenoids)",pwr:"Power, ground, 5 V",comm:"Diagnostics / lamp",at:"Automatic transmission"};
const E=n=>({n,e:1});
// tag: "vtec" = only on VTEC ECUs (P28/P30), "var" = differs from car to car, "at" = automatic, "laf" = LAF-sensor cars
const A=[
{n:1,s:"INJ1",d:"Injector 1 (cylinder 1 is on the belt side)",c:"Brn",g:"inj"},
{n:2,s:"INJ4",d:"Injector 4",c:"Yel",g:"inj"},
{n:3,s:"INJ2",d:"Injector 2",c:"Red",g:"inj"},
{n:4,s:"VTS",d:"VTEC solenoid",c:"Or/Wht",g:"out",t:"vtec"},
{n:5,s:"INJ3",d:"Injector 3",c:"LtBl",g:"inj"},
{n:6,s:"PO2H",d:"Primary O2 sensor heater control (Civic VX D15Z1: HTCNTL, 5-wire sensor)",c:"Or/Blk",g:"out",t:"vtec"},
{n:7,s:"FLR1",d:"Fuel pump relay (green/yellow Civic, green/blue Integra)",c:"Grn/Yel",g:"out"},
{n:8,s:"FLR2",d:"Fuel relay 2, joined with FLR1",c:"Grn/Yel",g:"out",t:"vtec"},
{n:9,s:"IACV",d:"Idle air control valve (2-wire type)",c:"Grn/Wht",g:"out"},
E(10),
{n:11,s:"ES",d:"EGR control solenoid (SOHC Civic, or the EGR on H22 / H23)",c:"Or/Blu",g:"out",t:"var"},
{n:12,s:"FANC",d:"Radiator fan relay (not always present)",c:"Yel/Grn",g:"out",t:"var"},
{n:13,s:"MIL",d:"Check-engine lamp: blinks the trouble code",c:"Grn/Or",g:"comm"},
E(14),
{n:15,s:"ACC",d:"A/C compressor clutch relay",c:"Blk/Red",g:"out"},
{n:16,s:"ALTC",d:"Alternator control relay (not always present)",c:"Wht/Grn",g:"out",t:"var"},
{n:17,s:"ATLSA / IAB",d:"A/T lock-up solenoid valve A. Integra GSR B18C: IAB (intake air bypass) solenoid, pink",c:"Grn/Blk",g:"at",t:"at"},
E(18),
{n:19,s:"ATLSB / ICS",d:"A/T lock-up solenoid valve B. H22A: intake control solenoid, white",c:"Yel",g:"at",t:"at"},
{n:20,s:"PCS",d:"Evaporative purge cut-off solenoid",c:"Red",g:"out"},
{n:21,s:"ICM1",d:"Ignition control module (igniter), firing pulse",c:"Red/Grn",g:"ign"},
{n:22,s:"ICM2",d:"Ignition control module 2. Joined with ICM1 when both are present; de-pin it when using an aftermarket ECU",c:"Red/Grn",g:"ign",t:"vtec"},
{n:23,s:"PG1",d:"Power ground 1 (to chassis at G101, thermostat housing)",c:"Blk",g:"pwr"},
{n:24,s:"PG2",d:"Power ground 2",c:"Blk",g:"pwr"},
{n:25,s:"IGP1",d:"Switched battery feed (key on), joined with IGP2",c:"Yel/Blk",g:"pwr"},
{n:26,s:"LG1",d:"Logic ground 1 (shield of CYP, TDC, CKP, O2 wires)",c:"Blk/Red",g:"pwr"}];
const B=[
{n:1,s:"IGP2",d:"Switched battery feed (key on), joined with IGP1",c:"Yel/Blk",g:"pwr"},
{n:2,s:"LG2",d:"Logic ground 2",c:"Brn/Blk",g:"pwr"},
{n:3,s:"ATD3",d:"A/T shift position (3). Empty on manuals",c:"Grn/Blu",g:"at",t:"at"},
{n:4,s:"ATD4",d:"A/T shift position (4). Empty on manuals",c:"Grn/Blk",g:"at",t:"at"},
{n:5,s:"ACS",d:"A/C switch signal",c:"Blu/Red",g:"sens"},
E(6),
{n:7,s:"CLSW / ATNP",d:"Clutch switch (some manual models, e.g. Civic VX) or A/T neutral position",c:"Pnk/Blk (Grn on A/T)",g:"sens",t:"var"},
{n:8,s:"PSW",d:"Power-steering pressure switch (Integra, Civic Si / EX)",c:"Brn/Red",g:"sens",t:"var"},
{n:9,s:"STS",d:"Starter switch signal (blue/white Civic, blue/red Integra)",c:"Blu/Wht",g:"sens"},
{n:10,s:"VSS",d:"Vehicle speed sensor",c:"Yel/Blu",g:"sens"},
{n:11,s:"CYPP",d:"Cylinder position sensor, + side (1 pulse per cam revolution)",c:"Orn",g:"ign"},
{n:12,s:"CYPM",d:"Cylinder position sensor, ground side",c:"Wht",g:"ign"},
{n:13,s:"TDCP",d:"Top dead centre sensor, + side (4 pulses per cam revolution)",c:"Or/Blu",g:"ign"},
{n:14,s:"TDCM",d:"Top dead centre sensor, ground side",c:"Wht/Blu",g:"ign"},
{n:15,s:"CKPP",d:"Crankshaft position sensor, + side (20+ pulses per cam revolution)",c:"Blu/Grn",g:"ign"},
{n:16,s:"CKPM",d:"Crankshaft position sensor, ground side",c:"Blu/Yel",g:"ign"}];
const D=[
{n:1,s:"VBU",d:"Back-up battery feed, always hot",c:"Wht/Blu",g:"pwr"},
{n:2,s:"BKSW",d:"Brake switch (not always present)",c:"Grn/Wht",g:"sens",t:"var"},
{n:3,s:"KS / LABEL",d:"Knock sensor (Integra, Si, Del Sol). Civic VX with LAF sensor: LABEL",c:"Red/Blu",g:"sens",t:"var"},
{n:4,s:"SCS",d:"Service check signal: jumper to SG2 to read the codes (brown Civic, brown/white Integra)",c:"Brn",g:"comm"},
E(5),
{n:6,s:"VTM",d:"VTEC oil pressure switch",c:"Or/Blu",g:"sens",t:"vtec"},
{n:7,s:"DLC",d:"Data link connector (TXD / RXD): the datalog serial line",c:"LtBlu",g:"comm"},
E(8),
{n:9,s:"ALTF",d:"Alternator FR (charge) signal",c:"Pnk",g:"sens",t:"var"},
{n:10,s:"EL (ELD)",d:"Electric load detector",c:"Grn/Red",g:"sens",t:"var"},
{n:11,s:"TPS",d:"Throttle position sensor signal",c:"LtGrn",g:"sens"},
{n:12,s:"EGRL",d:"EGR valve lift sensor (Civic VX)",c:"Wht/Blk",g:"sens",t:"var"},
{n:13,s:"ECT",d:"Engine coolant temperature sensor",c:"Red/Wht",g:"sens"},
{n:14,s:"PO2S",d:"Primary heated O2 sensor signal. Civic VX LAF sensor: IP+",c:"Wht",g:"sens"},
{n:15,s:"IAT",d:"Intake air temperature sensor",c:"Red/Yel",g:"sens"},
E(16),
{n:17,s:"MAP",d:"Manifold absolute pressure sensor signal",c:"Wht",g:"sens"},
{n:18,s:"SIL / SLU",d:"A/T interlock control unit. Civic CX / VX: up-shift light",c:"Wht/Red",g:"at",t:"at"},
{n:19,s:"VCC1",d:"5 V reference for the MAP sensor",c:"Yel/Grn",g:"pwr"},
{n:20,s:"VCC2",d:"5 V reference for TPS and other sensors",c:"Yel/Wht",g:"pwr"},
{n:21,s:"SG1",d:"Sensor ground for the MAP circuit",c:"Grn/Blu",g:"pwr"},
{n:22,s:"SG2",d:"Sensor ground for all other sensors",c:"Grn/Wht",g:"pwr"}];
// EDM MA / MB layout (D15Z8, B18C4): the pins are numbered in order along the rows
const A2=[[1,"INJ1","Injector 1","inj"],[2,"INJ2","Injector 2","inj"],[3,"INJ3","Injector 3","inj"],[4,"FLR1","Fuel pump relay","out"],[5,"IACV","Idle air control valve","out"],[6,"ESOL","EGR solenoid (D15Z8 only)","out"],[7,"MIL","Check-engine lamp","comm"],[8,"ACC","A/C clutch relay","out"],[10,"IAB SOL","IAB control solenoid (B18C4 only)","out"],[12,"PG1","Power ground 1","pwr"],[13,"IGP1","Switched battery feed","pwr"],[14,"INJ4","Injector 4","inj"],[15,"VTS","VTEC solenoid","out"],[16,"O2S HTC","O2 sensor heater control","out"],[23,"PCS","Purge cut-off solenoid","out"],[24,"ICM","Ignition control module","ign"],[25,"PG2","Power ground 2","pwr"],[26,"LG1","Logic ground 1","pwr"]];
const B2=[[1,"IGP2","Switched battery feed","pwr"],[3,"ACS","A/C switch","sens"],[5,"STS","Starter switch","sens"],[6,"CYPP","Cylinder position +","ign"],[7,"TDCP","TDC sensor +","ign"],[8,"CKPP","Crank position +","ign"],[9,"LG2","Logic ground 2","pwr"],[13,"VSS","Vehicle speed sensor","sens"],[14,"CYPM","Cylinder position ground","ign"],[15,"TDCM","TDC sensor ground","ign"],[16,"CKPM","Crank position ground","ign"]];
const D2=[[1,"VBU","Back-up battery feed","pwr"],[2,"IMO CODE","Immobiliser code","comm"],[3,"CKFP","Crank speed fluctuation sensor +","ign"],[4,"DLC","Data link connector","comm"],[5,"ALTF","Alternator FR signal","sens"],[6,"TPS","Throttle position sensor","sens"],[7,"ECT","Coolant temperature sensor","sens"],[8,"IAT","Intake air temperature sensor","sens"],[9,"MAP","MAP sensor","sens"],[10,"VCC1","5 V reference, MAP","pwr"],[11,"SG1","Sensor ground, MAP","pwr"],[12,"BK-SW","Brake switch","sens"],[13,"SCS","Service check signal","comm"],[14,"CKFM","Crank speed fluctuation sensor ground","ign"],[17,"EGRL","EGR lift sensor (D15Z8 only)","sens"],[18,"O2S","O2 sensor signal","sens"],[20,"ECONO","Econo lamp (D15Z8 only)","comm"],[21,"VCC2","5 V reference, other sensors","pwr"],[22,"SG2","Sensor ground, other","pwr"]];
const mk=(arr,tot)=>{const m={};arr.forEach(r=>{m[r[0]]={n:r[0],s:r[1],d:r[2],g:r[3],c:""}});const o=[];for(let i=1;i<=tot;i++)o.push(m[i]||E(i));return o};

// OBD0 (1988-91), connectors A 18 / B 20 / C 16. Sources (credited on the page): Dodo Upgrades "OBD0 Pinouts"
// (PM5/P04 and PM7/PW0), Carrot Top Tuning "OBD0 ECU pinout OEM", and the ClubCivic PM6 diagram.
// row: [pin, signal, description, wire colour, group, tag]
const ob=(rows,tot)=>{const m={};rows.forEach(r=>{m[r[0]]={n:r[0],s:r[1],d:r[2],c:r[3],g:r[4],t:r[5]||""}});const o=[];for(let i=1;i<=tot;i++)o.push(m[i]||E(i));return o};
const OA_MP=ob([
[1,"INJ1","Injector 1 (cylinder 1 is on the belt side)","Brn","inj"],[2,"PG1","Power ground 1 (main relay / chassis)","Blk","pwr"],[3,"INJ2","Injector 2","Red","inj"],[4,"PG2","Power ground 2","Blk","pwr"],
[5,"INJ3","Injector 3","LtBl","inj"],[6,"PCS","Purge cut-off solenoid valve. Green on the PM6 diagram; Dodo Upgrades shows red with a question mark on PM7 / PW0","Grn","out","var"],
[7,"INJ4","Injector 4","Yel","inj"],[8,"VTS","VTEC spool control solenoid (B16A1 only)","Grn/Wht","out","b16"],
[10,"PRC","Pressure regulator cut-off solenoid. Carrot Top Tuning lists it; Dodo Upgrades only knows that a solenoid is wired here on B16A1 and that leaving it unconnected in an OBD1 conversion caused no trouble","Grn","out","b16"],
[11,"IACV","Idle air control valve (EACV). Blue/yellow on the PM6 diagram and Carrot Top Tuning, grey/white on the Dodo Upgrades PM7 / PW0 diagram","Blu/Yel","out","var"],
[12,"FLR1","Main relay (fuel pump relay) control","Grn/Blk","out"],[13,"IGP1","Switched battery feed; also feeds the injector resistor box","Yel/Blk","pwr"],
[14,"FLR2","Main relay control 2, joined with FLR1","Grn/Blk","out"],[15,"IGP2","Switched battery feed 2, joined with IGP1","Yel/Blk","pwr"],
[16,"LG2","Logic ground 2","Brn/Blk","pwr"],[17,"EACV","Idle air control valve second wire (Carrot Top Tuning, dash fuse 14). Not shown on the other diagrams","Blk/Yel","out","var"],
[18,"LG1","Logic ground 1","Blk/Red","pwr"]],18);
const OB_MP=ob([
[1,"VBU","Back-up battery feed (hazard fuse, always live)","Wht/Grn","pwr"],[2,"DSCV","Dashpot control solenoid valve (D16A9 / D16Z5) or TCS tandem control solenoid / fast idle valve","Blu","out","var"],
[3,"ACC","A/C clutch relay","Yel","out"],[4,"FANC","Radiator fan control (Integra, Carrot Top Tuning / PM6 diagram)","Yel/Grn","out","var"],
[5,"VTM","VTEC oil-pressure switch (B16A1). Carrot Top Tuning lists B5 as alternator control instead","Blu/Blk","sens","b16"],
[6,"MIL","Check-engine lamp: blinks the trouble code","Grn/Orn","comm"],[7,"ATSP","A/T shift position signal (automatic)","Blu/Wht","at","at"],
[8,"ACS","A/C switch","Blu/Red","sens"],[10,"CKP P","Crank position sensor + (distributor)","Orn","ign"],[11,"DEFOG","Rear defogger switch (B16 JDM, Carrot Top Tuning)","Blk/Grn","sens","b16"],
[12,"CKP M","Crank position sensor − (distributor)","Wht","ign"],[13,"STS","Starter switch signal","Blu/Wht","sens"],[14,"ALTF","Alternator charge (FR) signal","Blu","sens"],
[15,"ICM1","Ignition control module (igniter), firing pulse","Wht","ign"],[16,"VSS","Vehicle speed sensor","Yel/Red","sens"],[17,"ICM2","Ignition control module 2","Wht","ign"],
[19,"ELD","Electric load detector (Carrot Top Tuning also lists knock sensor / power-steering switch on this pin for other cars)","Grn/Red","sens","var"],
[20,"IMA","Ignition timing / idle mixture adjusting connector. D16A9: IMA; D16Z5 / B16A1: ITAC (service connector)","Brn","comm","var"]],20);
const OC_MP=ob([
[1,"CYP P","Cylinder position sensor + (distributor)","Blu/Grn","ign"],[2,"CYP M","Cylinder position sensor −","Blu/Yel","ign"],[3,"TDC P","Top dead centre sensor +","Orn/Blu","ign"],[4,"TDC M","Top dead centre sensor −","Wht/Blu","ign"],
[5,"IAT","Intake air temperature sensor (TA)","Red/Yel","sens"],[6,"ECT","Coolant temperature sensor (TW)","Red/Wht","sens"],[7,"TPS","Throttle position sensor","Red/Blu","sens"],
[8,"SO2S","Secondary O2 sensor (B16A1)","Red/Blu","sens","b16"],[9,"PA","Atmospheric pressure sensor. Doubtful on D16Z5 according to Dodo Upgrades","Red/Wht","sens","var"],
[10,"BKSW","Brake switch","Grn/Wht","sens"],[11,"MAP","Manifold absolute pressure sensor","Wht","sens"],[12,"SG2","Sensor ground for the other sensors","Grn/Wht","pwr"],
[13,"VCC2","5 V feed for the other sensors (TPS, PA)","Yel/Wht","pwr"],[14,"SG1","Sensor ground for the MAP sensor","Grn/Wht","pwr"],[15,"VCC1","5 V feed for the MAP sensor","Yel/Red","pwr"],
[16,"PO2S","Primary O2 sensor. On D16A9 without a catalytic converter: ITAC (brown)","Wht","sens","var"]],16);
const OA_DP=ob([
[1,"INJ AUX","Auxiliary injector (one wire feeds two injectors a little way from the ECU)","Brn","inj"],[2,"PG1","Power ground 1","Blk","pwr"],[3,"INJ AUX","Auxiliary injector","Brn","inj"],[4,"PG2","Power ground 2","Blk","pwr"],
[5,"INJ MAIN","Main injector","Red","inj"],[6,"PCS","Purge control solenoid (5th gen Civic: red; 4th gen: green)","Red","out","var"],[7,"INJ MAIN","Main injector","Red","inj"],
[11,"IACV","Idle air control valve (5th gen: grey/white; 4th gen: blue/yellow)","Grn/Wht","out","var"],[12,"FLR1","Fuel relay 1 (5th gen: green/white; 4th gen: green/black)","Grn/Wht","out","var"],
[13,"IGP1","Switched battery feed","Yel/Blk","pwr"],[14,"FLR2","Fuel relay 2","Grn/Wht","out","var"],[15,"IGP2","Switched battery feed 2","Yel/Blk","pwr"],[16,"LG2","Logic ground 2","Brn/Blk","pwr"],[18,"LG1","Logic ground 1","Blk/Red","pwr"]],18);
const OB_DP=ob([
[1,"VBU","Back-up battery feed","Wht/Blu","pwr","var"],[2,"TCS","Tandem valve control solenoid","Orn","out"],[3,"ACC","A/C clutch relay","Blk/Red","out","var"],[6,"MIL","Check-engine lamp","Grn/Orn","comm"],[8,"ACS","A/C switch","Blu/Red","sens"],
[13,"STS","Starter switch signal","Blu/Wht","sens"],[14,"ALTF","Alternator charge signal","Pnk","sens","var"],[15,"ICM1","Ignition control module, firing pulse","Red/Grn","ign","var"],
[16,"VSS","Vehicle speed sensor","Yel/Blu","sens","var"],[17,"ICM2","Ignition control module 2","Red/Grn","ign","var"],[20,"SCS","Service check connector (ITAC): shows trouble codes and sets timing. Brown","Brn","comm"]],20);
const OC_DP=ob([
[1,"CKP P","Crank position sensor +","Blu/Grn","ign","var"],[2,"CKP M","Crank position sensor −","Blu/Yel","ign","var"],[3,"TDC P","Top dead centre sensor +","Orn/Blu","ign"],[4,"TDC M","Top dead centre sensor −","Wht/Blu","ign"],
[5,"IAT","Intake air temperature sensor","Red/Yel","sens"],[6,"ECT","Coolant temperature sensor","Red/Wht","sens"],[7,"TPS","Throttle position sensor","Red/Blu","sens"],[9,"PA","Atmospheric pressure sensor (4th gen Civic only)","Wht","sens","var"],
[11,"MAP","Manifold absolute pressure sensor","Wht","sens"],[12,"SG2","Sensor ground for the other sensors","Grn/Wht","pwr"],[13,"VCC2","5 V feed for the other sensors","Yel/Wht","pwr"],[14,"SG1","Sensor ground for the MAP sensor","Grn/Blu","pwr","var"],
[15,"VCC1","5 V feed for the MAP sensor","Yel/Grn","pwr","var"],[16,"PO2S","Primary O2 sensor","Wht","sens"]],16);
const V={
 common:{label:"Civic / Integra OBD1 (P06, P28, P30 and relatives)",conns:[["A",26,"oddeven",A],["B",16,"oddeven",B],["D",22,"oddeven",D]]},
 obd0mp:{label:"OBD0 MPFI: PM6, PM7, PW0 (D16A9, D16Z5, B16A1)",conns:[["A",18,"oddeven",OA_MP],["B",20,"oddeven",OB_MP],["C",16,"oddeven",OC_MP]]},
 obd0dp:{label:"OBD0 dual point: PM5, P04 (D15B2)",conns:[["A",18,"oddeven",OA_DP],["B",20,"oddeven",OB_DP],["C",16,"oddeven",OC_DP]]},
 edm:{label:"EDM MA / MB (D15Z8, B18C4)",conns:[["A",26,"seq",mk(A2,26)],["B",16,"seq",mk(B2,16)],["D",22,"seq",mk(D2,22)]]}
};
const TAG={b16:"B16A1 (VTEC) engines only",vtec:"Found on P28 / P30 (VTEC) ECUs only",var:"Differs from car to car",at:"Automatic transmission only"};
const COL={Brn:"#7a4a1f",Yel:"#f2d200",Red:"#d62d2d",LtBl:"#7ec8ff",Blu:"#2455d8",Or:"#f08a1c",Orn:"#f08a1c",Wht:"#f4f4f4",Blk:"#111",Grn:"#2f9e44",LtGrn:"#9be08b",Pnk:"#f08ab4",Gry:"#999"};
function wire(c){if(!c)return null;const parts=c.split(/[ (]/)[0].split("/");const col=x=>COL[x]||"#888";
 if(parts.length===1)return col(parts[0]);return `linear-gradient(${col(parts[0])} 55%,${col(parts[1])} 55%)`}
function swatch(c){const w=wire(c);return w?`<span class="sw" style="background:${w}"></span>`:""}
function render(el){
 el.classList.add("plug");const variant=el.dataset.variant||"common";
 el.innerHTML='<div class="bar"></div><div class="legend"></div><div class="scroller"></div><div class="info">Click a pin.</div>';
 const bar=el.querySelector(".bar"),leg=el.querySelector(".legend"),box=el.querySelector(".scroller"),info=el.querySelector(".info");
 let cur=variant,filt=null,q="";
 const allowed=(el.dataset.variants||"").split(",").filter(Boolean);const vsel=document.createElement("select");vsel.innerHTML=Object.keys(V).filter(k=>!allowed.length||allowed.includes(k)).map(k=>`<option value="${k}">${V[k].label}</option>`).join("");vsel.value=cur;
 const search=document.createElement("input");search.placeholder="Search pin or signal (ECT, TPS, VTEC…)";
 bar.append(vsel,search);
 const chips=Object.keys(G).map(k=>{const b=document.createElement("button");b.className="chip";b.textContent=G[k];b.onclick=()=>{filt=filt===k?null:k;draw()};b.dataset.k=k;return b});
 bar.append(...chips);
 leg.innerHTML=Object.keys(G).map(k=>`<span><i class="lg" data-g="${k}"></i>${G[k]}</span>`).join("")+'<span><i style="background:#2a323d"></i>empty</span><span><i style="border-style:dashed;background:#e8ebef"></i>varies / optional</span>';
 function show(p,conn){
  if(p.e){info.innerHTML=`<b>${conn}${p.n}</b> · no wire on this ECU family (empty slot)`;return}
  info.innerHTML=`<b>${conn}${p.n} · ${p.s}</b> <span class="tag">${G[p.g]}</span>${p.t?` <span class="tag">${TAG[p.t]}</span>`:""}<br>${p.d}${p.c?`<br>${swatch(p.c)}wire colour: ${p.c}`:""}`;}
 function draw(){
  const v=V[cur];box.innerHTML="";
  chips.forEach(c=>c.classList.toggle("on",c.dataset.k===filt));
  v.conns.forEach(([name,count,mode,pins])=>{
   const div=document.createElement("div");div.className="conn";
   const rows=2,cols=count/2;
   div.innerHTML=`<h4>Connector ${name} (${count} pins)</h4>`;
   const shell=document.createElement("div");shell.className="shell";
   const grid=document.createElement("div");grid.className="pins";grid.style.gridTemplateColumns=`repeat(${cols},58px)`;
   const order=[];
   if(mode==="oddeven"){for(let c=0;c<cols;c++)order.push(2*c+1);for(let c=0;c<cols;c++)order.push(2*c+2)}
   else{for(let i=1;i<=count;i++)order.push(i)}
   // row-major: first row then second row
   const byN={};pins.forEach(p=>byN[p.n]=p);
   order.forEach(n=>{
    const p=byN[n]||E(n);const b=document.createElement("div");
    b.className="pin"+(p.e?" empty":"")+(p.t==="var"||p.t==="at"||p.t==="b16"?" var":"");
    if(!p.e)b.dataset.g=p.g;
    const hay=(p.s+" "+p.d+" "+name+p.n).toLowerCase();
    const hit=(!filt||p.g===filt)&&(!q||new RegExp("(^|[^a-z0-9])"+q.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(hay));
    if(!p.e&&!hit)b.classList.add("dim");
    if(p.e&&(filt||q))b.classList.add("dim");
    b.innerHTML=`<span class="n">${name}${p.n}</span>${p.e?"":`<span>${p.s}</span>`}${p.c?`<span class="w" style="background:${wire(p.c)||"transparent"}"></span>`:""}`;
    b.title=p.e?"empty":`${p.s}: ${p.d}`;
    b.onclick=()=>{box.querySelectorAll(".pin.sel").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");show(p,name)};
    grid.append(b)});
   shell.append(grid);div.append(shell);box.append(div)});
 }
 vsel.onchange=()=>{cur=vsel.value;info.textContent="Click a pin.";draw()};
 search.oninput=()=>{q=search.value.trim().toLowerCase();draw()};
 draw();
}
document.querySelectorAll(".plugmap").forEach(render);
})();
