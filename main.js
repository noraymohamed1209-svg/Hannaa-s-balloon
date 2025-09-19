// js/main.js
document.querySelectorAll('#year-home, #year-shop, #year-gallery, #year-contact').forEach(el=>{
  if(el) el.textContent = new Date().getFullYear();
});
