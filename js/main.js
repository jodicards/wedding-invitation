(() => {
  const $ = (id) => document.getElementById(id);
  const cfg = window.WEDDING || {};
  const safe = (value, fallback="") => value || fallback;

  document.title = `${safe(cfg.names?.one,"Partner")} & ${safe(cfg.names?.two,"Partner")} | Wedding Invitation`;
  $("monogram").textContent = safe(cfg.monogram, "♡");
  $("heroIntro").textContent = safe(cfg.intro);
  $("nameOne").textContent = safe(cfg.names?.one, "Partner One");
  $("nameTwo").textContent = safe(cfg.names?.two, "Partner Two");
  $("heroDate").textContent = safe(cfg.dateDisplay);
  $("heroMessage").textContent = safe(cfg.heroMessage);
  $("storyText").textContent = safe(cfg.story);
  $("storySignature").textContent = safe(cfg.storySignature);
  $("chatNameOne").textContent = safe(cfg.names?.two, "Partner Two");
  $("chatNameTwo").textContent = safe(cfg.names?.one, "Partner One");
  $("chatLineOne").textContent = safe(cfg.coupleChat?.one, "You make ordinary days feel magical.");
  $("chatLineTwo").textContent = safe(cfg.coupleChat?.two, "And you are my favourite part of every day.");
  $("storyPhoto").style.backgroundImage = `url("${safe(cfg.storyImage)}")`;
  $("heroImage").style.backgroundImage = `url("${safe(cfg.heroImage)}")`;
  $("scratchDate").textContent = safe(cfg.dateDisplay);
  $("scratchRevealMessage").textContent = safe(cfg.scratchMessage);
  $("venueName").textContent = safe(cfg.venue);
  $("venueAddress").textContent = safe(cfg.address);
  $("mapButton").href = safe(cfg.mapsUrl, "#");
  $("footerMonogram").textContent = safe(cfg.monogram);
  $("footerText").textContent = `With love and gratitude · ${safe(cfg.names?.one)} & ${safe(cfg.names?.two)}`;

  const events = cfg.events || [];
  $("eventList").innerHTML = events.map((e) => `
    <article class="event-card reveal">
      <h3>${escapeHTML(e.name)}</h3>
      <div class="event-meta">${escapeHTML(e.date)}<br>${escapeHTML(e.time)}<br>${escapeHTML(e.location || "")}</div>
      <p>${escapeHTML(e.description || "")}</p>
    </article>`).join("");

  // Intro envelope reveal
  $("openInvite").addEventListener("click", () => {
    $("openInvite").classList.add("open");
    setTimeout(() => {
      $("intro").classList.add("hidden");
      $("invitation").classList.remove("hidden");
      document.body.classList.remove("locked");
      document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
      window.scrollTo({top:0, behavior:"smooth"});
    }, 1050);
  });

  // Anniversary counter: elapsed time since 11 September 2006.
  const anniversary = new Date(cfg.dateISO);
  function updateCountdown() {
    const now = new Date();
    let years = now.getFullYear() - anniversary.getFullYear();
    let months = now.getMonth() - anniversary.getMonth();
    let days = now.getDate() - anniversary.getDate();
    let hours = now.getHours() - anniversary.getHours();
    if (hours < 0) { hours += 24; days--; }
    if (days < 0) {
      const previousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += previousMonth.getDate(); months--;
    }
    if (months < 0) { months += 12; years--; }
    $("days").textContent = String(Math.max(0, years)).padStart(2,"0");
    $("hours").textContent = String(Math.max(0, months)).padStart(2,"0");
    $("minutes").textContent = String(Math.max(0, days)).padStart(2,"0");
    $("seconds").textContent = String(Math.max(0, hours)).padStart(2,"0");
    $("countdownMessage").textContent = "Since 11 September 2006 · still writing their story ♡";
  }
  updateCountdown(); setInterval(updateCountdown, 3600000);

  // Music link: opens the supplied Anbil Avan YouTube Short after a user tap.
  // YouTube Shorts are not used as an embedded audio source.
  const audio = $("weddingMusic"), musicBtn = $("musicToggle");
  audio.src = cfg.music || "";
  if (cfg.musicUrl) {
    musicBtn.setAttribute("aria-label", "Play Anbil Avan on YouTube");
    musicBtn.title = "Play Anbil Avan · YouTube";
    musicBtn.addEventListener("click", () => {
      window.open(cfg.musicUrl, "_blank", "noopener,noreferrer");
    });
  } else {
    musicBtn.addEventListener("click", async () => {
      if (!audio.src) { toast("Add an authorized MP3 in assets/music"); return; }
      if (audio.paused) {
        try { await audio.play(); musicBtn.classList.add("playing"); musicBtn.setAttribute("aria-label","Pause music"); }
        catch { toast("Tap again to start music"); }
      } else { audio.pause(); musicBtn.classList.remove("playing"); musicBtn.setAttribute("aria-label","Play music"); }
    });
  }

  // RSVP interaction: acceptance confirmation is shown locally and never depends on WhatsApp.
  function sendRSVP(response) {
    const name = $("guestName").value.trim() || "Friend";
    const count = $("guestCount").value || "1";
    const message = response === "accept"
      ? `Hello! ${name} joyfully accepts the invitation for ${count} guest(s) to ${cfg.names.one} & ${cfg.names.two}'s wedding.`
      : `Hello! ${name} regretfully declines the invitation to ${cfg.names.one} & ${cfg.names.two}'s wedding.`;
    const number = String(cfg.whatsapp || "").replace(/\D/g, "");

    if (response === "accept") {
      const success = $("rsvpSuccess");
      $("rsvpSuccessTitle").textContent = `Thank you, ${name}!`;
      $("rsvpSuccessMessage").textContent =
        `You're joyfully invited to celebrate with ${cfg.names.one} & ${cfg.names.two}! We're so happy you'll be joining us. Your presence will make our day extra special. 💕`;
      success.classList.add("open");
      success.setAttribute("aria-hidden", "false");
      document.body.classList.add("rsvp-confirmation-open");
      heartShower();
    }

    if (number && number !== "919876543210") {
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
    } else if (response === "decline") {
      toast("Your response has been noted.");
    }
  }
  $("acceptButton").addEventListener("click", () => sendRSVP("accept"));
  $("rsvpForm").addEventListener("submit", e => { e.preventDefault(); sendRSVP("accept"); });
  function closeSuccess() {
    $("rsvpSuccess").classList.remove("open");
    $("rsvpSuccess").setAttribute("aria-hidden", "true");
    document.body.classList.remove("rsvp-confirmation-open");
  }
  $("rsvpSuccessClose").addEventListener("click", closeSuccess);
  $("rsvpSuccess").addEventListener("click", e => { if (e.target === $("rsvpSuccess")) closeSuccess(); });
  const declineModal = $("declineModal"), repairHeart = $("repairHeart"), declineConfirm = $("declineConfirm");
  $("declineButton").addEventListener("click", () => {
    if (!$ ("guestName").value.trim()) { $("guestName").focus(); toast("Please enter your name first"); return; }
    declineModal.classList.add("open"); declineModal.setAttribute("aria-hidden","false");
    declineConfirm.classList.add("hidden"); repairHeart.classList.remove("fixed");
    $("declineTitle").textContent = "Oh no… our hearts! 💔";
    $("declineMessage").textContent = "Are you sure? Tap the heart to mend it and see a little love note.";
  });
  function closeDecline(){ declineModal.classList.remove("open"); declineModal.setAttribute("aria-hidden","true"); }
  $("declineClose").addEventListener("click", closeDecline);
  declineModal.addEventListener("click", e => { if(e.target === declineModal) closeDecline(); });
  $("declineBack").addEventListener("click", () => { closeDecline(); showCelebration("Yay! We would love to celebrate with you! 💞"); });
  repairHeart.addEventListener("click", () => {
    repairHeart.classList.add("fixed");
    $("declineTitle").textContent = "A little love can mend a heart 💗";
    $("declineMessage").textContent = "Heart mended! We would be so happy if you could join us—but it's completely okay if you can't.";
    declineConfirm.classList.remove("hidden");
  });
  declineConfirm.addEventListener("click", () => { sendRSVP("decline"); closeDecline(); });
  function showCelebration(message){
    const burst=$("celebrationBurst"); burst.textContent=""; burst.classList.remove("show");
    for(let i=0;i<30;i++){const piece=document.createElement("span");piece.textContent=["♥","✦","♡","✧"][i%4];piece.style.setProperty("--x",`${Math.random()*100}vw`);piece.style.setProperty("--delay",`${Math.random()*.35}s`);burst.appendChild(piece);}
    burst.classList.add("show"); toast(message); setTimeout(()=>burst.classList.remove("show"),2600);
  }
  function heartShower(){
    const burst=$("celebrationBurst");
    for(let i=0;i<42;i++){
      const heart=document.createElement("span"); heart.className="accept-heart"; heart.textContent=["♥","♡","💗","💖"][i%4];
      heart.style.setProperty("--x",`${Math.random()*100}vw`);
      heart.style.setProperty("--delay",`${Math.random()*.5}s`);
      heart.style.setProperty("--size",`${16+Math.random()*22}px`);
      burst.appendChild(heart);
    }
    burst.classList.add("show"); setTimeout(()=>{burst.querySelectorAll(".accept-heart").forEach(h=>h.remove());},3200);
  }
  // Countdown section gets a one-time celebratory sparkle when it scrolls into view.
  const countdownSection=$("countdownCelebration");
  const countdownObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){ countdownSection.classList.add("celebrated"); showCelebration("Celebrating 20 years of love! ✨"); countdownObserver.disconnect(); }
  }),{threshold:.3}); countdownObserver.observe(countdownSection);
  // Share/copy
  $("shareButton").addEventListener("click", async () => {
    const data = {title:document.title, text:"You are invited to our wedding!", url:location.href};
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); toast("Invitation link copied!"); } }
    catch(e) { if (e.name !== "AbortError") toast("Could not share. Try copying the link."); }
  });
  $("copyButton").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(location.href); toast("Link copied to clipboard!"); }
    catch { toast("Copy the address from your browser"); }
  });

  // Lightbox
  $("lightboxClose").addEventListener("click", closeLightbox);
  $("lightbox").addEventListener("click", e => { if(e.target === $("lightbox")) closeLightbox(); });
  document.addEventListener("keydown", e => { if(e.key === "Escape") closeLightbox(); });
  window.openLightbox = src => { $("lightboxImage").src = src; $("lightbox").classList.add("open"); $("lightbox").setAttribute("aria-hidden","false"); };
  function closeLightbox(){ $("lightbox").classList.remove("open"); $("lightbox").setAttribute("aria-hidden","true"); }

  // Scroll reveal
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting){ entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
  }), {threshold:0.12});
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  let toastTimer;
  window.toast = function(message){ const el=$("toast"); el.textContent=message; el.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2600); };
  function escapeHTML(str){return String(str).replace(/[&<>"']/g, s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));}
})();
