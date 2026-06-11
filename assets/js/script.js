/* script.js — интерактивность МолодойТренер */

document.addEventListener('DOMContentLoaded', () => {

  /* ---- Sticky header ---- */
  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('header--scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---- Мобильное меню ---- */
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const menuClose = document.querySelector('.mobile-menu__close');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }
  if (menuClose && mobileMenu) {
    menuClose.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  }

  /* Закрыть меню при клике на ссылку */
  document.querySelectorAll('.mobile-menu__link').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu && mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ---- Active nav ---- */
  const currentPath = window.location.pathname.replace(/\/$/, '');
  document.querySelectorAll('.nav__link, .mobile-menu__link').forEach(link => {
    const linkPath = link.getAttribute('href').replace(/\/$/, '');
    if (
      linkPath === currentPath ||
      (currentPath === '' && linkPath === 'index.html') ||
      (currentPath.endsWith('index.html') && linkPath === '') ||
      currentPath === '/' && linkPath === 'index.html'
    ) {
      link.classList.add('active');
    }
  });

  /* ---- Форма обратной связи ---- */
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.textContent = '✓ Заявка отправлена!';
      btn.style.background = '#00a855';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.disabled = false;
        form.reset();
      }, 3500);
    });
  }

  /* ---- Scroll reveal ---- */
  const reveals = document.querySelectorAll('[data-reveal]');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(el => observer.observe(el));
  }

});

/* ---- Калькулятор: темп/время ---- */
function calcPace() {
  const dist = parseFloat(document.getElementById('dist').value);
  const minStr = document.getElementById('tmin').value;
  const secStr = document.getElementById('tsec').value;
  const mins = parseFloat(minStr) || 0;
  const secs = parseFloat(secStr) || 0;
  const totalSec = mins * 60 + secs;

  const resultEl = document.getElementById('pace-result');
  if (!resultEl) return;

  if (!dist || totalSec <= 0) {
    resultEl.innerHTML = '<div class="calc-result__value">—</div><div class="calc-result__label">Заполни поля</div>';
    return;
  }

  const paceSecPer100 = (totalSec / dist) * 100;
  const paceMin = Math.floor(paceSecPer100 / 60);
  const paceSec = Math.round(paceSecPer100 % 60);
  resultEl.innerHTML = `<div class="calc-result__value">${paceMin}:${String(paceSec).padStart(2,'0')}</div><div class="calc-result__label">мин/100м</div>`;
}

function calcTime() {
  const dist = parseFloat(document.getElementById('dist2').value);
  const paceStr = document.getElementById('pace').value;
  const resultEl = document.getElementById('time-result');
  if (!resultEl) return;

  if (!dist || !paceStr) {
    resultEl.innerHTML = '<div class="calc-result__value">—</div><div class="calc-result__label">Заполни поля</div>';
    return;
  }
  const parts = paceStr.split(':');
  const paceMin = parseInt(parts[0]) || 0;
  const paceSec = parseInt(parts[1]) || 0;
  const paceTotalSec = paceMin * 60 + paceSec;
  const timeSec = (dist / 100) * paceTotalSec;
  const h = Math.floor(timeSec / 3600);
  const m = Math.floor((timeSec % 3600) / 60);
  const s = Math.round(timeSec % 60);
  const display = h > 0 ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${m}:${String(s).padStart(2,'0')}`;
  resultEl.innerHTML = `<div class="calc-result__value">${display}</div><div class="calc-result__label">${h > 0 ? 'ч:мин:сек' : 'мин:сек'}</div>`;
}

function calcHR() {
  const age = parseInt(document.getElementById('age').value);
  const tbody = document.getElementById('hr-tbody');
  if (!tbody) return;

  if (!age || age < 5 || age > 100) {
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;color:var(--clr-gray)">Введи возраст</td></tr>';
    return;
  }
  const maxHR = 220 - age;
  const zones = [
    { name: 'Зона 1 — Восстановление', color: '#4fc3f7', min: 0.5, max: 0.6 },
    { name: 'Зона 2 — Аэробная база', color: '#00e676', min: 0.6, max: 0.7 },
    { name: 'Зона 3 — Аэробная', color: '#ffee58', min: 0.7, max: 0.8 },
    { name: 'Зона 4 — Анаэробный порог', color: '#ffa726', min: 0.8, max: 0.9 },
    { name: 'Зона 5 — Максимальная', color: '#ef5350', min: 0.9, max: 1.0 },
  ];
  tbody.innerHTML = zones.map(z => `
    <tr>
      <td><span class="zone-color" style="background:${z.color}"></span>${z.name}</td>
      <td>${Math.round(maxHR * z.min)}–${Math.round(maxHR * z.max)}</td>
      <td style="color:var(--clr-gray)">${Math.round(z.min*100)}–${Math.round(z.max*100)}%</td>
    </tr>`).join('');
}
