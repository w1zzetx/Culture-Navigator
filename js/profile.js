// answers: { [questionId]: число от -2 до 2 }
export function computeProfile(answers, data) {
  const profile = {};
  for (const cat of Object.keys(data.categories)) {
    let sum = 0, wSum = 0;
    for (const q of data.questions) {
      const w = q.weights[cat];
      if (!w) continue;
      sum += (answers[q.id] ?? 0) * w;
      wSum += w;
    }
    profile[cat] = wSum ? (sum / (2 * wSum) + 1) / 2 : 0.5;
  }
  return profile;
}