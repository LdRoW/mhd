// HTS 1.15 trouble codes, hand-written from firmware/hts115/c (background.c, engine.c,
// crank.c, cfgvariant.c) and the ROM tables at 0x6BEA (confirm delay) and 0x6C1B (numbering).
// n = the number the lamp blinks; s = the number stored in RAM (bit s-1 of 0x11A..0x11D).
// st: live = can be stored; off = switched off by the stock calibration; dead = no path sets it.
window.HTS_DTC = (function(){
 const c = (n,name,part,st,when,delay,safe,s) => ({n,s:s||n,name,part,st,when,delay,safe});
 const OL = "Closed-loop O2 stops; the fuel trim is held fixed.";
 const MAP = "MAP is taken from a TPS table, ignition map value forced to 16.5°, idle air raised.";
 return [
  c(1,"Primary O2 sensor","o2","live","With closed loop running: the voltage stays flat (changes by less than 2 counts) on the overrun, or stays near 0 during acceleration enrichment.",4.5,OL),
  c(3,"MAP sensor (voltage)","map","dead","Never: the branch that sets the bit sits behind a compare that cannot borrow.",null,MAP+" Only reachable if the stored bit is written some other way."),
  c(4,"Crank angle sensor (CKP)","dist","live","Reference pulses arrive without crank teeth, or the tooth count between them is wrong.","events","Fallback interrupt mode: the crank teeth are no longer used and spark is parked on the reference."),
  c(5,"MAP sensor (range)","map","dead","Never: every path reaches the test with the result clear.",null,MAP),
  c(6,"Coolant temperature (ECT)","ect","live","A/D reading outside 4..252 (open or shorted).",1.5,"A warm coolant value is assumed (a simulated warm-up while cranking), ignition trims are dropped. "+OL),
  c(7,"Throttle position (TPS)","tps","live","A/D high byte above 252 or below 5.",1.5,"Throttle freezes at a fixed value, so no tip-in enrichment or tip-in retard. "+OL),
  c(8,"TDC sensor","dist","live","Too many crank teeth without a TDC pulse. Also: starter signal on while the engine does not turn.","events","None found beyond the stored code."),
  c(9,"Cylinder sensor (CYP)","dist","live","The tooth counter passes 23 with no CYP pulse.","events","The CYP re-sync checks are skipped."),
  c(10,"Intake air temperature (IAT)","iat","live","A/D reading outside 4..252.",1.5,"IAT is replaced by a fixed mid value."),
  c(11,"Not used","ecu","dead","The pending bit is cleared on every pass.",null,"None."),
  c(12,"EGR system","egr","dead","No code writes the bit (HTS has no EGR check).",null,"None."),
  c(13,"Barometric sensor","ecu","live","Only when the baro option is on: reading outside 81..230.",1.5,"Baro is assumed to be 249 (about sea level)."),
  c(14,"Idle air control valve (IACV)","iacv","live","The idle target word leaves the coolant-dependent window. Switch: Dcode14 (0x6116, stock 0 = check on).",4.5,"No substitute value; it only arms the vacuum-leak fuel cut condition."),
  c(15,"Ignition output","dist","dead","The latch is only ever cleared.",null,"None."),
  c(16,"Fuel injector","inj","live","The injector feedback edge (TRNSIT.2) is missing after a scheduled pulse.","events","Injector checking stops. "+OL),
  c(17,"Vehicle speed sensor (VSS)","vss","live","Speed reads 0 while the load is high and rpm below the limit, engine past cranking.",4.5,"Speed is reported as 7 km/h; no tip-in retard."),
  c(19,"A/T lock-up solenoid","gbox","dead","No code writes the bit.",null,"None."),
  c(20,"Electrical load detector (ELD)","eld","dead","Never: the block that reads the ELD is jumped over.",null,"None."),
  c(21,"VTEC solenoid","vtec","off","Solenoid command and feedback line disagree. Switch: VTSF (0x6124, stock 0xFF = check off).",0.6,"No further VTEC solenoid / pressure checks."),
  c(22,"VTEC oil pressure switch","vpsw","off","Pressure switch disagrees with the solenoid state. Switch: VTPS (0x6123, stock 0xFF = check off).",4.5,"A lower hard rev cap (rpm byte 0xE8)."),
  c(23,"Knock sensor","knock","live","The knock board reports a fault bit while running (only with the knock option).",1.5,"The knock word is no longer trusted."),
  c(24,"External input (not a Honda list code)","ecu","live","An 82C55 input that should keep toggling stops changing (option AutoA). What it is wired to is not identified.",1.5,"That input is ignored."),
  c(30,"A/T FI signal A","gbox","dead","The bit is cleared on every pass.",null,"None."),
  c(31,"A/T FI signal B","gbox","dead","The bit is cleared on every pass.",null,"None."),
  c(35,"A/T signal","gbox","live","Automatic only: input P4.6 is high while the battery A/D reads full scale.",25.5,"None found.",25),
  c(36,"Traction control signal","gbox","dead","Never: the value it compares was just cleared.",null,"None.",26),
  c(41,"O2 sensor heater","o2","live","The heater feedback input disagrees with the heater output (option O2Heater).",2.0,"Heater is switched off. "+OL,27),
  c(43,"Fuel supply system","o2","live","O2 trim pinned outside 0x5BB7..0xB333 (about -28 % / +40 %) in closed loop.","2995 engine cycles",OL,29),
 ];
})();
