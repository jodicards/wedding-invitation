(() => {
  const images = (window.WEDDING?.gallery || []).filter(Boolean);
  const track = document.getElementById("galleryTrack"), dots = document.getElementById("galleryDots");
  if (!track || !images.length) return;
  track.innerHTML = images.map((src,i)=>`<img class="gallery-item" src="${src}" alt="Wedding memory ${i+1}" loading="lazy" data-index="${i}">`).join("");
  dots.innerHTML = images.map((_,i)=>`<button aria-label="Go to photo ${i+1}" data-index="${i}"></button>`).join("");
  let index=0;
  const visible = () => window.innerWidth <= 700 ? 1 : 2;
  function update(){
    const item=track.querySelector(".gallery-item");
    const gap=16;
    const width=item.getBoundingClientRect().width+gap;
    const max=Math.max(0,images.length-visible());
    index=Math.min(Math.max(index,0),max);
    track.style.transform=`translateX(${-index*width}px)`;
    [...dots.children].forEach((d,i)=>d.classList.toggle("active",i===index));
  }
  document.getElementById("galleryPrev").addEventListener("click",()=>{index--;update();});
  document.getElementById("galleryNext").addEventListener("click",()=>{index++;update();});
  dots.addEventListener("click",e=>{const b=e.target.closest("button");if(b){index=Number(b.dataset.index);update();}});
  track.addEventListener("click",e=>{const img=e.target.closest("img");if(img)window.openLightbox(img.src);});
  let startX=0;
  track.addEventListener("touchstart",e=>startX=e.touches[0].clientX,{passive:true});
  track.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45){index+=dx<0?1:-1;update();}},{passive:true});
  window.addEventListener("resize",update);
  setTimeout(update,100);
})();
