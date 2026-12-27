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
  // 2. AUDIO TOGGLE (Background Music from assets/bg-music.mp3)
  // =========================================================
  const audioBtn = document.getElementById('audio-toggle');
  const iconOn = document.getElementById('icon-sound-on');
  const iconOff = document.getElementById('icon-sound-off');

  const bgAudio = new Audio('assets/bg-music.mp3');
  bgAudio.loop = true;
  bgAudio.volume = 0.65;
  bgAudio.preload = 'auto';

  let isMuted = false;

  function startAmbientChimeIfUnmuted() {
    if (isMuted) return;
    bgAudio.play().catch(() => {});
  }

  audioBtn.addEventListener('click', () => {
    isMuted = !isMuted;
    iconOn.classList.toggle('hidden', isMuted);
    iconOff.classList.toggle('hidden', !isMuted);
    if (isMuted) {
      bgAudio.pause();
    } else {
      bgAudio.play().catch(() => {});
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

  if (revealBtn) {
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
  }

  // =========================================================
  // 4. GALLERY (Static Vertical Scroll)
  // =========================================================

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
