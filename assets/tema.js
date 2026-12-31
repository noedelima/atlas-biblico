/* aplica o tema antes da primeira pintura */
(function(){"use strict";
  var t=null; try{t=localStorage.getItem("atlas.tema");}catch(e){}
  if(t!=="noite"&&t!=="dia") t=window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"noite":"dia";
  document.documentElement.dataset.tema=t;
})();
