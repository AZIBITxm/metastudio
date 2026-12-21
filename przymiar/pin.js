// Prosta blokada PIN (nie zabezpieczenie danych – tylko żeby nie wchodził każdy).
(function(){try{if(localStorage.getItem('zaPrzymiarPin')==='ok')return;}catch(e){}
var d=document.currentScript&&document.currentScript.src||'';var base=d.replace(/pin\.js.*$/,'');
location.replace(base+'index.html?dalej='+encodeURIComponent(location.pathname+location.search+location.hash));})();
