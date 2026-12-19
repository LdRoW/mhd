// Shared header, footer and the right-hand "on this page" list.
(function(){
  const here=document.currentScript.src;
  const base=new URL(".",here).href.replace(/assets\/$/,"");
  const rel=u=>new URL(u,base).href;
  const path=location.pathname;
  const pages=[["index.html","Home","/index.html"],["ecus.html","ECUs","/ecu"],["roms.html","ROMs","/roms"],["firmware.html","Firmware","/firmware"],["how-it-works.html","How it works","/how-it-works"],["formulas.html","Formulas","/formulas"],["datalog.html","Datalog","/datalog"]];
  const on=p=>p[0]==="index.html"?(/\/$/.test(path)||/\/index\.html$/.test(path)):(path.includes(p[2].replace(".html","")) );
  const h=document.createElement("header");h.className="top";
  h.innerHTML='<a class="brand" href="'+rel("index.html")+'"><b>mhd</b> · Honda ECU notes</a><nav>'+pages.map(p=>`<a href="${rel(p[0])}"${on(p)?' class="on"':''}>${p[1]}</a>`).join("")+"</nav>";
  document.body.prepend(h);
  const f=document.createElement("footer");
  f.innerHTML='Reverse-engineering notes for Honda OBD1 ECUs. Verified on a car only where marked <b>M</b>. ECU photos and the ECU list come from the PGMFI.ORG library (CC non-commercial share-alike); see each page for its source.';
  document.body.append(f);
  // wrap main into a two column layout and build the TOC
  const main=document.querySelector("main");if(!main)return;
  const wrap=document.createElement("div");wrap.className="layout";
  main.parentNode.insertBefore(wrap,main);wrap.append(main);
  const heads=[...main.querySelectorAll("h2,h3")].filter(e=>!e.hasAttribute("data-notoc"));
  if(heads.length<3)return;
  const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const used=new Set([...document.querySelectorAll("[id]")].map(e=>e.id));
  heads.forEach(e=>{if(!e.id){let s=slug(e.textContent)||"s",k=s,i=2;while(used.has(k))k=s+"-"+i++;e.id=k;used.add(k)}});
  const aside=document.createElement("aside");aside.className="toc";
  aside.innerHTML="<b>On this page</b>"+heads.map(e=>`<a href="#${e.id}" class="${e.tagName==="H3"?"l3":""}">${e.textContent}</a>`).join("");
  wrap.append(aside);
  const links=[...aside.querySelectorAll("a")];
  const io=new IntersectionObserver(es=>{es.forEach(en=>{if(en.isIntersecting){links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+en.target.id))}})},{rootMargin:"-10% 0px -80% 0px"});
  heads.forEach(e=>io.observe(e));
})();
