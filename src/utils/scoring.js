/**
 * Interview Questions 1 to 8 scoring based on Radio Selection:
 *  - 'ត្រូវ' : 1.25 points (8 * 1.25 = 10 points total)
 *  - 'ពាក់កណ្តាល' : 0.625 points
 *  - 'ខុស' : 0 points
 */
export function calculateRadioInterviewScore(form) {
  const questions = [
    form.q1_reason,
    form.q2_experience,
    form.q3_scene_safety,
    form.q4_conflict,
    form.q5_time_commitment,
    form.q6_teamwork,
    form.q7_rules_agreement,
    form.citizenCommunication,
  ];

  let total = 0;
  questions.forEach((val) => {
    if (val === 'ត្រូវ') {
      total += 1.25;
    } else if (val === 'ពាក់កណ្តាល') {
      total += 0.625;
    }
    // 'ខុស' or empty = 0
  });

  const rounded = Math.min(10, Math.max(0, Math.round(total * 10) / 10));
  const intScore = Math.min(10, Math.max(0, Math.round(rounded)));

  return {
    raw: rounded,
    score: intScore,
    display: `${intScore} / 10`,
  };
}
