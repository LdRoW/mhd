// Tests for assets/formulas-lib.js. Browser: loaded by formulas.html (runs on page load).
// Node:    node tests/formulas.test.js        Python: python3 tests/run.py   (V8 through py-mini-racer)
(function(root){
 const HF=root.HF||require("../assets/formulas-lib.js");
 const res=[];
 const eq=(name,got,want,tol)=>{const ok=tol!=null?Math.abs(got-want)<=tol:got===want;res.push({name,ok,got,want})};
 // rpm codecs: values listed with the stock calibration
 [[0x00,500],[0x3F,1000],[0x40,1000],[0x80,2000],[0xC0,4000],[0xD8,5500],[0xDB,5700],[0xFF,7950]].forEach(([b,r])=>eq("rpm byte 0x"+b.toString(16),HF.rpmByteToRpm(b),r));
 eq("rpm -> byte -> rpm 5700",HF.rpmByteToRpm(HF.rpmToRpmByte(5700)),5700);
 eq("period 0x089D is ~850 rpm",Math.round(HF.rpmFromPeriod(0x89D)),850);
 eq("period of 850 rpm",HF.periodFromRpm(850),2206);
 eq("rpm clamp low",HF.periodFromRpm(100),HF.periodFromRpm(300));
 // sensors
 eq("MAP byte 0x98 = 1039 mbar",Math.round(HF.mapMbar(0x98)),1039);
 eq("MAP byte 0 = -7 kPa",HF.mapKpa(0),-7);
 eq("MAP kPa <-> byte",HF.kpaToMapByte(HF.mapKpa(100)),100);
 eq("TPS 0x52 is 28 %",Math.round(HF.tpsPct(0x52)),28);
 eq("TPS 0x37 is 15 %",Math.round(HF.tpsPct(0x37)),15);
 eq("TPS 0 % -> 25",HF.tpsByte(0),25);
 eq("battery 0xFF = 24.6 V",+HF.battVolts(0xFF).toFixed(1),24.6);
 eq("battery 0x93 = 14.2 V",+HF.battVolts(0x93).toFixed(1),14.2);
 eq("battery 14.2 V -> 0x93",HF.battByte(14.2),0x93);
 eq("sensor volts 255 = 5 V",HF.sensorVolts(255),5);
 eq("ignition 30 deg -> byte 144",HF.ignByte(30),144);
 eq("ignition byte 144 -> 30 deg",HF.ignDeg(144),30);
 eq("ignition byte 0 = -6 deg",HF.ignDeg(0),-6);
 eq("injector phase 0x06 = 480 deg",HF.injPhaseDeg(6),480);
 eq("injector phase 0x0B = 405 deg",HF.injPhaseDeg(0x0B),405);
 // Q15
 eq("Q15 1.00 = 0x8000",HF.q15(1),0x8000);
 eq("Q15 0.95 = 0x7999 (truncated)",HF.q15(0.95),0x7999);
 eq("Q15 percent -5 = 0.95",HF.q15FromPercent(-5),0x7999);
 eq("from Q15 0x8000",HF.fromQ15(0x8000),1);
 // dead time (stock InjectorIndex)
 eq("dead 0xFF = 317 us",Math.round(HF.deadUs(0xFF)),317);
 eq("dead 0x93 = 467 us",Math.round(HF.deadUs(0x93)),467);
 eq("dead 0x54 = 2048 us",Math.round(HF.deadUs(0x54)),2048);
 eq("dead is monotonic (lower battery = longer)",HF.deadUs(100)>HF.deadUs(150),true);
 eq("dead below table end holds",HF.deadCounts(0),640);
 // pulse
 eq("pulse: mult 1, overall 1, no corr = base + dead",Math.round(HF.pulseUs({baseUs:3000,overall:1,corrUs:0,injMult:1,volts:14.2})),Math.round(3000+HF.deadUs(HF.battByte(14.2))));
 eq("pulse: injector mult scales the fuel part only",Math.round(HF.pulseUs({baseUs:4000,overall:1,corrUs:0,injMult:0.5,volts:14.2})-HF.deadUs(HF.battByte(14.2))),2000);
 eq("duty at 6000 rpm, 5 ms",+HF.dutyPct(5000,6000).toFixed(1),25);
 // injector swap
 eq("injector multiplier 240/440",HF.injMult(240,440),0.545);
 eq("injector multiplier Q15",HF.q15(HF.injMult(240,440)),17858);
 eq("cranking / tip-in trim for 240->440",HF.crankTipTrimPct(240,440),-45);
 eq("pressure 45 -> 60 psi flow",+HF.pressureFlow(60,45).toFixed(3),1.155);
 // interpolation
 const xs=[0,10],ys=[0,10],Z=[[0,10],[20,30]];
 eq("bilinear corner",HF.bilinear(xs,ys,Z,0,0).value,0);
 eq("bilinear centre",HF.bilinear(xs,ys,Z,5,5).value,15);
 eq("bilinear clamps above",HF.bilinear(xs,ys,Z,99,99).value,30);
 eq("bilinear weights sum to 1",+HF.bilinear(xs,ys,Z,3,7).w.reduce((a,b)=>a+b,0).toFixed(6),1);
 const fails=res.filter(r=>!r.ok);
 const out={total:res.length,failed:fails.length,fails,results:res};
 if(typeof module!=="undefined"&&module.exports){fails.forEach(f=>console.log("FAIL",f.name,"got",f.got,"want",f.want));console.log(res.length-fails.length+"/"+res.length+" passed");process.exitCode=fails.length?1:0}
 root.HF_TESTS=out;
})(typeof window!=="undefined"?window:this);
