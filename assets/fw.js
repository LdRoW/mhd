// Searchable tables for the firmware pages: <div class="dt" data-var="HTS_CODE" data-cols="Address,Name"></div>
(function(){
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 window.dtable=function(el,rows,cols,opt){
  opt=opt||{};const LIM=opt.limit||150;
  el.innerHTML='<div class="filter"><input placeholder="Filter…"><span class="src"></span></div><div class="scroller" style="overflow-x:auto"></div>';
  const inp=el.querySelector("input"),cnt=el.querySelector(".src"),box=el.querySelector(".scroller");
  let all=false;
  function draw(){
   const q=inp.value.trim().toLowerCase();
   const f=rows.filter(r=>!q||r.join(" ").toLowerCase().includes(q));
   const shown=all||q?f:f.slice(0,LIM);
   box.innerHTML="<table><tr>"+cols.map(c=>`<th>${c}</th>`).join("")+"</tr>"+shown.map(r=>"<tr>"+r.map((c,i)=>`<td>${i===0||(opt.mono||[]).includes(i)?`<code>${esc(c)}</code>`:esc(c)}</td>`).join("")+"</tr>").join("")+"</table>";
   cnt.innerHTML=`${f.length} of ${rows.length}`+(!all&&!q&&f.length>LIM?` · <a href="#" class="more">show all</a>`:"");
   const m=cnt.querySelector(".more");if(m)m.onclick=e=>{e.preventDefault();all=true;draw()};
  }
  inp.oninput=draw;draw();
 };
 document.querySelectorAll(".dt[data-var]").forEach(el=>{
  const parts=el.dataset.var.split(".");let d=window[parts[0]];for(const p of parts.slice(1))d=d&&d[p];
  if(d)window.dtable(el,d,el.dataset.cols.split(","),{limit:+el.dataset.limit||150,mono:(el.dataset.mono||"").split(",").filter(Boolean).map(Number)});
 });
})();
