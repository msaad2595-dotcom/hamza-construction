/**
 * HAMZA CONSTRUCTION - MASTER WEB CONTROLLER
 * 
 * 1. 322-Frame Continuous Scroll Animation (with Touch & Scrubber & Autoplay)
 * 2. Mobile Responsive Navigation Drawer Toggle
 * 3. Interactive Before & After Transformation Split Slider
 * 4. Interactive Portfolio Category Filtering
 * 5. Real-Time Cost Estimator Calculation
 * 6. 1-Click Phone Copy & Direct Dial Support
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. 322-FRAME CONTINUOUS SCROLL ANIMATION
     ========================================================================== */
  const FOLDER1_FRAMES = 256;
  const FOLDER2_FRAMES = 66;
  const TOTAL_FRAMES = FOLDER1_FRAMES + FOLDER2_FRAMES; // 322 frames

  const DIR1 = 'gemini_generated_video_a4b4465b-ezgif-split';
  const DIR2 = 'Camera_panning_across_building_f_e4e084bb_1080p-ezgif-split';

  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const badgeFrame = document.getElementById('badgeFrame');
  const badgePhase = document.getElementById('badgePhase');
  const progressFill = document.getElementById('progressFill');
  const promptText = document.getElementById('promptText');
  const scrollPrompt = document.getElementById('scrollPrompt');
  const frameScrubber = document.getElementById('frameScrubber');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const playIcon = document.getElementById('playIcon');
  const btnResetAnim = document.getElementById('btnResetAnim');
  const jumpButtons = document.querySelectorAll('.btn-jump');

  const images = new Array(TOTAL_FRAMES + 1);
  let currentFrame = 1;
  let targetFrame = 1;
  let isUnlocked = false;
  let isAutoPlaying = false;
  let lastAutoPlayTime = 0;
  const AUTOPLAY_FPS = 30;

  const SCROLL_SENSITIVITY = 0.22;

  function getFramePath(index) {
    if (index <= FOLDER1_FRAMES) {
      const padded = String(index).padStart(3, '0');
      return `${DIR1}/ezgif-frame-${padded}.jpg`;
    } else {
      const subIndex = index - FOLDER1_FRAMES;
      const padded = String(subIndex).padStart(3, '0');
      return `${DIR2}/ezgif-frame-${padded}.jpg`;
    }
  }

  function getPhaseName(frame) {
    if (frame <= 60) return 'Phase 1: Excavation & Groundwork';
    if (frame <= 120) return 'Phase 2: Columns & Concrete Core';
    if (frame <= 190) return 'Phase 3: Multi-Floor Superstructure';
    if (frame <= 256) return 'Phase 4: Neoclassical Façade';
    return 'Phase 5: 1080p Cinematic Handover';
  }

  function lockScroll() {
    isUnlocked = false;
    document.documentElement.style.overflowY = 'hidden';
    document.body.style.overflowY = 'hidden';

    if (scrollPrompt && promptText) {
      scrollPrompt.classList.remove('completed');
      promptText.textContent = 'Scroll or Swipe to build';
    }
  }

  function unlockScroll() {
    isUnlocked = true;
    document.documentElement.style.overflowY = 'auto';
    document.body.style.overflowY = 'auto';

    if (scrollPrompt && promptText) {
      scrollPrompt.classList.add('completed');
      promptText.textContent = '322 Frames Complete \u2193 Scroll down to explore';
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width * dpr);
    const h = Math.round(rect.height * dpr);

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    renderFrame(Math.round(currentFrame));
  }

  function renderFrame(frameIndex) {
    if (!ctx) return;
    const idx = Math.min(TOTAL_FRAMES, Math.max(1, frameIndex));
    const img = images[idx];

    if (!img || !img.complete || img.naturalWidth === 0) {
      let nearest = null;
      for (let offset = 1; offset < 35; offset++) {
        if (images[idx - offset] && images[idx - offset].complete) {
          nearest = images[idx - offset];
          break;
        }
        if (images[idx + offset] && images[idx + offset].complete) {
          nearest = images[idx + offset];
          break;
        }
      }
      if (nearest) drawImageCover(nearest);
      return;
    }

    drawImageCover(img);
  }

  function drawImageCover(img) {
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth || 1280;
    const ih = img.naturalHeight || 720;

    const hRatio = cw / iw;
    const vRatio = ch / ih;
    const ratio = Math.max(hRatio, vRatio);

    const dw = iw * ratio;
    const dh = ih * ratio;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx.drawImage(img, 0, 0, iw, ih, dx, dy, dw, dh);
  }

  function preloadImages() {
    const firstImg = new Image();
    firstImg.src = getFramePath(1);
    images[1] = firstImg;
    firstImg.onload = () => {
      resizeCanvas();
      renderFrame(1);
    };

    for (let i = 2; i <= TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFramePath(i);
      images[i] = img;
    }
  }

  function updateUI(frameNum) {
    const intFrame = Math.round(frameNum);
    const pct = Math.round(((intFrame - 1) / (TOTAL_FRAMES - 1)) * 100);

    if (badgeFrame) {
      badgeFrame.textContent = `Frame ${String(intFrame).padStart(3, '0')} / ${TOTAL_FRAMES}`;
    }
    if (badgePhase) {
      badgePhase.textContent = getPhaseName(intFrame);
    }
    if (progressFill) {
      progressFill.style.width = `${pct}%`;
    }
    if (frameScrubber && document.activeElement !== frameScrubber) {
      frameScrubber.value = intFrame;
    }

    if (scrollPrompt && promptText) {
      if (intFrame >= TOTAL_FRAMES) {
        scrollPrompt.classList.add('completed');
        promptText.textContent = '322 Frames Complete \u2193 Scroll down to explore';
      } else if (intFrame > FOLDER1_FRAMES) {
        scrollPrompt.classList.remove('completed');
        promptText.textContent = 'Cinematic Camera Pan \u2022 Scroll to inspect';
      } else {
        scrollPrompt.classList.remove('completed');
        promptText.textContent = 'Scroll or Swipe to build';
      }
    }
  }

  function toggleAutoPlay(force) {
    isAutoPlaying = typeof force === 'boolean' ? force : !isAutoPlaying;
    if (isAutoPlaying) {
      if (playIcon) playIcon.textContent = 'pause';
      lastAutoPlayTime = performance.now();
    } else {
      if (playIcon) playIcon.textContent = 'play_arrow';
    }
  }

  function handleWheel(e) {
    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (isAutoPlaying) toggleAutoPlay(false);

    if (targetFrame < TOTAL_FRAMES) {
      e.preventDefault();
      targetFrame += e.deltaY * SCROLL_SENSITIVITY;
      targetFrame = Math.max(1, Math.min(TOTAL_FRAMES, targetFrame));

      if (targetFrame >= TOTAL_FRAMES) {
        targetFrame = TOTAL_FRAMES;
        unlockScroll();
      }
      return;
    }

    if (targetFrame >= TOTAL_FRAMES) {
      if (scrollY <= 5 && e.deltaY < 0) {
        e.preventDefault();
        lockScroll();
        targetFrame += e.deltaY * SCROLL_SENSITIVITY;
        targetFrame = Math.max(1, Math.min(TOTAL_FRAMES, targetFrame));
      } else {
        if (!isUnlocked) unlockScroll();
      }
    }
  }

  let touchStartY = 0;
  function handleTouchStart(e) {
    if (e.touches && e.touches[0]) {
      touchStartY = e.touches[0].clientY;
    }
  }

  function handleTouchMove(e) {
    if (!e.touches || !e.touches[0]) return;
    const currentY = e.touches[0].clientY;
    const deltaY = touchStartY - currentY;
    touchStartY = currentY;

    const scrollY = window.scrollY || window.pageYOffset || 0;

    if (isAutoPlaying) toggleAutoPlay(false);

    if (targetFrame < TOTAL_FRAMES) {
      e.preventDefault();
      targetFrame += deltaY * (SCROLL_SENSITIVITY * 1.5);
      targetFrame = Math.max(1, Math.min(TOTAL_FRAMES, targetFrame));

      if (targetFrame >= TOTAL_FRAMES) {
        targetFrame = TOTAL_FRAMES;
        unlockScroll();
      }
      return;
    }

    if (targetFrame >= TOTAL_FRAMES && scrollY <= 5 && deltaY < 0) {
      e.preventDefault();
      lockScroll();
      targetFrame += deltaY * (SCROLL_SENSITIVITY * 1.5);
      targetFrame = Math.max(1, Math.min(TOTAL_FRAMES, targetFrame));
    }
  }

  function handleKeyDown(e) {
    if (['ArrowDown', 'PageDown', 'Space'].includes(e.code)) {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      if (targetFrame < TOTAL_FRAMES && scrollY <= 5) {
        e.preventDefault();
        targetFrame = Math.min(TOTAL_FRAMES, targetFrame + 10);
        if (targetFrame >= TOTAL_FRAMES) unlockScroll();
      }
    } else if (['ArrowUp', 'PageUp'].includes(e.code)) {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      if (scrollY <= 5) {
        e.preventDefault();
        targetFrame = Math.max(1, targetFrame - 10);
        lockScroll();
      }
    }
  }

  function renderLoop(timestamp) {
    requestAnimationFrame(renderLoop);

    if (isAutoPlaying) {
      const interval = 1000 / AUTOPLAY_FPS;
      if (timestamp - lastAutoPlayTime >= interval) {
        lastAutoPlayTime = timestamp;
        targetFrame += 1;
        if (targetFrame > TOTAL_FRAMES) {
          targetFrame = TOTAL_FRAMES;
          toggleAutoPlay(false);
          unlockScroll();
        }
        currentFrame = targetFrame;
        renderFrame(Math.round(currentFrame));
        updateUI(currentFrame);
      }
    } else {
      const diff = targetFrame - currentFrame;
      if (Math.abs(diff) > 0.02) {
        currentFrame += diff * 0.28;
        renderFrame(Math.round(currentFrame));
        updateUI(currentFrame);
      }
    }
  }

  // Scrubber drag event
  if (frameScrubber) {
    frameScrubber.addEventListener('input', (e) => {
      if (isAutoPlaying) toggleAutoPlay(false);
      targetFrame = parseInt(e.target.value, 10);
      currentFrame = targetFrame;
      renderFrame(Math.round(currentFrame));
      updateUI(currentFrame);
      if (targetFrame >= TOTAL_FRAMES) unlockScroll();
    });
  }

  // Play / Pause button
  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', () => {
      toggleAutoPlay();
    });
  }

  // Reset button
  if (btnResetAnim) {
    btnResetAnim.addEventListener('click', () => {
      toggleAutoPlay(false);
      targetFrame = 1;
      currentFrame = 1;
      renderFrame(1);
      updateUI(1);
      lockScroll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Jump buttons
  jumpButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      toggleAutoPlay(false);
      const target = parseInt(btn.getAttribute('data-target'), 10);
      targetFrame = target;
      currentFrame = target;
      renderFrame(target);
      updateUI(target);
      if (target >= TOTAL_FRAMES) unlockScroll();
    });
  });

  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('touchstart', handleTouchStart, { passive: true });
  window.addEventListener('touchmove', handleTouchMove, { passive: false });
  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', resizeCanvas);

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    if (scrollY <= 0 && targetFrame < TOTAL_FRAMES) {
      lockScroll();
    }
  }, { passive: true });

  /* ==========================================================================
     2. MOBILE NAVIGATION DRAWER TOGGLE
     ========================================================================== */
  const btnMobileMenuToggle = document.getElementById('btnMobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = document.getElementById('menuIcon');

  if (btnMobileMenuToggle && mobileMenu) {
    btnMobileMenuToggle.addEventListener('click', () => {
      const isHidden = mobileMenu.classList.contains('hidden');
      if (isHidden) {
        mobileMenu.classList.remove('hidden');
        if (menuIcon) menuIcon.textContent = 'close';
      } else {
        mobileMenu.classList.add('hidden');
        if (menuIcon) menuIcon.textContent = 'menu';
      }
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        if (menuIcon) menuIcon.textContent = 'menu';
      });
    });
  }

  /* ==========================================================================
     3. INTERACTIVE BEFORE & AFTER TRANSFORMATION SLIDER
     ========================================================================== */
  const baContainer = document.getElementById('baContainer');
  const baAfterLayer = document.getElementById('baAfterLayer');
  const baLine = document.getElementById('baLine');

  if (baContainer && baAfterLayer && baLine) {
    let isDraggingBA = false;

    function setBAPosition(clientX) {
      const rect = baContainer.getBoundingClientRect();
      let pos = (clientX - rect.left) / rect.width;
      pos = Math.max(0.02, Math.min(0.98, pos));
      const pct = pos * 100;
      baAfterLayer.style.width = pct + '%';
      baLine.style.left = pct + '%';
    }

    baContainer.addEventListener('mousedown', (e) => {
      isDraggingBA = true;
      setBAPosition(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDraggingBA) return;
      setBAPosition(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      isDraggingBA = false;
    });

    // Touch support for phones
    baContainer.addEventListener('touchstart', (e) => {
      isDraggingBA = true;
      if (e.touches && e.touches[0]) setBAPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (!isDraggingBA || !e.touches || !e.touches[0]) return;
      setBAPosition(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDraggingBA = false;
    });
  }

  /* ==========================================================================
     4. INTERACTIVE PORTFOLIO FILTERING
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  const portfolioCards = document.querySelectorAll('.portfolio-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('bg-white', 'shadow', 'font-bold', 'text-slate-900');
        b.classList.add('text-slate-600', 'font-medium');
      });
      btn.classList.add('bg-white', 'shadow', 'font-bold', 'text-slate-900');
      btn.classList.remove('text-slate-600', 'font-medium');

      const filter = btn.getAttribute('data-filter');

      portfolioCards.forEach(card => {
        const cat = card.getAttribute('data-category') || '';
        if (filter === 'all' || cat.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  /* ==========================================================================
     5. INTERACTIVE COST ESTIMATOR CALCULATION
     ========================================================================== */
  function initCostEstimator() {
    let currentBaseRate = 2450;
    let currentTierMultiplier = 1.25;
    const areaSlider = document.getElementById('area-slider');
    const areaValDisplay = document.getElementById('area-val-display');
    const costText = document.getElementById('estimated-cost-text');
    const costPerSqftText = document.getElementById('cost-per-sqft-text');
    const monthsText = document.getElementById('estimated-months-text');

    function calculateEstimate() {
      if (!areaSlider) return;
      const area = parseInt(areaSlider.value, 10);
      if (areaValDisplay) areaValDisplay.textContent = area.toLocaleString('en-IN');

      const effectiveRate = Math.round(currentBaseRate * currentTierMultiplier);
      const totalCost = area * effectiveRate;

      let formattedCost = '';
      if (totalCost >= 10000000) {
        formattedCost = '₹ ' + (totalCost / 10000000).toFixed(2) + ' Cr';
      } else {
        formattedCost = '₹ ' + (totalCost / 100000).toFixed(1) + ' Lakhs';
      }

      if (costText) costText.textContent = formattedCost;
      if (costPerSqftText) costPerSqftText.textContent = 'Estimated rate: ₹' + effectiveRate.toLocaleString('en-IN') + ' per sq.ft';

      let months = '8 – 10 Mos';
      if (area > 15000) {
        months = '16 – 22 Mos';
      } else if (area > 8000) {
        months = '12 – 16 Mos';
      } else if (area > 4000) {
        months = '10 – 13 Mos';
      }
      if (monthsText) monthsText.textContent = months;
    }

    const typeBtns = document.querySelectorAll('.project-type-btn');
    typeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        typeBtns.forEach(b => {
          b.classList.remove('active', 'border-brand-red', 'bg-brand-red/5');
          b.classList.add('border-slate-200', 'bg-white');
        });
        btn.classList.add('active', 'border-brand-red', 'bg-brand-red/5');
        btn.classList.remove('border-slate-200', 'bg-white');
        currentBaseRate = parseInt(btn.getAttribute('data-rate'), 10);
        calculateEstimate();
      });
    });

    const tierBtns = document.querySelectorAll('.tier-btn');
    tierBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tierBtns.forEach(b => {
          b.classList.remove('active', 'border-2', 'border-brand-gold', 'bg-amber-500/10');
          b.classList.add('border-slate-200', 'bg-white');
        });
        btn.classList.add('active', 'border-2', 'border-brand-gold', 'bg-amber-500/10');
        btn.classList.remove('border-slate-200', 'bg-white');
        currentTierMultiplier = parseFloat(btn.getAttribute('data-tier-mult'));
        calculateEstimate();
      });
    });

    if (areaSlider) {
      areaSlider.addEventListener('input', calculateEstimate);
      calculateEstimate();
    }
  }

  /* ==========================================================================
     6. PHONE COPY & INQUIRY FORM HANDLER
     ========================================================================== */
  function initContactHelpers() {
    const copyBtn = document.getElementById('copy-phone-btn');
    const copyText = document.getElementById('copy-phone-text');
    if (copyBtn && copyText) {
      copyBtn.addEventListener('click', function () {
        navigator.clipboard.writeText('+918328168339').then(function () {
          copyText.textContent = 'Copied!';
          setTimeout(function () {
            copyText.textContent = 'Copy';
          }, 2500);
        }).catch(function () {
          alert('Contact: +91 8328168339');
        });
      });
    }

    const form = document.getElementById('construction-inquiry-form');
    const banner = document.getElementById('form-success-banner');
    if (form && banner) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        banner.classList.remove('hidden');
        form.reset();
      });
    }
  }

  // --- INITIALIZE ON DOM READY ---
  window.addEventListener('DOMContentLoaded', () => {
    lockScroll();
    resizeCanvas();
    preloadImages();
    requestAnimationFrame(renderLoop);
    updateUI(1);
    initCostEstimator();
    initContactHelpers();
  });

})();
