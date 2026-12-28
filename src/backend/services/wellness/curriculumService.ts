// ============================================================
// MITRA AI 2.0 — Controlled 30-Day Wellness Journey Curriculum
// Deterministic, Grounded, Supportive & Non-Judgmental
// ============================================================

export interface DailyCurriculumItem {
  day: number
  phase: 'UNDERSTAND' | 'BREAK PATTERNS' | 'BUILD CONTROL' | 'STRENGTHEN IDENTITY' | 'SUSTAIN'
  title: string
  mission: string
  reflectionPrompt: string
  checkInQuestion: string
  checkInOptions: { label: string; value: string; isPositive: boolean }[]
  milestoneTitle?: string
  milestoneDescription?: string
}

export interface JourneyDefinition {
  journeyType: string
  displayName: string
  icon: string
  tagline: string
  primaryBenefit: string
  curriculum: Record<number, DailyCurriculumItem>
}

// ────────────────────────────────────────────────────────────
// 1. SMOKE-FREE JOURNEY (30 Days)
// ────────────────────────────────────────────────────────────
const SMOKING_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'Your Core Reason',
    mission: 'Identify your personal reason for quitting. Write down why becoming smoke-free matters to you.',
    reflectionPrompt: 'What will becoming smoke-free give back to your life?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: 'Day 1 — First Step 🌱',
    milestoneDescription: 'You took the courageous first step toward cleaner lungs and mental freedom.',
  },
  2: {
    day: 2,
    phase: 'UNDERSTAND',
    title: 'Map Your Triggers',
    mission: 'Notice when the urge to smoke appears (morning coffee, stress, driving, or social breaks).',
    reflectionPrompt: 'Which single situation triggers your strongest urge?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
  },
  3: {
    day: 3,
    phase: 'UNDERSTAND',
    title: 'Peak Craving Hours',
    mission: 'Identify when your cravings are strongest: morning, after food, stress, or boredom.',
    reflectionPrompt: 'What time of day requires the most mindfulness?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: 'Day 3 — Finding Rhythm ✨',
    milestoneDescription: '3 days of continuous awareness. Your body is clearing out carbon monoxide.',
  },
  4: {
    day: 4,
    phase: 'BREAK PATTERNS',
    title: 'The Replacement Action',
    mission: 'Pick one healthy substitute for your most common trigger (e.g. cold water, deep breath, 2-minute walk).',
    reflectionPrompt: 'How did your replacement action feel when the trigger hit?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
  },
  5: {
    day: 5,
    phase: 'BREAK PATTERNS',
    title: 'The 3-Minute Delay Strategy',
    mission: 'When a craving strikes, set a 3-minute timer. Cravings peak and drop naturally.',
    reflectionPrompt: 'Notice how the urge subsided after 3 minutes.',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
  },
  6: {
    day: 6,
    phase: 'BREAK PATTERNS',
    title: 'Notice Without Reacting',
    mission: 'Observe a craving like a wave in the ocean: acknowledge it without acting on it.',
    reflectionPrompt: 'What physical sensations did you notice during the craving?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'First Week Review',
    mission: 'Take 2 minutes to celebrate one full week of progress. Notice changes in your breathing.',
    reflectionPrompt: 'What was your biggest victory this week?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: '7 Days — Building Control 🔥',
    milestoneDescription: 'One full week smoke-free. Physical cravings are decreasing significantly.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two-Week Checkpoint',
    mission: 'Acknowledge 14 days of resilience. Your circulation and lung function are actively healing.',
    reflectionPrompt: 'How has your mindset shifted in these two weeks?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days smoke-free. Nicotine dependence is broken; habits are rewiring.',
  },
  21: {
    day: 21,
    phase: 'STRENGTHEN IDENTITY',
    title: 'Three-Week Milestone',
    mission: '21 days of habit transformation. Your neural connections around smoking have weakened dramatically.',
    reflectionPrompt: 'Look back at Day 1 compared to how you feel right now.',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: '21 Days — Routine Taking Shape 🌱',
    milestoneDescription: '3 weeks of consistency. You have established a solid smoke-free foundation.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30 Days Smoke-Free',
    mission: 'Celebrate 30 days of full freedom. You have rebuilt your habits and health.',
    reflectionPrompt: 'You made this journey worth it. How do you feel looking at Day 30?',
    checkInQuestion: 'Did you stay smoke-free today?',
    checkInOptions: [
      { label: 'Yes, 30 days smoke-free!', value: 'COMPLETED', isPositive: true },
      { label: 'Completed today', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30 Days Smoke-Free 🏆',
    milestoneDescription: 'A month of profound health renewal and mastery. Congratulations on 30 days!',
  },
}

// Generate remaining days for smoking
for (let d = 1; d <= 30; d++) {
  if (!SMOKING_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    SMOKING_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Smoke-Free Habit Anchor`,
      mission: `Practice mindful deep breathing whenever an automatic urge arises. Notice your lungs feeling lighter.`,
      reflectionPrompt: `Remind yourself: you are no longer a smoker.`,
      checkInQuestion: `Did you stay smoke-free today?`,
      checkInOptions: [
        { label: 'Yes, stayed smoke-free', value: 'COMPLETED', isPositive: true },
        { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
        { label: 'Prefer not to answer', value: 'STRUGGLED', isPositive: true },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// 2. FOCUS & SELF-CONTROL JOURNEY (30 Days)
// ────────────────────────────────────────────────────────────
const PORNOGRAPHY_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'Clarify Your Intention',
    mission: 'Define why reclaiming your attention, focus, and energy matters to you.',
    reflectionPrompt: 'What will deeper focus and self-control unlock in your life?',
    checkInQuestion: 'How did you feel about your focus and control today?',
    checkInOptions: [
      { label: 'Stayed on track & focused', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip / setback', value: 'RELAPSED', isPositive: false },
      { label: 'I struggled but managed', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: 'Day 1 — First Step 🌱',
    milestoneDescription: 'You chose intentional focus over automatic digital impulses.',
  },
  3: {
    day: 3,
    phase: 'UNDERSTAND',
    title: 'Spot Emotional Triggers',
    mission: 'Recognize that urges are often masked boredom, loneliness, stress, or fatigue.',
    reflectionPrompt: 'When an urge hits, what underlying emotion are you actually feeling?',
    checkInQuestion: 'How was your focus and self-control today?',
    checkInOptions: [
      { label: 'Stayed on track', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Felt challenging', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: 'Day 3 — Finding Rhythm ✨',
    milestoneDescription: '3 days of conscious awareness and attention mastery.',
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'One Week of Clear Focus',
    mission: 'Celebrate 7 days of intentional attention. Notice improvements in your daily presence.',
    reflectionPrompt: 'How has your mental clarity evolved over these 7 days?',
    checkInQuestion: 'How was your focus and self-control today?',
    checkInOptions: [
      { label: 'Stayed on track', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Felt challenging', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: '7 Days — Building Control 🔥',
    milestoneDescription: 'One full week of self-mastery. Your dopamine pathways are recalibrating.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two-Week Milestone',
    mission: 'Celebrate 14 days of conscious self-mastery and reclaimed dopamine balance.',
    reflectionPrompt: 'Notice the increase in your daily motivation and presence.',
    checkInQuestion: 'How was your focus and self-control today?',
    checkInOptions: [
      { label: 'Stayed on track', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Felt challenging', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days of self-control. Your baseline focus and drive are sharpening.',
  },
  21: {
    day: 21,
    phase: 'STRENGTHEN IDENTITY',
    title: 'Three-Week Milestone',
    mission: '21 days of intentional living. You have transformed an old automatic loop into conscious control.',
    reflectionPrompt: 'How has your sense of self-respect grown?',
    checkInQuestion: 'How was your focus and self-control today?',
    checkInOptions: [
      { label: 'Stayed on track', value: 'COMPLETED', isPositive: true },
      { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
      { label: 'Felt challenging', value: 'STRUGGLED', isPositive: true },
    ],
    milestoneTitle: '21 Days — Routine Taking Shape 🌱',
    milestoneDescription: '3 weeks of steady progress. Self-control is becoming your natural baseline.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30-Day Focus Reset',
    mission: 'Celebrate 30 days of clarity, discipline, and intentional living.',
    reflectionPrompt: 'You have completed 30 days of self-mastery. Congratulations!',
    checkInQuestion: 'How was your focus and self-control today?',
    checkInOptions: [
      { label: 'Completed 30 Days 🏆', value: 'COMPLETED', isPositive: true },
      { label: 'Completed today', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30-Day Focus Reset 🏆',
    milestoneDescription: 'A month of restored clarity, discipline, and emotional presence.',
  },
}

for (let d = 1; d <= 30; d++) {
  if (!PORNOGRAPHY_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    PORNOGRAPHY_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Attention & Presence`,
      mission: `Channel your focus into productive offline activities. Step away from mindless screen browsing.`,
      reflectionPrompt: `Observe your impulses neutrally without acting on them.`,
      checkInQuestion: `How was your focus and self-control today?`,
      checkInOptions: [
        { label: 'Stayed on track', value: 'COMPLETED', isPositive: true },
        { label: 'I had a slip', value: 'RELAPSED', isPositive: false },
        { label: 'Felt challenging', value: 'STRUGGLED', isPositive: true },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// 3. CONSISTENCY & DISCIPLINE (30 Days)
// ────────────────────────────────────────────────────────────
const DISCIPLINE_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'The 5-Minute Commitment',
    mission: 'Choose ONE important task today and work on it for just 5 uninterrupted minutes.',
    reflectionPrompt: 'Starting is the hardest part. How did it feel once you began?',
    checkInQuestion: 'Did you complete today’s focus task?',
    checkInOptions: [
      { label: 'Yes, completed', value: 'COMPLETED', isPositive: true },
      { label: 'Partially done', value: 'STRUGGLED', isPositive: true },
      { label: 'Not today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 1 — First Step 🌱',
    milestoneDescription: 'You took action over hesitation.',
  },
  3: {
    day: 3,
    phase: 'UNDERSTAND',
    title: 'Consistency Over Intensity',
    mission: 'Show up for 10 minutes today. Small daily consistency beats rare bursts of effort.',
    reflectionPrompt: 'Small actions repeated daily create massive outcomes.',
    checkInQuestion: 'Did you complete today’s focus task?',
    checkInOptions: [
      { label: 'Yes, completed', value: 'COMPLETED', isPositive: true },
      { label: 'Partially done', value: 'STRUGGLED', isPositive: true },
      { label: 'Not today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 3 — Finding Rhythm ✨',
    milestoneDescription: '3 continuous days of taking deliberate action.',
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'One Week of Consistency',
    mission: 'Review your 7-day consistency streak. Celebrate your dedication.',
    reflectionPrompt: 'You have proven you can show up every day.',
    checkInQuestion: 'Did you complete today’s focus task?',
    checkInOptions: [
      { label: 'Yes, completed', value: 'COMPLETED', isPositive: true },
      { label: 'Partially done', value: 'STRUGGLED', isPositive: true },
      { label: 'Not today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '7 Days — Building Control 🔥',
    milestoneDescription: '7 continuous days of deliberate discipline.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two-Week Discipline Milestone',
    mission: 'Two full weeks of taking control of your daily agenda.',
    reflectionPrompt: 'How has your self-confidence grown with two weeks of consistency?',
    checkInQuestion: 'Did you complete today’s focus task?',
    checkInOptions: [
      { label: 'Yes, completed', value: 'COMPLETED', isPositive: true },
      { label: 'Partially done', value: 'STRUGGLED', isPositive: true },
      { label: 'Not today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days of unwavering habit building.',
  },
  21: {
    day: 21,
    phase: 'STRENGTHEN IDENTITY',
    title: 'Three-Week Habit Integration',
    mission: '21 days of showing up. Discipline is no longer an effort; it is who you are.',
    reflectionPrompt: 'What once felt difficult is now your daily standard.',
    checkInQuestion: 'Did you complete today’s focus task?',
    checkInOptions: [
      { label: 'Yes, completed', value: 'COMPLETED', isPositive: true },
      { label: 'Partially done', value: 'STRUGGLED', isPositive: true },
      { label: 'Not today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '21 Days — Routine Taking Shape 🌱',
    milestoneDescription: '3 weeks of consistency. You have laid a permanent foundation.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30-Day Consistency Master',
    mission: 'Celebrate 30 continuous days of discipline, action, and personal excellence.',
    reflectionPrompt: 'You have mastered consistency. Keep building your future.',
    checkInQuestion: 'Did you complete today’s focus task?',
    checkInOptions: [
      { label: 'Completed 30 Days 🏆', value: 'COMPLETED', isPositive: true },
      { label: 'Completed today', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30-Day Consistency Champion 🏆',
    milestoneDescription: 'A full month of daily discipline and self-mastery.',
  },
}

for (let d = 1; d <= 30; d++) {
  if (!DISCIPLINE_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    DISCIPLINE_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Focus & Execution`,
      mission: `Complete your primary daily priority task for 15 focused minutes without interruption.`,
      reflectionPrompt: `Notice the quiet momentum that comes from completing your core task.`,
      checkInQuestion: `Did you complete today’s focus task?`,
      checkInOptions: [
        { label: 'Yes, completed', value: 'COMPLETED', isPositive: true },
        { label: 'Partially done', value: 'STRUGGLED', isPositive: true },
        { label: 'Not today', value: 'RELAPSED', isPositive: false },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// 4. CALM MIND & STRESS (30 Days)
// ────────────────────────────────────────────────────────────
const STRESS_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'The Grounding Breath',
    mission: 'Take 3 slow box breaths (inhale 4s, hold 4s, exhale 4s, hold 4s) when you wake up.',
    reflectionPrompt: 'How did taking 60 seconds of quiet stillness feel?',
    checkInQuestion: 'How manageable did today feel?',
    checkInOptions: [
      { label: 'Good & manageable', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Moderate stress', value: 'STRUGGLED', isPositive: true },
      { label: 'Difficult / Overwhelmed', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 1 — First Step 🌱',
    milestoneDescription: 'You gave yourself permission to pause and breathe.',
  },
  3: {
    day: 3,
    phase: 'UNDERSTAND',
    title: 'Spot Tension Hotspots',
    mission: 'Notice where your body holds stress: shoulders, jaw, or chest. Consciously relax those muscles.',
    reflectionPrompt: 'Unclenching your jaw releases immediate physical tension.',
    checkInQuestion: 'How manageable did today feel?',
    checkInOptions: [
      { label: 'Good & manageable', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Moderate stress', value: 'STRUGGLED', isPositive: true },
      { label: 'Difficult / Overwhelmed', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 3 — Finding Rhythm ✨',
    milestoneDescription: '3 days of mindful body awareness and calming resets.',
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'One Week of Mindful Peace',
    mission: 'Take 5 minutes of quiet time to celebrate one full week of prioritizing your mental well-being.',
    reflectionPrompt: 'What was your most peaceful moment this week?',
    checkInQuestion: 'How manageable did today feel?',
    checkInOptions: [
      { label: 'Good & manageable', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Moderate stress', value: 'STRUGGLED', isPositive: true },
      { label: 'Difficult / Overwhelmed', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '7 Days — Building Control 🔥',
    milestoneDescription: '7 days of cultivating emotional calm and awareness.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two Weeks of Calm Mind',
    mission: 'Acknowledge 14 days of honoring your peace and mental boundaries.',
    reflectionPrompt: 'You have tools to respond to stress rather than react blindly.',
    checkInQuestion: 'How manageable did today feel?',
    checkInOptions: [
      { label: 'Good & manageable', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Moderate stress', value: 'STRUGGLED', isPositive: true },
      { label: 'Difficult / Overwhelmed', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days of grounding practices and stress resilience.',
  },
  21: {
    day: 21,
    phase: 'STRENGTHEN IDENTITY',
    title: 'Three-Week Inner Anchor',
    mission: '21 days of inner calm. You have built a sanctuary of stillness within your daily life.',
    reflectionPrompt: 'Notice how your emotional baseline is much steadier.',
    checkInQuestion: 'How manageable did today feel?',
    checkInOptions: [
      { label: 'Good & manageable', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Moderate stress', value: 'STRUGGLED', isPositive: true },
      { label: 'Difficult / Overwhelmed', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '21 Days — Routine Taking Shape 🌱',
    milestoneDescription: '3 weeks of emotional mastery and grounded peace.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30-Day Calm Mind Master',
    mission: 'Celebrate 30 continuous days of prioritizing your peace, mental health, and well-being.',
    reflectionPrompt: 'Peace is not the absence of chaos; it is your calm within it.',
    checkInQuestion: 'How manageable did today feel?',
    checkInOptions: [
      { label: 'Completed 30 Days 🏆', value: 'COMPLETED', isPositive: true },
      { label: 'Good & peaceful today', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30-Day Calm Mind Champion 🏆',
    milestoneDescription: 'A month of mindfulness, calm, and emotional resilience.',
  },
}

for (let d = 1; d <= 30; d++) {
  if (!STRESS_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    STRESS_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Mindful Grounding`,
      mission: `Take a 3-minute mindful breathing break today. Let your thoughts settle naturally.`,
      reflectionPrompt: `Take a deep breath and let go of tension on your exhale.`,
      checkInQuestion: `How manageable did today feel?`,
      checkInOptions: [
        { label: 'Good & manageable', value: 'COMPLETED', isPositive: true },
        { label: 'Okay / Moderate stress', value: 'STRUGGLED', isPositive: true },
        { label: 'Difficult / Overwhelmed', value: 'RELAPSED', isPositive: false },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// 5. CONFIDENCE & COMMUNICATION (30 Days)
// ────────────────────────────────────────────────────────────
const CONFIDENCE_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'Your Authentic Voice',
    mission: 'Notice one situation where you held back from expressing yourself. What thought came up?',
    reflectionPrompt: 'Your thoughts and presence are valuable just as you are.',
    checkInQuestion: 'How confident did you feel speaking or connecting today?',
    checkInOptions: [
      { label: 'Felt confident & authentic', value: 'COMPLETED', isPositive: true },
      { label: 'Hesitated but spoke up', value: 'STRUGGLED', isPositive: true },
      { label: 'Held back / Felt anxious', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 1 — Stepping Forward 🌱',
    milestoneDescription: 'You started observing your social confidence with awareness and kindness.',
  },
  3: {
    day: 3,
    phase: 'UNDERSTAND',
    title: 'Separate Self from Judgment',
    mission: 'Remember: other people’s reactions reflect their inner world, not your self-worth.',
    reflectionPrompt: 'What would you do if you were 10% less afraid of judgment?',
    checkInQuestion: 'How confident did you feel connecting today?',
    checkInOptions: [
      { label: 'Felt confident & authentic', value: 'COMPLETED', isPositive: true },
      { label: 'Hesitated but tried', value: 'STRUGGLED', isPositive: true },
      { label: 'Held back today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 3 — Grounding in Self-Worth ✨',
    milestoneDescription: '3 days of releasing the fear of others’ opinions.',
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'One Week of Courage',
    mission: 'Celebrate 7 days of taking small social and communicative steps.',
    reflectionPrompt: 'Confidence is not the absence of fear; it is taking action with it.',
    checkInQuestion: 'How confident did you feel connecting today?',
    checkInOptions: [
      { label: 'Felt confident', value: 'COMPLETED', isPositive: true },
      { label: 'Took small steps', value: 'STRUGGLED', isPositive: true },
      { label: 'Felt hesitant', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '7 Days — Finding Your Voice 🔥',
    milestoneDescription: 'One full week of building social ease and self-trust.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two Weeks of Self-Trust',
    mission: 'Notice how holding eye contact and speaking calmly is becoming more natural.',
    reflectionPrompt: 'How has your internal dialogue softened over the past two weeks?',
    checkInQuestion: 'How confident did you feel connecting today?',
    checkInOptions: [
      { label: 'Felt confident & grounded', value: 'COMPLETED', isPositive: true },
      { label: 'Made steady progress', value: 'STRUGGLED', isPositive: true },
      { label: 'Felt anxious today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days of rewiring social confidence and public ease.',
  },
  21: {
    day: 21,
    phase: 'STRENGTHEN IDENTITY',
    title: 'Three-Week Social Ease',
    mission: '21 days of authentic presence. You no longer need to shrink to fit in.',
    reflectionPrompt: 'You belong in every room you enter.',
    checkInQuestion: 'How confident did you feel connecting today?',
    checkInOptions: [
      { label: 'Felt confident & present', value: 'COMPLETED', isPositive: true },
      { label: 'Made steady progress', value: 'STRUGGLED', isPositive: true },
      { label: 'Felt hesitant', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '21 Days — Confident Identity 🌱',
    milestoneDescription: '3 weeks of steady confidence. Your communication is grounded in authenticity.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30-Day Confidence Champion',
    mission: 'Celebrate 30 continuous days of stepping forward and speaking your truth.',
    reflectionPrompt: 'You have reclaimed your natural confidence and presence. Congratulations!',
    checkInQuestion: 'How confident did you feel connecting today?',
    checkInOptions: [
      { label: 'Completed 30 Days 🏆', value: 'COMPLETED', isPositive: true },
      { label: 'Grounded & confident today', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30-Day Confidence Champion 🏆',
    milestoneDescription: 'A month of courageous communication, self-assurance, and presence.',
  },
}

for (let d = 1; d <= 30; d++) {
  if (!CONFIDENCE_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    CONFIDENCE_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Authentic Expression`,
      mission: `Practice one small act of self-expression today: share an opinion, greet a colleague, or ask a question.`,
      reflectionPrompt: `Remind yourself: your voice deserves to be heard.`,
      checkInQuestion: `How confident did you feel connecting today?`,
      checkInOptions: [
        { label: 'Felt confident & authentic', value: 'COMPLETED', isPositive: true },
        { label: 'Hesitated but tried', value: 'STRUGGLED', isPositive: true },
        { label: 'Held back today', value: 'RELAPSED', isPositive: false },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// 6. SLEEP & ENERGY RESET (30 Days)
// ────────────────────────────────────────────────────────────
const SLEEP_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'Evening Wind-Down Sanctuary',
    mission: 'Dim overhead lights 30 minutes before sleep and put your screen away from the bed.',
    reflectionPrompt: 'How does giving your mind a buffer before sleep feel?',
    checkInQuestion: 'How rested and energized did you feel today?',
    checkInOptions: [
      { label: 'Rested & good energy', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Mild fatigue', value: 'STRUGGLED', isPositive: true },
      { label: 'Exhausted / Poor sleep', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 1 — Restful Beginning 🌱',
    milestoneDescription: 'You initiated a conscious evening boundary for better recovery.',
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'One Week of Restorative Sleep',
    mission: 'Celebrate 7 days of honoring your circadian rhythm and morning sunlight.',
    reflectionPrompt: 'Notice how your afternoon energy dips are becoming more manageable.',
    checkInQuestion: 'How rested and energized did you feel today?',
    checkInOptions: [
      { label: 'Rested & steady energy', value: 'COMPLETED', isPositive: true },
      { label: 'Okay / Mild fatigue', value: 'STRUGGLED', isPositive: true },
      { label: 'Exhausted / Poor sleep', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '7 Days — Sleep Reset 🔥',
    milestoneDescription: '7 continuous days of healthy sleep habits and daily energy renewal.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two Weeks of High Vitality',
    mission: 'Two weeks of consistent bedtime and wake-up times.',
    reflectionPrompt: 'Your body thrives on rhythmic predictability.',
    checkInQuestion: 'How rested and energized did you feel today?',
    checkInOptions: [
      { label: 'High energy & rested', value: 'COMPLETED', isPositive: true },
      { label: 'Steady energy', value: 'STRUGGLED', isPositive: true },
      { label: 'Tired today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days of restorative sleep cycles and renewed energy.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30-Day Sleep & Energy Master',
    mission: 'Celebrate 30 continuous days of restful recovery, high daily vitality, and healthy routines.',
    reflectionPrompt: 'Quality sleep is the foundation of all mental and physical excellence.',
    checkInQuestion: 'How rested and energized did you feel today?',
    checkInOptions: [
      { label: 'Completed 30 Days 🏆', value: 'COMPLETED', isPositive: true },
      { label: 'Fully recharged & vibrant', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30-Day Sleep & Energy Master 🏆',
    milestoneDescription: 'A month of deep restorative sleep and energized living.',
  },
}

for (let d = 1; d <= 30; d++) {
  if (!SLEEP_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    SLEEP_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Circadian Alignment`,
      mission: `Get 5-10 minutes of natural sunlight within 1 hour of waking to set your internal clock.`,
      reflectionPrompt: `Notice your natural alertness throughout the morning.`,
      checkInQuestion: `How rested and energized did you feel today?`,
      checkInOptions: [
        { label: 'Rested & steady energy', value: 'COMPLETED', isPositive: true },
        { label: 'Okay / Mild fatigue', value: 'STRUGGLED', isPositive: true },
        { label: 'Exhausted / Poor sleep', value: 'RELAPSED', isPositive: false },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// 7. PERSONAL GROWTH & SELF-ESTEEM (30 Days)
// ────────────────────────────────────────────────────────────
const GROWTH_CURRICULUM: Record<number, DailyCurriculumItem> = {
  1: {
    day: 1,
    phase: 'UNDERSTAND',
    title: 'Clarify Your Personal Vision',
    mission: 'Write down 3 qualities you admire in others that you want to cultivate in yourself.',
    reflectionPrompt: 'Growth begins with knowing where you want to direct your energy.',
    checkInQuestion: 'How motivated and aligned with your goals did you feel today?',
    checkInOptions: [
      { label: 'Motivated & purposeful', value: 'COMPLETED', isPositive: true },
      { label: 'Steady / Making progress', value: 'STRUGGLED', isPositive: true },
      { label: 'Unmotivated / Unsure', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Day 1 — Direction & Intention 🌱',
    milestoneDescription: 'You set an intentional compass for your personal evolution.',
  },
  7: {
    day: 7,
    phase: 'BREAK PATTERNS',
    title: 'One Week of Intentional Growth',
    mission: 'Celebrate 7 days of investing in your mindset, habits, and self-worth.',
    reflectionPrompt: 'Notice how treating yourself with respect elevates your daily choices.',
    checkInQuestion: 'How motivated and aligned with your goals did you feel today?',
    checkInOptions: [
      { label: 'Motivated & purposeful', value: 'COMPLETED', isPositive: true },
      { label: 'Steady / Making progress', value: 'STRUGGLED', isPositive: true },
      { label: 'Felt low motivation', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: '7 Days — Growth Mindset 🔥',
    milestoneDescription: 'One full week of self-awareness and positive momentum.',
  },
  14: {
    day: 14,
    phase: 'BUILD CONTROL',
    title: 'Two Weeks of Self-Worth',
    mission: 'Acknowledge 14 days of showing up for yourself with patience and dedication.',
    reflectionPrompt: 'You are actively creating the person you want to become.',
    checkInQuestion: 'How motivated and aligned did you feel today?',
    checkInOptions: [
      { label: 'Clear & purposeful', value: 'COMPLETED', isPositive: true },
      { label: 'Steady progress', value: 'STRUGGLED', isPositive: true },
      { label: 'Low motivation today', value: 'RELAPSED', isPositive: false },
    ],
    milestoneTitle: 'Two Weeks Strong 💪',
    milestoneDescription: '14 days of deepening self-awareness and self-belief.',
  },
  30: {
    day: 30,
    phase: 'SUSTAIN',
    title: '30-Day Personal Growth Master',
    mission: 'Celebrate 30 continuous days of expanding your mindset, self-esteem, and daily purpose.',
    reflectionPrompt: 'Look at the momentum and self-trust you have built over this month.',
    checkInQuestion: 'How motivated and aligned did you feel today?',
    checkInOptions: [
      { label: 'Completed 30 Days 🏆', value: 'COMPLETED', isPositive: true },
      { label: 'Grounded in purpose today', value: 'COMPLETED', isPositive: true },
    ],
    milestoneTitle: '30-Day Personal Growth Champion 🏆',
    milestoneDescription: 'A month of transformation, self-esteem, and clear personal direction.',
  },
}

for (let d = 1; d <= 30; d++) {
  if (!GROWTH_CURRICULUM[d]) {
    const phase =
      d <= 3 ? 'UNDERSTAND' : d <= 7 ? 'BREAK PATTERNS' : d <= 14 ? 'BUILD CONTROL' : d <= 21 ? 'STRENGTHEN IDENTITY' : 'SUSTAIN'
    GROWTH_CURRICULUM[d] = {
      day: d,
      phase,
      title: `Day ${d} — Mindset & Action`,
      mission: `Identify one limiting belief you noticed today and consciously reframe it into an empowering statement.`,
      reflectionPrompt: `Your potential expands every time you choose growth over comfort.`,
      checkInQuestion: `How motivated and aligned did you feel today?`,
      checkInOptions: [
        { label: 'Motivated & purposeful', value: 'COMPLETED', isPositive: true },
        { label: 'Steady / Making progress', value: 'STRUGGLED', isPositive: true },
        { label: 'Low motivation today', value: 'RELAPSED', isPositive: false },
      ],
    }
  }
}

// ────────────────────────────────────────────────────────────
// JOURNEY REGISTRY (Mental Wellness, Confidence, Focus, Sleep, Growth)
// ────────────────────────────────────────────────────────────
export const JOURNEYS_REGISTRY: Record<string, JourneyDefinition> = {
  // 1. Calm & Clarity Journey (Mental Wellness, Stress, Overthinking)
  calm_clarity: {
    journeyType: 'stress',
    displayName: 'Calm & Clarity Journey',
    icon: '🌿',
    tagline: 'Cultivate inner calm, manage overthinking, and build emotional balance.',
    primaryBenefit: 'Lower stress levels, emotional resilience, and quiet mental clarity.',
    curriculum: STRESS_CURRICULUM,
  },
  stress: {
    journeyType: 'stress',
    displayName: 'Calm & Clarity Journey',
    icon: '🌿',
    tagline: 'Cultivate inner calm, manage overthinking, and build emotional balance.',
    primaryBenefit: 'Lower stress levels, emotional resilience, and quiet mental clarity.',
    curriculum: STRESS_CURRICULUM,
  },

  // 2. Confidence & Communication Journey (Social Confidence, Public Speaking)
  confidence: {
    journeyType: 'confidence',
    displayName: 'Confidence & Communication Journey',
    icon: '✨',
    tagline: 'Overcome fear of judgment, speak with ease, and build authentic social confidence.',
    primaryBenefit: 'Natural presence, self-trust in social settings, and expressive clarity.',
    curriculum: CONFIDENCE_CURRICULUM,
  },

  // 3. Focus & Self-Control Journey (Focus, Discipline, Procrastination)
  focus: {
    journeyType: 'discipline',
    displayName: 'Focus & Self-Control Journey',
    icon: '⚡',
    tagline: 'Master your attention, defeat procrastination, and build daily consistency.',
    primaryBenefit: 'Deep work capacity, daily pride, and unwavering habit follow-through.',
    curriculum: DISCIPLINE_CURRICULUM,
  },
  discipline: {
    journeyType: 'discipline',
    displayName: 'Focus & Self-Control Journey',
    icon: '⚡',
    tagline: 'Master your attention, defeat procrastination, and build daily consistency.',
    primaryBenefit: 'Deep work capacity, daily pride, and unwavering habit follow-through.',
    curriculum: DISCIPLINE_CURRICULUM,
  },

  // 4. Sleep & Energy Reset Journey (Sleep, Routines, Vitality)
  sleep: {
    journeyType: 'sleep',
    displayName: 'Sleep & Energy Reset Journey',
    icon: '🌙',
    tagline: 'Rebuild restful evening routines, restore physical energy, and wake up recharged.',
    primaryBenefit: 'Consistent restorative sleep, higher daytime vitality, and mental alertness.',
    curriculum: SLEEP_CURRICULUM,
  },

  // 5. Personal Growth Journey (Self-Esteem, Motivation, Direction)
  growth: {
    journeyType: 'growth',
    displayName: 'Personal Growth Journey',
    icon: '🌱',
    tagline: 'Strengthen self-esteem, clarify your direction, and build meaningful motivation.',
    primaryBenefit: 'Clear personal vision, self-worth, and purposeful daily momentum.',
    curriculum: GROWTH_CURRICULUM,
  },

  // Backward compatibility legacy mappings
  smoking: {
    journeyType: 'smoking',
    displayName: 'Smoke-Free Journey',
    icon: '🚭',
    tagline: 'Break free from nicotine and reclaim your lung health & energy.',
    primaryBenefit: 'Clearer breathing, higher stamina, and freedom from cravings.',
    curriculum: SMOKING_CURRICULUM,
  },
  pornography: {
    journeyType: 'pornography',
    displayName: 'Focus & Self-Control Journey',
    icon: '🎯',
    tagline: 'Master digital habits, rebuild dopamine balance, and regain deep focus.',
    primaryBenefit: 'Heightened mental clarity, sharper focus, and grounded self-respect.',
    curriculum: PORNOGRAPHY_CURRICULUM,
  },
}

export class CurriculumService {
  static getDailyCurriculum(journeyType: string, day: number): DailyCurriculumItem {
    const normType = journeyType.toLowerCase().trim()
    const journey = JOURNEYS_REGISTRY[normType] || JOURNEYS_REGISTRY.calm_clarity || JOURNEYS_REGISTRY.discipline
    const clampedDay = Math.max(1, Math.min(30, day))
    return journey.curriculum[clampedDay] || journey.curriculum[1]
  }

  static getJourneyDefinition(journeyType: string): JourneyDefinition {
    const normType = journeyType.toLowerCase().trim()
    return JOURNEYS_REGISTRY[normType] || JOURNEYS_REGISTRY.calm_clarity || JOURNEYS_REGISTRY.discipline
  }
}

