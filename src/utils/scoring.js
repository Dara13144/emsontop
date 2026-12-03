/**
 * Dynamic Interview Questions scoring based on Radio Selection:
 *  - 'ត្រូវ' : full weight per question (total = 10 points across active questions)
 *  - 'ពាក់កណ្តាល' : half weight per question
 *  - 'ខុស' : 0 points
 */
export function calculateRadioInterviewScore(answersOrForm, questions = null) {
  const values = Array.isArray(questions) && questions.length > 0
    ? questions
        .filter((q) => q.enabled !== false)
        .map((q) => answersOrForm?.[q.id] ?? answersOrForm?.answers?.[q.id] ?? '')
    : [
        answersOrForm?.q1_reason,
        answersOrForm?.q2_experience,
        answersOrForm?.q3_scene_safety,
        answersOrForm?.q4_conflict,
        answersOrForm?.q5_time_commitment,
        answersOrForm?.q6_teamwork,
        answersOrForm?.q7_rules_agreement,
        answersOrForm?.citizenCommunication,
      ];

  const count = values.length;
  if (count === 0) {
    return { raw: 0, score: 0, display: '0 / 10' };
  }

  const pointsPerQuestion = 10 / count;
  let total = 0;

  values.forEach((val) => {
    if (val === 'ត្រូវ') {
      total += pointsPerQuestion;
    } else if (val === 'ពាក់កណ្តាល') {
      total += pointsPerQuestion / 2;
    }
  });

  const rounded = Math.min(10, Math.max(0, Math.round(total * 10) / 10));
  const intScore = Math.min(10, Math.max(0, Math.round(rounded)));

  return {
    raw: rounded,
    score: intScore,
    display: `${intScore} / 10`,
  };
}

export function parseNumericScore(scoreVal) {
  if (typeof scoreVal === 'number') return scoreVal;
  const match = String(scoreVal || '').match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : 0;
}

/**
 * Returns 0 to 3 stars (⭐ to ⭐⭐⭐) representing CV quality.
 * Good CVs (score >= 8 or status PASSED, or manually rated 3) receive ⭐⭐⭐.
 */
export function getCvStarCount(app) {
  if (app?.cvStars !== undefined && app?.cvStars !== null && app?.cvStars !== '') {
    const manual = Number(app.cvStars);
    if (!Number.isNaN(manual)) {
      return Math.min(3, Math.max(0, Math.round(manual)));
    }
  }

  if (app?.status === 'PASSED') return 3;
  const numScore = parseNumericScore(app?.interviewScore);
  if (numScore >= 8) return 3;
  if (numScore >= 5) return 2;
  if (numScore >= 1) return 1;
  return 0;
}

export function formatCvStars(count) {
  const safe = Math.min(3, Math.max(0, Number(count) || 0));
  return safe > 0 ? '⭐'.repeat(safe) : '';
}
