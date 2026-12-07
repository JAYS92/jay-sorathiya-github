(function(){
  var menuButton=document.getElementById("menuToggle");
  var nav=document.getElementById("primaryNav");
  if(menuButton&&nav){
    menuButton.addEventListener("click",function(){
      var isOpen=nav.classList.toggle("open");
      menuButton.setAttribute("aria-expanded",String(isOpen));
    });
    nav.addEventListener("click",function(event){
      if(event.target.closest("a")){nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");}
    });
    document.addEventListener("keydown",function(event){
      if(event.key==="Escape"){nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");}
    });
  }
  var year=document.getElementById("year");
  if(year)year.textContent=new Date().getFullYear();
})();