document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // INITIALIZE LUCIDE ICONS
  // ==========================================================================
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ==========================================================================
  // THEME SWITCHER
  // ==========================================================================
  const themeToggle = document.getElementById('theme-toggle');
  const toggleLabel = document.getElementById('toggle-label');
  const body = document.body;

  // Load saved theme or default to Slate
  const savedTheme = localStorage.getItem('portfolio-theme') || 'theme-dark';
  applyTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = body.classList.contains('theme-dark') ? 'theme-dark' : 'theme-light';
    const newTheme = currentTheme === 'theme-dark' ? 'theme-light' : 'theme-dark';
    applyTheme(newTheme);
  });

  function applyTheme(theme) {
    if (theme === 'theme-light') {
      body.classList.remove('theme-dark');
      body.classList.add('theme-light');
      toggleLabel.textContent = 'VANILLA';
    } else {
      body.classList.remove('theme-light');
      body.classList.add('theme-dark');
      toggleLabel.textContent = 'STEEL';
    }
    localStorage.setItem('portfolio-theme', theme);
  }

  // ==========================================================================
  // PROJECT FILTERING
  // ==========================================================================
  const filterTabs = document.querySelectorAll('.filter-tab');
  const projectCards = document.querySelectorAll('.project-card');

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Set active tab
      filterTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filterValue = tab.getAttribute('data-filter');

      projectCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        
        if (filterValue === 'all' || cardCategory === filterValue) {
          // Animate in
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0) scale(1)';
          }, 50);
        } else {
          // Animate out
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px) scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300); // match CSS transition speeds
        }
      });
    });
  });

  // Ensure card layout transitions are smooth
  projectCards.forEach(card => {
    card.style.transition = 'opacity 0.3s ease, transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease';
  });

  // ==========================================================================
  // SCROLL-TRIGGERED REVEAL ANIMATIONS
  // ==========================================================================
  const revealElements = document.querySelectorAll('.animate-reveal');
  
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          observer.unobserve(entry.target); // Reveal once
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px' // triggers slightly before elements enter screen
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback for older browsers
    revealElements.forEach(element => {
      element.classList.add('active');
    });
  }

  // ==========================================================================
  // CONTACT FORM VALIDATION & SIMULATION
  // ==========================================================================
  const contactForm = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      let isValid = true;

      // Reset validation states
      resetInputState(nameInput);
      resetInputState(emailInput);
      resetInputState(messageInput);
      formFeedback.style.display = 'none';
      formFeedback.className = 'form-feedback';

      // 1. Name Validation
      if (!nameInput.value.trim()) {
        showInputError(nameInput);
        isValid = false;
      }

      // 2. Email Validation
      if (!emailInput.value.trim() || !isValidEmail(emailInput.value)) {
        showInputError(emailInput);
        isValid = false;
      }

      // 3. Message Validation
      if (!messageInput.value.trim()) {
        showInputError(messageInput);
        isValid = false;
      }

      if (isValid) {
        const submitBtn = contactForm.querySelector('.form-submit-btn');
        const submitText = submitBtn.querySelector('span');
        const originalText = submitText.textContent;
        
        submitBtn.disabled = true;
        submitText.textContent = 'Sending...';
        formFeedback.textContent = 'Sending your message...';
        formFeedback.className = 'form-feedback info';
        formFeedback.style.display = 'block';

        fetch("https://formsubmit.co/ajax/udaykarthik1204@gmail.com", {
          method: "POST",
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({
            name: nameInput.value,
            email: emailInput.value,
            message: messageInput.value,
            _subject: `New Portfolio Message from ${nameInput.value}`,
            _captcha: "false"
          })
        })
        .then(response => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          return response.json();
        })
        .then(data => {
          formFeedback.textContent = 'Thank you! Your message has been sent successfully.';
          formFeedback.className = 'form-feedback success';
          contactForm.reset();
        })
        .catch(error => {
          console.error('Error sending message:', error);
          formFeedback.textContent = 'Something went wrong. Please try again later.';
          formFeedback.className = 'form-feedback error';
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitText.textContent = originalText;
        });
      }
    });

    // Real-time error clearing
    [nameInput, emailInput, messageInput].forEach(input => {
      input.addEventListener('input', () => {
        if (input.value.trim()) {
          resetInputState(input);
        }
      });
    });
  }

  function showInputError(input) {
    const parent = input.parentElement;
    parent.classList.add('invalid');
    const errorMsg = parent.querySelector('.error-msg');
    if (errorMsg) errorMsg.style.display = 'block';
  }

  function resetInputState(input) {
    const parent = input.parentElement;
    parent.classList.remove('invalid');
    const errorMsg = parent.querySelector('.error-msg');
    if (errorMsg) errorMsg.style.display = 'none';
  }

  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // ==========================================================================
  // CUSTOM CURSOR TRACKING WITH LAG INERTIA
  // ==========================================================================
  const cursor = document.getElementById('custom-cursor');
  const cursorGlow = document.getElementById('custom-cursor-glow');

  if (cursor && cursorGlow) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let glowX = mouseX;
    let glowY = mouseY;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      // Position center dot instantly
      cursor.style.left = `${mouseX}px`;
      cursor.style.top = `${mouseY}px`;
    });

    // Frame update loop for lag inertia glow
    const updateCursorGlow = () => {
      const easeFactor = 0.15; // lower value = more drag
      glowX += (mouseX - glowX) * easeFactor;
      glowY += (mouseY - glowY) * easeFactor;

      cursorGlow.style.left = `${glowX}px`;
      cursorGlow.style.top = `${glowY}px`;

      requestAnimationFrame(updateCursorGlow);
    };
    updateCursorGlow();

    // Hover scale expansions on interactive elements
    const interactives = document.querySelectorAll('a, button, .project-card, .tech-tag, .timeline-item, .editorial-portrait, .theme-toggle, .filter-tab');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.style.width = '12px';
        cursor.style.height = '12px';
        cursor.style.backgroundColor = 'var(--text-color)';
        
        cursorGlow.style.width = '64px';
        cursorGlow.style.height = '64px';
        cursorGlow.style.borderColor = 'var(--text-color)';
        cursorGlow.style.backgroundColor = 'rgba(var(--accent-rgb), 0.08)';
      });

      el.addEventListener('mouseleave', () => {
        cursor.style.width = '8px';
        cursor.style.height = '8px';
        cursor.style.backgroundColor = 'var(--accent-color)';
        
        cursorGlow.style.width = '40px';
        cursorGlow.style.height = '40px';
        cursorGlow.style.borderColor = 'var(--accent-color)';
        cursorGlow.style.backgroundColor = 'rgba(var(--accent-rgb), 0.03)';
      });
    });
  }

  // ==========================================================================
  // PARALLAX BACKGROUND TYPOGRAPHY
  // ==========================================================================
  const bgText = document.getElementById('hero-bg-text');
  if (bgText) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      // Slower scroll translation
      bgText.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.35}px))`;
    });
  }
});

/* ==========================================================================
   MOTION LAYER
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Split hero name into letters
  const name = document.querySelector('.hero-intro-name');
  if (name && !name.dataset.split) {
    const text = name.textContent;
    name.dataset.split = '1';
    name.setAttribute('aria-label', text);
    name.textContent = '';
    [...text].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'char' + (c === ' ' ? ' space' : '');
      s.style.setProperty('--i', i);
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? ' ' : c;
      name.appendChild(s);
    });
  }

  // Stagger indices
  document.querySelectorAll('.stagger').forEach(g => {
    [...g.children].forEach((c, i) => c.style.setProperty('--i', i));
  });

  // Scroll: progress bar, timeline spine, active nav link
  const bar = document.getElementById('scroll-progress');
  const timeline = document.querySelector('.timeline');
  const items = [...document.querySelectorAll('.timeline-item')];
  const links = [...document.querySelectorAll('.nav-link')];
  const sections = links.map(l => document.querySelector(l.getAttribute('href')));
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      timeline.style.setProperty('--tl', p.toFixed(3));
      items.forEach(it => it.classList.toggle('reached', it.getBoundingClientRect().top < innerHeight * 0.6));
    }
    let cur = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((l, i) => l.classList.toggle('is-active', i === cur));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (reduce) return;

  // Hero pointer depth
  const hero = document.getElementById('hero');
  if (hero && fine) {
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
  }

  if (!fine) return;

  // Card spotlight
  document.querySelectorAll('.project-card, .certificate-card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Magnetic buttons
  document.querySelectorAll('.editorial-social-link, .btn, .filter-tab, .social-link').forEach(b => {
    b.classList.add('magnetic');
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
});
