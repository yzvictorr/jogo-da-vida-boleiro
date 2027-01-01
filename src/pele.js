window.PELE_BASE="light";
window.PINTA_NOVO=function(D){
  if(typeof S==="undefined"||!S||!S.g)return;
  var FA=[[12,"Peneira"],[15,"Base"],[17,"Estreia"],[19,"1º contrato"],[22,"Titular"],[25,"Craque"],[28,"Auge"],[31,"Elite"],[34,"Veterano"],[38,"Despedida"]],CO=["#19b27b","#ffb92e","#ff5a5f","#3a86ff","#9b5de5","#19a7b8","#e3ad36","#ff7a3d","#19b27b","#1747a6"];
  function idade(p){return p.ret?38:(p.age||12)}
  function cara(p,a){var L=(p.lk?PERS.look(p.lk):PERS.look(PERS.lk(p))).slice();if(a<17){L[8]=0;L[3]=0;if(a<15&&[3,5,7,10,11,14,16].indexOf(L[1])>=0)L[1]=12;if(a<15)L[1]=L[1]===0?1:L[1]}else if(a<22)L[8]=0;else if(a<28)L[8]=L[8]||1;else if(a<34)L[8]=L[8]||4;else{L[8]=3;L[2]=5;if(a>=38)L[3]=1}return Object.assign({},p,{lk:L.join(".")})}
  function album(p,tit){var a=idade(p),n=0,h=FA.map(function(f,i){var ok=a>=f[0],at=ok&&(!FA[i+1]||a<FA[i+1][0]);if(!ok)return '<div class="fg vz"><b>'+f[0]+'</b><small>anos</small></div>';n++;
      return '<div class="fg '+(at?"ag":"")+'" style="--r:'+[-2,1.5,-1,2,-1.5,1,-2,1.5,-1,2][i]+'deg;--b:'+CO[i]+'"><div class="ft">'+(at&&p.cid?crest(p.cid):"")+PERS.busto(cara(p,f[0]))+'</div><b>'+f[0]+' ANOS</b><small>'+f[1]+'</small></div>'}).join("");
    return '<div class="card album"><h3><span>'+tit+'</span><small>'+n+' de 10 figurinhas</small></h3><div class="figs">'+h+'</div></div>'}
  if(S.phase==="game"&&!D.querySelector(".album")){var as=D.querySelector(".gview aside .apanel")||D.querySelector(".fsm-bot .apanel")||D.querySelector(".gview aside > :first-child"),p=me();if(as&&p)as.insertAdjacentHTML("afterend",album(p,"Seu álbum"))}
  if(S.phase==="final"&&!D.querySelector(".album")){var c=D.querySelector(".champ2");if(c){var R=S.win.rank.slice(0,4).map(function(r){var q=pl(r.pid);return album(q,esc(q.name))}).join("");(D.querySelector(".shtop")||c).insertAdjacentHTML("afterend",'<div class="albp" style="margin:18px 0">'+R+"</div>")}}
};
// pele: o visual novo do jogo. Vale no modo em que ela foi desenhada (PELE_BASE); no outro modo de luz fica o visual antigo.
(function () {
  const H = document.documentElement, B = window.PELE_BASE;
  const liga = () => H.classList.toggle("nova", !B || H.classList.contains("light") === (B === "light"));
  liga(); new MutationObserver(() => { const a = H.classList.contains("nova"), b = !B || H.classList.contains("light") === (B === "light"); if (a !== b) liga(); }).observe(H, { attributes: true, attributeFilter: ["class"] });
  let oc = 0; const pinta = () => { oc = 0; if (H.classList.contains("nova") && window.PINTA_NOVO) try { PINTA_NOVO(document); } catch (e) { console.error("pele", e); } };
  new MutationObserver(() => { if (!oc) { oc = 1; (document.hidden ? setTimeout : requestAnimationFrame)(pinta, 16); } }).observe(document.body, { childList: true, subtree: true }); pinta();
})();
