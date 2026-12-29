"use strict";
document.querySelectorAll("[data-video]").forEach(button=>{
  button.addEventListener("click",()=>{
    const id=button.dataset.video;
    if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
    const frame=document.createElement("iframe");
    frame.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1";
    frame.title=button.dataset.title||"AstroBeat trailer";
    frame.allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy="strict-origin-when-cross-origin";
    frame.allowFullscreen=true;
    button.parentElement.replaceChildren(frame);
    frame.focus();
  });
});
const dialog=document.querySelector("#lightbox");
if(dialog&&typeof dialog.showModal==="function"){
  const image=dialog.querySelector("img"),label=dialog.querySelector("#lightbox-title");
  let trigger=null;
  document.querySelectorAll("[data-gallery]").forEach(link=>link.addEventListener("click",event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();trigger=link;image.src=link.href;image.alt=link.dataset.gallery;label.textContent=link.dataset.gallery;dialog.showModal();
  }));
  dialog.querySelector(".close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener("close",()=>{if(trigger)trigger.focus();image.removeAttribute("src")});
}
