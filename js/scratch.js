(() => {
  const canvas = document.getElementById('scratchCanvas');
  const resetButton = document.getElementById('scratchReset');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  let drawing = false;
  let lastWidth = 0;
  let lastHeight = 0;
  let clearCheckPending = false;

  function paintCover(force = false) {
    const rect = canvas.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (!width || !height) return;
    if (!force && width === lastWidth && height === lastHeight) return;
    lastWidth = width;
    lastHeight = height;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);

    // Start with the invitation's champagne-gold theme; scratching reveals the pink heart beneath.
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#fff4dc');
    gradient.addColorStop(0.48, '#d9bd8c');
    gradient.addColorStop(1, '#b18a51');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255,250,235,.62)';
    for (let i = 0; i < 28; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;
      ctx.beginPath();
      ctx.arc(x, y, Math.random() * 1.8 + 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#684a2e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 12px sans-serif';
    ctx.fillText('SCRATCH HERE  ♥', width / 2, height / 2);

    canvas.style.opacity = '1';
    canvas.style.pointerEvents = 'auto';
    canvas.style.visibility = 'visible';
    canvas.dataset.revealed = 'false';
  }

  function pointFrom(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function scratch(event) {
    if (!drawing || canvas.dataset.revealed === 'true') return;
    const point = pointFrom(event);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(point.x, point.y, 25, 0, Math.PI * 2);
    ctx.fill();
    if (!clearCheckPending) {
      clearCheckPending = true;
      window.setTimeout(() => {
        clearCheckPending = false;
        checkReveal();
      }, 180);
    }
  }

  function checkReveal() {
    if (!canvas.width || !canvas.height || canvas.dataset.revealed === 'true') return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparentPixels = 0;
    const totalPixels = pixels.length / 4;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 16) transparentPixels++;
    }
    if (transparentPixels / totalPixels >= 0.42) {
      canvas.dataset.revealed = 'true';
      canvas.style.transition = 'opacity .55s ease';
      canvas.style.opacity = '0';
      window.setTimeout(() => { canvas.style.pointerEvents = 'none'; }, 560);
    }
  }

  canvas.addEventListener('pointerdown', event => {
    if (canvas.dataset.revealed === 'true') return;
    drawing = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    scratch(event);
  });
  canvas.addEventListener('pointermove', scratch);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
    canvas.addEventListener(type, () => { drawing = false; });
  });

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      drawing = false;
      canvas.style.transition = 'none';
      paintCover(true);
    });
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => paintCover());
    observer.observe(canvas);
  } else {
    window.addEventListener('resize', () => paintCover());
  }
  window.addEventListener('load', () => paintCover(true), { once: true });
  requestAnimationFrame(() => paintCover(true));
})();
