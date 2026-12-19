// Pure formula functions used by formulas.html (no DOM). Works in a browser (window.HF) and in node (module.exports).
(function(root){
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const HF={};
// ---- rpm
HF.rpmFromPeriod=w=>w>0?1875000/w:0;
HF.periodFromRpm=r=>Math.round(1875000/clamp(r,300,12000));
HF.rpmByteToRpm=b=>{b&=255;const e=b>>6,m=b&63;return Math.round(Math.pow(2,e)*(500+7.8125*m)/25)*25};
HF.rpmToRpmByte=r=>{let best=0,bd=1e9;for(let b=0;b<256;b++){const d=Math.abs(HF.rpmByteToRpm(b)-r);if(d<bd){bd=d;best=b}}return best};
// ---- sensors
HF.sensorVolts=b=>b*5/255;
HF.mapKpa=b=>b*0.72941-7;
HF.mapMbar=b=>b*7.294-70;
HF.kpaToMapByte=k=>clamp(Math.round((k+7)/0.72941),0,255);
HF.tpsPct=b=>(b-25)/2.04;
HF.tpsByte=p=>clamp(Math.round(2.04*p+25),0,255);
HF.battVolts=b=>26*b/270;
HF.battByte=v=>clamp(Math.round(270*v/26),0,255);
HF.ignDeg=b=>b/4-6;                    // HTS ignition byte, quarter degrees
HF.ignByte=d=>clamp(Math.round((d+6)*4),0,255);
HF.injPhaseDeg=b=>570-b*15;
HF.injPhaseByte=d=>Math.round((570-d)/15);
HF.delayMs=b=>b*10;
// ---- Q15 (BMTune writes (long)(32768*x): a truncation)
HF.q15=x=>clamp(Math.trunc(32768*x),0,65535);
HF.fromQ15=w=>w/32768;
HF.q15FromPercent=p=>Math.trunc((p+100)/100*32768);
// ---- injector dead time: the stock InjectorIndex (battery byte, offset in 3.2 us counts)
HF.DEAD=[[0x00,640],[0x54,640],[0x67,340],[0x7D,193],[0x93,146],[0xA6,103],[0xFF,99]];
HF.interp1=(pts,x)=>{if(x<=pts[0][0])return pts[0][1];const n=pts.length;if(x>=pts[n-1][0])return pts[n-1][1];let i=1;while(x>=pts[i][0])i++;const[a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(x-a)/(c-a)};
HF.deadCounts=byte=>HF.interp1(HF.DEAD,byte);
HF.deadUs=(byte,tick)=>HF.deadCounts(byte)*(tick||3.2);
// ---- HTS pulse: pulse = INJ_MULT * (base * OverallFT + corrections) + offset(V)
HF.pulseUs=o=>{const base=o.baseUs*o.overall+o.corrUs;return o.injMult*base+HF.deadUs(HF.battByte(o.volts),o.tick)+(o.extraUs||0)};
HF.dutyPct=(pulseUs,rpm)=>rpm>0?pulseUs/1000/(120000/rpm)*100:0;   // one pulse per injector every two crank turns
// ---- injector swap
HF.injMult=(oldCc,newCc)=>Math.round(oldCc/newCc*1000)/1000;
HF.crankTipTrimPct=(oldCc,newCc)=>-Math.trunc((1-oldCc/newCc)*100);
HF.pressureFlow=(pNew,pOld)=>Math.sqrt(pNew/pOld);
// ---- bilinear interpolation (float, like the maths; the ECU uses integer fractions of 1/256)
HF.findCell=(xs,x)=>{const n=xs.length;if(x<=xs[0])return[0,0];if(x>=xs[n-1])return[n-2,1];let i=1;while(x>=xs[i])i++;return[i-1,(x-xs[i-1])/(xs[i]-xs[i-1])]};
HF.bilinear=(xs,ys,Z,x,y)=>{const[i,fx]=HF.findCell(xs,x),[j,fy]=HF.findCell(ys,y);
 const a=Z[i][j]+(Z[i][j+1]-Z[i][j])*fy,b=Z[i+1][j]+(Z[i+1][j+1]-Z[i+1][j])*fy;
 return{value:a+(b-a)*fx,i,j,fx,fy,w:[(1-fx)*(1-fy),(1-fx)*fy,fx*(1-fy),fx*fy]}};
if(typeof module!=="undefined"&&module.exports)module.exports=HF;else root.HF=HF;
})(typeof window!=="undefined"?window:this);
