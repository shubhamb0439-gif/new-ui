export function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
      }
    });
  }, observerOptions);

  document.querySelectorAll('[data-animate]').forEach(el => {
    observer.observe(el);
  });
}

export function createRippleEffect(element) {
  element.addEventListener('click', function(e) {
    const ripple = document.createElement('span');
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple-effect');

    this.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });
}

export function animateNumber(element, target, duration = 1000) {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      element.textContent = Math.round(target);
      clearInterval(timer);
    } else {
      element.textContent = Math.round(current);
    }
  }, 16);
}

export function createParticleExplosion(x, y, color = '#00ffff') {
  const container = document.body;
  const particleCount = 20;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle-explosion';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.background = color;

    const angle = (Math.PI * 2 * i) / particleCount;
    const velocity = 100 + Math.random() * 100;
    const tx = Math.cos(angle) * velocity;
    const ty = Math.sin(angle) * velocity;

    particle.style.setProperty('--tx', tx + 'px');
    particle.style.setProperty('--ty', ty + 'px');

    container.appendChild(particle);

    setTimeout(() => particle.remove(), 1000);
  }
}

export function initHoverGlow() {
  document.querySelectorAll('[data-glow]').forEach(element => {
    element.addEventListener('mousemove', (e) => {
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      element.style.setProperty('--mouse-x', x + 'px');
      element.style.setProperty('--mouse-y', y + 'px');
    });
  });
}

export function typeWriter(element, text, speed = 50) {
  let i = 0;
  element.textContent = '';

  function type() {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  }

  type();
}

export function createLoadingBar(container, duration = 2000) {
  const bar = document.createElement('div');
  bar.className = 'loading-bar';
  container.appendChild(bar);

  setTimeout(() => {
    bar.remove();
  }, duration);

  return bar;
}

export class CounterAnimation {
  constructor(element, options = {}) {
    this.element = element;
    this.target = options.target || 0;
    this.duration = options.duration || 1000;
    this.decimals = options.decimals || 0;
    this.prefix = options.prefix || '';
    this.suffix = options.suffix || '';
    this.current = 0;
  }

  start() {
    const startTime = performance.now();
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / this.duration, 1);

      this.current = this.easeOutQuart(progress) * this.target;

      this.element.textContent =
        this.prefix +
        this.current.toFixed(this.decimals) +
        this.suffix;

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  easeOutQuart(x) {
    return 1 - Math.pow(1 - x, 4);
  }
}

export function initPageTransitions() {
  document.querySelectorAll('a[data-transition]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');

      document.body.classList.add('page-exit');

      setTimeout(() => {
        window.location.href = href;
      }, 500);
    });
  });
}

const style = document.createElement('style');
style.textContent = `
  [data-animate] {
    opacity: 0;
    transform: translateY(30px);
    transition: opacity 0.6s, transform 0.6s;
  }

  [data-animate].animate-in {
    opacity: 1;
    transform: translateY(0);
  }

  .ripple-effect {
    position: absolute;
    border-radius: 50%;
    background: rgba(0, 255, 255, 0.5);
    transform: scale(0);
    animation: ripple-animation 0.6s ease-out;
    pointer-events: none;
  }

  @keyframes ripple-animation {
    to {
      transform: scale(2);
      opacity: 0;
    }
  }

  .particle-explosion {
    position: fixed;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    pointer-events: none;
    animation: particle-fly 1s ease-out forwards;
    box-shadow: 0 0 10px currentColor;
    z-index: 9999;
  }

  @keyframes particle-fly {
    to {
      transform: translate(var(--tx), var(--ty));
      opacity: 0;
    }
  }

  [data-glow] {
    position: relative;
  }

  [data-glow]::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: inherit;
    background: radial-gradient(
      circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
      rgba(0, 255, 255, 0.2),
      transparent 40%
    );
    opacity: 0;
    transition: opacity 0.3s;
    pointer-events: none;
  }

  [data-glow]:hover::before {
    opacity: 1;
  }

  body.page-exit {
    animation: fadeOut 0.5s forwards;
  }

  @keyframes fadeOut {
    to {
      opacity: 0;
      transform: scale(0.95);
    }
  }
`;
document.head.appendChild(style);
