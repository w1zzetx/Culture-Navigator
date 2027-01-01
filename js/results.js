const profile = JSON.parse(localStorage.getItem('profile'));
const categories = JSON.parse(localStorage.getItem('categories')) || {
  painting: 'Живопись',
  music: 'Музыка',
  education: 'Образование',
  culture: 'Культура'
};

const city = localStorage.getItem('city') || 'samara';
const CITY_NAMES = {
  samara: 'Самара',
  spb: 'Санкт-Петербург',
  kazan: 'Казань',
  moscow: 'Москва'
};
const cityName = localStorage.getItem('cityName') || CITY_NAMES[city] || 'Самара';

const EVENTS_BY_CITY = {
  samara: '../data/events-samara.json',
  spb: '../data/events-spb.json',
  kazan: '../data/events-kazan.json',
  moscow: '../data/events-moscow.json'
};
const eventsUrl = EVENTS_BY_CITY[city] || EVENTS_BY_CITY.samara;

const CATEGORY_INFO = {
  painting: 'Тебе близок визуальный мир, спокойный темп и внимание к деталям. Выставки живописи, графики и фотографии помогут вдохновиться и увидеть привычные вещи под новым углом. Ниже — подходящие события в городе.',
  music: 'Тебя заряжают живой звук, ритм и энергия сцены. Концерты и музыкальные шоу станут отличным способом перезагрузиться и провести время с эмоциями. Ниже — актуальная подборка мероприятий.',
  education: 'Тебе нравится узнавать истории мест, разбираться в контексте и открывать новое. Авторские экскурсии и лекции превратят прогулку по городу в увлекательное исследование. Ниже — события, которые стоит посетить.',
  culture: 'Тебе важны атмосфера, живые эмоции и сюжеты, разворачивающиеся прямо перед зрителями. Спектакли, балет и культурные постановки подарят яркие впечатления. Ниже — подходящая афиша.'
};

// Стильные векторные заглушки в цветах палитры вместо «фотки»
const CATEGORY_THUMBS = {
  painting: `
    <div class="event-thumb thumb-sage">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
      </svg>
      <span>Выставка</span>
    </div>`,
  music: `
    <div class="event-thumb thumb-blue">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#F5F1DF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
      </svg>
      <span>Концерт</span>
    </div>`,
  education: `
    <div class="event-thumb thumb-sand">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
      <span>Экскурсия</span>
    </div>`,
  culture: `
    <div class="event-thumb thumb-cream">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#0E1B2B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/>
      </svg>
      <span>Сцена</span>
    </div>`
};

const topCategoryTitle = document.getElementById('top-category-title');
const resCityName = document.getElementById('res-city-name');
const categoryDescription = document.getElementById('category-description');
const profilePills = document.getElementById('profile-pills');
const eventsStack = document.getElementById('events-stack');

resCityName.textContent = cityName;

if (!profile) {
  topCategoryTitle.textContent = 'Тест ещё не пройден';
  categoryDescription.textContent = 'Ответь на 5 вопросов, чтобы мы определили твою категорию и собрали подборку мероприятий.';
  eventsStack.innerHTML = `<a href="../test/test.html" class="btn-primary">Перейти к тесту →</a>`;
} else {
  // Находим категорию с максимальным баллом
  const sortedCats = Object.entries(profile).sort((a, b) => b[1] - a[1]);
  const [bestCatKey] = sortedCats[0];
  const bestCatName = categories[bestCatKey] || bestCatKey;

  topCategoryTitle.textContent = `Вам ближе всего: «${bestCatName}»`;
  categoryDescription.textContent = CATEGORY_INFO[bestCatKey] || '';

  // Компактные бейджи с процентами по всем 4 направлениям
  profilePills.innerHTML = sortedCats
    .map(([key, val]) => {
      const pct = Math.round(val * 100);
      const isTop = key === bestCatKey ? 'is-top' : '';
      return `<span class="profile-pill ${isTop}">${categories[key]}: ${pct}%</span>`;
    })
    .join('');

  // Загружаем и сортируем мероприятия выбранного города
  const events = await (await fetch(eventsUrl)).json();

  const ranked = events
    .map(e => ({ ...e, score: profile[e.category] ?? 0 }))
    .sort((a, b) => b.score - a.score || new Date(a.date) - new Date(b.date));

  // Показываем топ-8 наиболее подходящих событий
  ranked.slice(0, 8).forEach(ev => {
    const priceText = ev.price === 0 ? 'Бесплатно' : `${ev.price} ₽`;
    const dateText = new Date(ev.date).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const thumbHtml = CATEGORY_THUMBS[ev.category] || CATEGORY_THUMBS.culture;

    const row = document.createElement('article');
    row.className = 'event-row-card';
    row.innerHTML = `
      <div class="event-row-media">
        ${thumbHtml}
      </div>

      <div class="event-row-info">
        <div class="event-row-tag">${categories[ev.category] || ev.category}</div>
        <h2 class="event-row-title">${ev.name}</h2>
        <p class="event-row-theme">${ev.theme}</p>
        <a href="${ev.link}" target="_blank" rel="noopener noreferrer" class="event-row-link">
          Подробнее на афише →
        </a>
      </div>

      <div class="event-row-meta">
        <div class="event-row-price">${priceText}</div>
        <div class="event-row-date">${dateText}</div>
      </div>
    `;
    eventsStack.appendChild(row);
  });
}
