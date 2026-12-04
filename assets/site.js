(function(){
  "use strict";
  function norm(s){return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
  /* ---------- busca ---------- */
  var toggleBtn=document.getElementById("searchToggle");
  var form=document.getElementById("searchForm");
  var input=document.getElementById("searchInput");
  var results=document.getElementById("searchResults");
  var index=null, activeIdx=-1, current=[];
  function closeResults(){results.innerHTML="";results.hidden=true;activeIdx=-1;current=[];}
  function loadIndex(){
    if(index!==null)return Promise.resolve(index);
    return fetch("/atlas-das-vozes/assets/search-index.json").then(function(r){return r.json();}).then(function(j){index=j;return j;});
  }
  if(toggleBtn&&form){
    toggleBtn.addEventListener("click",function(){
      var open=form.classList.toggle("open");
      toggleBtn.setAttribute("aria-expanded",open?"true":"false");
      if(open){input.focus();}
      else{closeResults();}
    });
  }
  if(input){
    input.addEventListener("input",function(){
      var q=norm(input.value.trim());
      if(q.length<2){closeResults();return;}
      loadIndex().then(function(idx){
        var hits=[];
        for(var i=0;i<idx.length&&hits.length<8;i++){
          var it=idx[i];
          if(norm(it.t).indexOf(q)!==-1||norm(it.x).indexOf(q)!==-1){hits.push(it);}
        }
        current=hits;activeIdx=-1;
        if(!hits.length){
          results.innerHTML='<div class="sr-empty">Nenhuma matéria encontrada para "'+input.value.replace(/</g,"&lt;")+'".</div>';
          results.hidden=false;return;
        }
        results.innerHTML=hits.map(function(it,i){
          return '<a href="'+it.u+'" data-i="'+i+'"><span class="sr-title">'+it.t.replace(/</g,"&lt;")+'</span><span class="sr-meta" style="display:block">'+it.d+' &middot; '+it.l+'</span></a>';
        }).join("");
        results.hidden=false;
      });
    });
    input.addEventListener("keydown",function(ev){
      var links=results.querySelectorAll("a");
      if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){
        ev.preventDefault();
        if(!links.length)return;
        activeIdx=ev.key==="ArrowDown"?Math.min(activeIdx+1,links.length-1):Math.max(activeIdx-1,0);
        links.forEach(function(a){a.classList.remove("active");});
        links[activeIdx].classList.add("active");
      }else if(ev.key==="Enter"){
        if(activeIdx>=0&&current[activeIdx]){ev.preventDefault();location.href=current[activeIdx].u;}
        else if(current.length){ev.preventDefault();location.href=current[0].u;}
      }else if(ev.key==="Escape"){closeResults();input.blur();}
    });
    document.addEventListener("click",function(ev){
      if(!ev.target.closest(".search-wrap")){closeResults();}
    });
    var formEl=input.closest("form");
    if(formEl){formEl.addEventListener("submit",function(ev){
      ev.preventDefault();
      if(current.length){location.href=current[activeIdx>=0?activeIdx:0].u;}
    });}
  }
  /* ---------- acessibilidade ---------- */
  var readable=document.querySelector(".atlas-readable");
  if(readable){
    var FS_KEY="atlas-fonte", THEME_KEY="atlas-tema";
    var fs=1, MIN=0.85, MAX=1.30, STEP=0.075;
    function applyFs(){
      readable.style.setProperty("--fs",fs.toFixed(3));
      var minus=document.getElementById("a11yMinus"),plus=document.getElementById("a11yPlus");
      if(minus)minus.disabled=fs<=MIN+0.001;
      if(plus)plus.disabled=fs>=MAX-0.001;
      try{localStorage.setItem(FS_KEY,String(fs));}catch(e){}
    }
    function applyTheme(t){
      readable.setAttribute("data-tema",t);
      document.querySelectorAll("[data-tema-btn]").forEach(function(b){
        b.setAttribute("aria-pressed",b.getAttribute("data-tema-btn")===t?"true":"false");
      });
      try{localStorage.setItem(THEME_KEY,t);}catch(e){}
    }
    try{
      var savedFs=parseFloat(localStorage.getItem(FS_KEY));
      if(!isNaN(savedFs))fs=Math.min(MAX,Math.max(MIN,savedFs));
      var savedTheme=localStorage.getItem(THEME_KEY);
      if(savedTheme)applyTheme(savedTheme);else applyTheme("natural");
    }catch(e){applyTheme("natural");}
    applyFs();
    var minus=document.getElementById("a11yMinus"),plus=document.getElementById("a11yPlus"),reset=document.getElementById("a11yReset");
    if(minus)minus.addEventListener("click",function(){fs=Math.max(MIN,fs-STEP);applyFs();});
    if(plus)plus.addEventListener("click",function(){fs=Math.min(MAX,fs+STEP);applyFs();});
    if(reset)reset.addEventListener("click",function(){fs=1;applyFs();});
    document.querySelectorAll("[data-tema-btn]").forEach(function(b){
      b.addEventListener("click",function(){applyTheme(b.getAttribute("data-tema-btn"));});
    });
  }
  /* ---------- carregar mais (listagens) ---------- */
  var loadBtn=document.getElementById("loadMore");
  if(loadBtn){
    loadBtn.addEventListener("click",function(){
      var hidden=document.querySelectorAll(".list-item.hidden");
      for(var i=0;i<10&&i<hidden.length;i++){hidden[i].classList.remove("hidden");}
      if(document.querySelectorAll(".list-item.hidden").length===0){loadBtn.style.display="none";}
    });
  }
})();
