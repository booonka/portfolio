/* Site mode: remembers version + language, phone = text-only classic version */
(function(){
  var s=document.currentScript,d=(s&&s.dataset)||{},H=document.documentElement;
  var touch=false,narrow=false;
  try{touch=matchMedia("(hover:none) and (pointer:coarse)").matches&&Math.min(screen.width,screen.height)<600;narrow=matchMedia("(max-width:560px)").matches}catch(e){}
  var P=touch||narrow;
  try{if(d.kind)localStorage.setItem("site-mode",d.kind);localStorage.setItem("site-lang",H.lang==="en"?"en":"ru")}catch(e){}
  if(P&&d.kind==="game"&&d.phone){location.replace(d.phone);return}
  if(!P)return;
  H.classList.add("is-phone");
  if(!touch||!window.MutationObserver)return;
  /* real phone: stop heavy media from loading at all */
  var SEL="iframe[src],img[src],video,source[src]";
  function strip(n){if(n.tagName==="VIDEO"){n.preload="none";return}n.removeAttribute("src");if(n.hasAttribute("srcset"))n.removeAttribute("srcset")}
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType!==1)return;if(n.matches(SEL))strip(n);n.querySelectorAll&&n.querySelectorAll(SEL).forEach(strip)})})}).observe(H,{childList:true,subtree:true});
})();
