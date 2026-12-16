import { computeProfile } from './profile.js';

const data = await (await fetch('../data/questions.json')).json();
const answers = {};
// ... показ вопросов и запись ответов: answers[q.id] = значение

const profile = computeProfile(answers, data);
localStorage.setItem('profile', JSON.stringify(profile));
window.location.href = '../results/results.html';