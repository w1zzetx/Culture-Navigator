import { computeProfile } from './profile.js';

const ICONS = {
  user: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  users: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  eye: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  music: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`,
  hand: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>`,
  clock: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  image: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  sparkle: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg>`
};

const data = await (await fetch('../data/questions.json')).json();
const answers = {};
let currentIndex = 0;

const stepCounterEl = document.getElementById('step-counter');
const segmentsEl = document.getElementById('progress-segments');
const stepsNavEl = document.getElementById('steps-nav');
const metaEl = document.getElementById('question-meta');
const titleEl = document.getElementById('question-title');
const subtitleEl = document.getElementById('question-subtitle');
const optionsListEl = document.getElementById('options-list');
const prevBtn = document.getElementById('prev-btn');

function render() {
  const total = data.questions.length;
  const q = data.questions[currentIndex];
  const paddedTotal = String(total).padStart(2, '0');

  // Заголовок шага слева
  stepCounterEl.textContent = `Шаг ${q.step} / ${paddedTotal}`;

  // Полоски прогресса
  segmentsEl.innerHTML = data.questions
    .map((_, idx) => `<span class="progress-seg ${idx <= currentIndex ? 'is-done' : ''}"></span>`)
    .join('');

  // Список шагов 01..05 слева
  stepsNavEl.innerHTML = data.questions
    .map((item, idx) => {
      const stateClass = idx === currentIndex ? 'is-active' : idx < currentIndex ? 'is-passed' : '';
      return `
        <li class="step-item ${stateClass}">
          <span class="step-badge">${item.step}</span>
          <span class="step-name">${item.shortTitle}</span>
        </li>
      `;
    })
    .join('');

  // Правая карточка
  metaEl.textContent = `ВОПРОС ${q.step} / ${q.tag}`;
  titleEl.textContent = q.title;
  subtitleEl.textContent = q.subtitle;

  optionsListEl.innerHTML = '';
  q.options.forEach((opt, optIdx) => {
    const isSelected = answers[q.id] === optIdx;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `option-card ${isSelected ? 'is-selected' : ''}`;
    btn.innerHTML = `
      <div class="option-icon">${ICONS[opt.icon] || ICONS.sparkle}</div>
      <div class="option-text">
        <div class="option-title">${opt.title}</div>
        <div class="option-sub">${opt.subtitle}</div>
      </div>
      <span class="option-arrow">→</span>
    `;

    btn.addEventListener('click', () => {
      answers[q.id] = optIdx;

      if (currentIndex < total - 1) {
        currentIndex++;
        render();
      } else {
        const profile = computeProfile(answers, data);
        localStorage.setItem('profile', JSON.stringify(profile));
        localStorage.setItem('categories', JSON.stringify(data.categories));
        window.location.href = '../results/results.html';
      }
    });

    optionsListEl.appendChild(btn);
  });
}

prevBtn.addEventListener('click', () => {
  if (currentIndex > 0) {
    currentIndex--;
    render();
  } else {
    window.location.href = '../city/city.html';
  }
});

render();
