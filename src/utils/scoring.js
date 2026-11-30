/**
 * Real Live Interview Scoring System (0 to 10)
 * Evaluates each answer dynamically in real-time as the user types.
 *
 * Total Score = 10 points:
 *  - Q1: Reason for joining EMS (Max 1.5 pts)
 *  - Q2: Roleplay meaning (Max 1.5 pts)
 *  - Q3: Roleplay terminology 5+ (Max 1.5 pts)
 *  - Q4: State vs Gang neutrality (Max 1.5 pts)
 *  - Q5: Self defense / Scene safety (Max 1.0 pt)
 *  - Q6: Medical Rules & Billing 3 pts (Max 1.0 pt)
 *  - Q7: Respect superiors True/False (Max 1.0 pt)
 *  - Q8: Communication with citizens (Max 1.0 pt)
 *
 * Returns: { total: number, breakdown: object, percentage: number }
 */
export function evaluateRealInterviewScore(form) {
  let score = 0;
  const breakdown = {};

  // Q1: Reason (Max 1.5)
  const q1 = (form.q1_reason || '').trim();
  if (!q1) {
    breakdown.q1 = 0;
  } else if (q1.length >= 40) {
    breakdown.q1 = 1.5;
  } else if (q1.length >= 15) {
    breakdown.q1 = 1.0;
  } else {
    breakdown.q1 = 0.5;
  }
  score += breakdown.q1;

  // Q2: Roleplay Meaning (Max 1.5)
  const q2 = (form.q2_experience || '').trim().toLowerCase();
  if (!q2) {
    breakdown.q2 = 0;
  } else {
    const hasKeywords =
      q2.includes('ដើរតួ') ||
      q2.includes('rp') ||
      q2.includes('ic') ||
      q2.includes('ooc') ||
      q2.includes('roleplay') ||
      q2.includes('ជីវិត');
    if (hasKeywords && q2.length >= 20) {
      breakdown.q2 = 1.5;
    } else if (hasKeywords || q2.length >= 15) {
      breakdown.q2 = 1.0;
    } else {
      breakdown.q2 = 0.5;
    }
  }
  score += breakdown.q2;

  // Q3: Terminology (Max 1.5)
  const q3 = (form.q3_scene_safety || '').trim().toUpperCase();
  if (!q3) {
    breakdown.q3 = 0;
  } else {
    const terms = ['IC', 'OOC', 'RDM', 'VDM', 'FAIL', 'FEAR', 'META', 'POWER', 'COMBAT', 'RP'];
    const matches = terms.filter((t) => q3.includes(t)).length;
    if (matches >= 4 || q3.length >= 40) {
      breakdown.q3 = 1.5;
    } else if (matches >= 2 || q3.length >= 20) {
      breakdown.q3 = 1.0;
    } else {
      breakdown.q3 = 0.5;
    }
  }
  score += breakdown.q3;

  // Q4: State vs Gang (Max 1.5)
  const q4 = (form.q4_conflict || '').trim().toLowerCase();
  if (!q4) {
    breakdown.q4 = 0;
  } else {
    const isNeutral =
      q4.includes('អព្យាក្រឹត') ||
      q4.includes('ស្មើ') ||
      q4.includes('ដូចគ្នា') ||
      q4.includes('មិនរើស') ||
      q4.includes('ជួយ') ||
      q4.includes('រដ្ឋ') ||
      q4.includes('gang');
    if (isNeutral && q4.length >= 20) {
      breakdown.q4 = 1.5;
    } else if (isNeutral || q4.length >= 10) {
      breakdown.q4 = 1.0;
    } else {
      breakdown.q4 = 0.5;
    }
  }
  score += breakdown.q4;

  // Q5: Scene safety / Self Defense (Max 1.0)
  const q5 = (form.q5_time_commitment || '').trim();
  if (!q5) {
    breakdown.q5 = 0;
  } else if (q5.length >= 25) {
    breakdown.q5 = 1.0;
  } else if (q5.length >= 10) {
    breakdown.q5 = 0.5;
  } else {
    breakdown.q5 = 0.25;
  }
  score += breakdown.q5;

  // Q6: Medical Rules & Billing (Max 1.0)
  const q6 = (form.q6_teamwork || '').trim();
  if (!q6) {
    breakdown.q6 = 0;
  } else if (q6.length >= 25) {
    breakdown.q6 = 1.0;
  } else if (q6.length >= 10) {
    breakdown.q6 = 0.5;
  } else {
    breakdown.q6 = 0.25;
  }
  score += breakdown.q6;

  // Q7: Respect Superiors (Max 1.0)
  const q7 = (form.q7_rules_agreement || '').trim().toLowerCase();
  if (!q7) {
    breakdown.q7 = 0;
  } else if (q7.includes('ត្រូវ') || q7.includes('true') || q7.includes('គោរព')) {
    breakdown.q7 = q7.length >= 15 ? 1.0 : 0.75;
  } else {
    breakdown.q7 = 0.5;
  }
  score += breakdown.q7;

  // Q8: Citizen Communication (Max 1.0)
  const q8 = (form.citizenCommunication || '').trim().toLowerCase();
  if (!q8) {
    breakdown.q8 = 0;
  } else {
    const isPolite =
      q8.includes('គួរសម') ||
      q8.includes('សុជីវធម៌') ||
      q8.includes('រាក់ទាក់') ||
      q8.includes('គោរព') ||
      q8.includes('ល្អ');
    if (isPolite && q8.length >= 20) {
      breakdown.q8 = 1.0;
    } else if (isPolite || q8.length >= 10) {
      breakdown.q8 = 0.5;
    } else {
      breakdown.q8 = 0.25;
    }
  }
  score += breakdown.q8;

  // Format to 1 decimal place or rounded whole number (0 to 10)
  const rounded = Math.min(10, Math.max(0, Math.round(score * 10) / 10));
  const intScore = Math.min(10, Math.max(0, Math.round(rounded)));

  return {
    raw: rounded,
    score: intScore, // integer 0 to 10
    display: `${intScore} / 10`,
    breakdown,
  };
}
