const profile = JSON.parse(localStorage.getItem('profile'));
const events = await (await fetch('../data/events.json')).json();

const ranked = events
  .map(e => ({ ...e, score: profile[e.category] ?? 0 }))
  .sort((a, b) => b.score - a.score || new Date(a.date) - new Date(b.date));