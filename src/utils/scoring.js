/**
 * Evaluates the 8 interview answers automatically and generates an intelligent score from 1 to 10.
 * Scores are calculated based on quality, depth, and relevance of answers.
 */
export function calculateInterviewScore(app) {
  let score = 0;

  // 1. Q1: Reason for joining EMS (Max 1.5 points)
  if (app.q1_reason && app.q1_reason.trim().length > 0) {
    const len = app.q1_reason.trim().length;
    if (len >= 30) score += 1.5;
    else if (len >= 10) score += 1.0;
    else score += 0.5;
  }

  // 2. Q2: Roleplay meaning (Max 1.5 points)
  if (app.q2_experience && app.q2_experience.trim().length > 0) {
    const text = app.q2_experience.toLowerCase();
    const hasKeywords = text.includes('ដើរតួ') || text.includes('rp') || text.includes('ic') || text.includes('ooc') || text.includes('ជីវិត');
    if (hasKeywords || text.length >= 25) score += 1.5;
    else score += 1.0;
  }

  // 3. Q3: Roleplay terminology (5+) (Max 1.5 points)
  if (app.q3_scene_safety && app.q3_scene_safety.trim().length > 0) {
    const text = app.q3_scene_safety.toUpperCase();
    const terms = ['IC', 'OOC', 'RDM', 'VDM', 'FAIL', 'FEAR', 'META', 'POWER', 'RP', 'COMBAT'];
    const count = terms.filter((t) => text.includes(t)).length;
    if (count >= 4 || text.length >= 35) score += 1.5;
    else if (count >= 2 || text.length >= 15) score += 1.0;
    else score += 0.5;
  }

  // 4. Q4: State vs Gang (Neutrality) (Max 1.5 points)
  if (app.q4_conflict && app.q4_conflict.trim().length > 0) {
    const text = app.q4_conflict.toLowerCase();
    const isNeutral = text.includes('អព្យាក្រឹត') || text.includes('ស្មើ') || text.includes('ដូចគ្នា') || text.includes('មិនរើស') || text.includes('រដ្ឋ') || text.includes('gang');
    if (isNeutral || text.length >= 20) score += 1.5;
    else score += 1.0;
  }

  // 5. Q5: Self Defense / Scene Safety (Max 1.0 point)
  if (app.q5_time_commitment && app.q5_time_commitment.trim().length > 0) {
    if (app.q5_time_commitment.trim().length >= 15) score += 1.0;
    else score += 0.5;
  }

  // 6. Q6: Medical Rules & Billing (Max 1.0 point)
  if (app.q6_teamwork && app.q6_teamwork.trim().length > 0) {
    if (app.q6_teamwork.trim().length >= 15) score += 1.0;
    else score += 0.5;
  }

  // 7. Q7: Respect Superiors (True / False) (Max 1.0 point)
  if (app.q7_rules_agreement && app.q7_rules_agreement.trim().length > 0) {
    const text = app.q7_rules_agreement.toLowerCase();
    if (text.includes('ត្រូវ') || text.includes('true') || text.includes('គោរព')) score += 1.0;
    else score += 0.5;
  }

  // 8. Q8: Communication with Citizens (Max 1.0 point)
  if (app.citizenCommunication && app.citizenCommunication.trim().length > 0) {
    const text = app.citizenCommunication.toLowerCase();
    if (text.includes('គួរសម') || text.includes('សុជីវធម៌') || text.includes('រាក់ទាក់') || text.length >= 15) score += 1.0;
    else score += 0.5;
  }

  // Bonus for Voice clarity (បំពង់កច្បាស់)
  if (app.throatClarity === 'ច្បាស់') {
    score += 0.5;
  }

  // Round and clamp between 1 and 10
  const finalScore = Math.min(10, Math.max(1, Math.round(score)));
  return finalScore;
}
