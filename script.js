(() => {
  // =========================================================
  // 1. ROYAL DOORS INTRO
  // =========================================================
  const doorOverlay = document.getElementById('door-overlay');
  const tapBtn = document.getElementById('tap-to-open-btn');
  const heroSection = document.getElementById('hero');

  tapBtn.addEventListener('click', () => {
    doorOverlay.classList.add('opened');
    document.body.classList.remove('locked');
    if (heroSection) heroSection.classList.add('hero-revealed');
    startAmbientChimeIfUnmuted();
    setTimeout(() => {
      doorOverlay.style.display = 'none';
    }, 1300);
  });

  // =========================================================
  // 2. AUDIO TOGGLE (Gentle Web Audio Chime)
  // =========================================================
  const audioBtn = document.getElementById('audio-toggle');
  const iconOn = document.getElementById('icon-sound-on');
  const iconOff = document.getElementById('icon-sound-off');

  let audioCtx = null;
  let isMuted = false;
  let musicInterval = null;

  function playGentleNote(freq, duration = 2.2, gainLevel = 0.035) {
    if (!audioCtx || isMuted) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function startAmbientChimeIfUnmuted() {
    if (isMuted || musicInterval) return;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
    let step = 0;
    playGentleNote(scale[0], 2.6, 0.04);
    musicInterval = setInterval(() => {
      if (isMuted) return;
      const note = scale[(step * 2 + (step % 3)) % scale.length];
      playGentleNote(note, 2.4, 0.03);
      step++;
    }, 1800);
  }

  audioBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    iconOn.classList.toggle('hidden', isMuted);
    iconOff.classList.toggle('hidden', !isMuted);
    if (!isMuted) {
      startAmbientChimeIfUnmuted();
    }
  });

  // =========================================================
  // 3. SAVE THE DATE SLOT MACHINE + GOLDEN CONFETTI (18 JAN 2027)
  // =========================================================
  const revealBtn = document.getElementById('reveal-date-btn');
  const saveDateCaption = document.getElementById('save-date-caption');
  const reelDate = document.getElementById('reel-date');
  const reelMonth = document.getElementById('reel-month');
  const reelYear = document.getElementById('reel-year');
  const confettiCanvas = document.getElementById('confetti-canvas');

  let dateRevealed = false;

  function launchConfetti() {
    const ctx = confettiCanvas.getContext('2d');
    const rect = confettiCanvas.parentElement.getBoundingClientRect();
    confettiCanvas.width = rect.width;
    confettiCanvas.height = rect.height;

    const colors = ['#E6C36A', '#D4AF37', '#F4B41A', '#E88B28', '#F6C3CE'];
    const particles = Array.from({ length: 72 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      return {
        x: confettiCanvas.width * (0.25 + Math.random() * 0.5),
        y: confettiCanvas.height * 0.36,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        r: 3 + Math.random() * 4.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        gravity: 0.14,
      };
    });

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha -= 0.011;
        if (p.alpha > 0) {
          alive = true;
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      frame++;
      if (alive && frame < 150) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  revealBtn.addEventListener('click', () => {
    if (dateRevealed) return;
    dateRevealed = true;

    reelDate.style.transitionDelay = '0ms';
    reelMonth.style.transitionDelay = '140ms';
    reelYear.style.transitionDelay = '280ms';

    reelDate.style.transform = 'translateY(-240px)';
    reelMonth.style.transform = 'translateY(-240px)';
    reelYear.style.transform = 'translateY(-240px)';

    setTimeout(() => {
      launchConfetti();
      revealBtn.classList.add('hidden');
      saveDateCaption.classList.remove('hidden');
    }, 1550);
  });

  // =========================================================
  // 4. HORIZONTAL HANGING GALLERY SCROLL SYNC
  // =========================================================
  const galleryOuter = document.getElementById('gallery');
  const galleryTrack = document.getElementById('gallery-track');

  function updateGalleryPosition() {
    if (!galleryOuter || !galleryTrack) return;
    const rect = galleryOuter.getBoundingClientRect();
    const scrollable = galleryOuter.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    const maxShift = Math.max(0, galleryTrack.scrollWidth - window.innerWidth + 80);
    galleryTrack.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;
  }

  window.addEventListener('scroll', updateGalleryPosition, { passive: true });
  window.addEventListener('resize', updateGalleryPosition);
  updateGalleryPosition();

  // =========================================================
  // 5. SCROLL REVEAL OBSERVER
  // =========================================================
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      }
    },
    { threshold: 0.14 }
  );
  revealEls.forEach((el) => observer.observe(el));

  // =========================================================
  // 6. INTERACTIVE MODALS (Instagram, Location, Calendar)
  // =========================================================
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalPrimary = document.getElementById('modal-primary-btn');
  const modalSecondary = document.getElementById('modal-secondary-btn');
  const modalCloseX = document.getElementById('modal-close-x');

  function openModal({ title, desc, primaryText, primaryHref, secondaryText = 'Not now', onPrimary }) {
    modalTitle.textContent = title;
    modalDesc.textContent = desc;
    modalPrimary.textContent = primaryText;
    modalSecondary.textContent = secondaryText;

    if (primaryHref) {
      modalPrimary.href = primaryHref;
      modalPrimary.target = '_blank';
      modalPrimary.onclick = null;
    } else {
      modalPrimary.href = '#';
      modalPrimary.removeAttribute('target');
      modalPrimary.onclick = (e) => {
        e.preventDefault();
        if (onPrimary) onPrimary();
        closeModal();
      };
    }

    modalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
  }

  modalCloseX.addEventListener('click', closeModal);
  modalSecondary.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.getElementById('btn-instagram').addEventListener('click', () => {
    openModal({
      title: 'Follow the Couple',
      desc: "Would you like to open Hani & Vishal's wedding Instagram page?",
      primaryText: 'Open Instagram',
      primaryHref: 'https://www.instagram.com/',
      secondaryText: 'Not now',
    });
  });

  document.getElementById('btn-location').addEventListener('click', () => {
    openModal({
      title: 'Shubh Lagna Venue',
      desc: 'Ganesha Green Party Plot, Koba-Adalaj Road, Gandhinagar — Mon, 18 Jan 2027.',
      primaryText: 'Open in Maps',
      primaryHref: 'https://maps.google.com/?q=Ganesha+Green+Party+Plot+Koba+Adalaj+Road+Gandhinagar',
      secondaryText: 'Close',
    });
  });

  document.getElementById('btn-calendar').addEventListener('click', () => {
    openModal({
      title: 'Save the Date',
      desc: "Add Hani & Vishal's Wedding (15–18 Jan 2027, Ahmedabad & Gandhinagar) to your calendar.",
      primaryText: 'Download .ics',
      onPrimary: () => {
        const ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'BEGIN:VEVENT',
          'DTSTART:20270118T113000Z',
          'DTEND:20270118T171500Z',
          'SUMMARY:Hani & Vishal Wedding (Shubh Vivaah)',
          'LOCATION:Ganesha Green Party Plot, Koba-Adalaj Road, Gandhinagar',
          'DESCRIPTION:With blessings of Shree Umiya Mataji & Shree Ganesh, join us for the wedding of Chi. Hani & Chi. Vishal.',
          'END:VEVENT',
          'END:VCALENDAR',
        ].join('\r\n');
        const blob = new Blob([ics], { type: 'text/calendar' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'Hani-Vishal-Wedding.ics';
        a.click();
      },
      secondaryText: 'Close',
    });
  });

  document.querySelectorAll('.pin-square-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const eventName = btn.dataset.event;
      const venue = btn.dataset.venue;
      openModal({
        title: `${eventName} Venue`,
        desc: `${venue}. Tap below to view directions on Google Maps.`,
        primaryText: 'Open Maps',
        primaryHref: `https://maps.google.com/?q=${encodeURIComponent(venue)}`,
        secondaryText: 'Close',
      });
    });
  });
})();
