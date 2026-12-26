// answers: { [questionId]: индекс выбранного варианта (0, 1 или 2) }
export function computeProfile(answers, data) {
  const profile = {};
  const maxImpactPerQuestion = 2;
  const totalQuestions = data.questions.length;

  for (const cat of Object.keys(data.categories)) {
    let sum = 0;

    for (const q of data.questions) {
      const optionIndex = answers[q.id];
      if (optionIndex === undefined) continue;

      const selectedOption = q.options[optionIndex];
      const w = selectedOption?.weights?.[cat] ?? 0;
      sum += w;
    }

    const maxPossible = maxImpactPerQuestion * totalQuestions;
    const rawScore = maxPossible ? (sum / (2 * maxPossible) + 0.5) : 0.5;
    profile[cat] = Math.max(0, Math.min(1, Number(rawScore.toFixed(4))));
  }

  return profile;
}
