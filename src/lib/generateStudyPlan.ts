import { Subject, StudyPlan, DayPlan } from "@/types/studyPlan";

interface StudyPlanInput {
  subjects: Subject[];
  hoursPerDay: number;
  examDate: string;
}

const motivationalQuotes = [
  "Small steps every day lead to big success.",
  "You're doing better than you think!",
  "Progress, not perfection, is the goal.",
  "Every hour of study is an investment in your future.",
  "Believe in yourself – you've prepared for this!",
  "Rest is part of the journey, not a detour.",
  "Consistency is the key to mastery.",
  "You're one day closer to your goal!",
  "Knowledge is power – keep building yours.",
  "Trust the process and stay focused.",
  "Your hard work will pay off soon!",
  "Take it one topic at a time.",
  "You've got what it takes!",
  "Stay calm and study on.",
  "Champions are made in practice, not on exam day.",
];

// Difficulty multipliers - hard subjects get more time
const difficultyMultipliers = {
  easy: 0.7,
  medium: 1.0,
  hard: 1.4,
};

export function generateStudyPlan(input: StudyPlanInput): StudyPlan {
  const { subjects, hoursPerDay, examDate } = input;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const exam = new Date(examDate);
  exam.setHours(0, 0, 0, 0);

  const daysUntilExam = Math.ceil(
    (exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  const totalDays = Math.max(1, daysUntilExam);
  const plan: StudyPlan = {};

  // Calculate weighted time per subject based on difficulty
  const totalMinutes = hoursPerDay * 60;
  const breakTime = 15;
  const revisionTime = 30;
  const studyMinutes = totalMinutes - breakTime - revisionTime;
  
  // Calculate total weight
  const totalWeight = subjects.reduce((sum, s) => sum + difficultyMultipliers[s.difficulty], 0);
  
  // Calculate minutes per subject based on difficulty
  const subjectMinutes = subjects.map(subject => ({
    subject,
    minutes: Math.floor((difficultyMultipliers[subject.difficulty] / totalWeight) * studyMinutes)
  }));

  for (let day = 1; day <= totalDays; day++) {
    const dayKey = `Day ${day}`;
    const dayPlan: DayPlan = {};

    const isLightDay = day % 7 === 0;
    const isLastDay = day === totalDays;

    if (isLightDay && !isLastDay) {
      // Light day - reduced study, focus on hard subjects only
      const hardSubjects = subjectMinutes.filter(s => s.subject.difficulty === 'hard');
      const subjectsToStudy = hardSubjects.length > 0 ? hardSubjects : subjectMinutes.slice(0, Math.ceil(subjectMinutes.length / 2));
      
      subjectsToStudy.forEach(({ subject, minutes }) => {
        const lightMinutes = Math.floor(minutes / 2);
        dayPlan[subject.name] = formatTime(lightMinutes);
      });
      dayPlan["Rest & Recharge"] = "Take it easy today";
      dayPlan["Light Revision"] = "20 minutes";
      dayPlan["Motivation"] = "Rest is part of the journey, not a detour.";
    } else if (isLastDay) {
      // Last day - revision focused
      subjects.forEach((subject) => {
        dayPlan[subject.name] = "Quick review - 20 minutes";
      });
      dayPlan["Final Revision"] = "1 hour";
      dayPlan["Relax"] = "Get good sleep!";
      dayPlan["Motivation"] = "You've prepared well. Trust yourself and stay calm!";
    } else {
      // Regular study day
      subjectMinutes.forEach(({ subject, minutes }) => {
        dayPlan[subject.name] = formatTime(minutes);
      });

      dayPlan["Break"] = `${breakTime} minutes`;
      dayPlan["Revision"] = `${revisionTime} minutes`;

      // Add motivation every 2-3 days
      if (day % 3 === 0 || day === 1) {
        const quoteIndex = (day - 1) % motivationalQuotes.length;
        dayPlan["Motivation"] = motivationalQuotes[quoteIndex];
      }
    }

    plan[dayKey] = dayPlan;
  }

  return plan;
}

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours === 0) return `${mins} minutes`;
  if (mins === 0) return `${hours} hour${hours > 1 ? "s" : ""}`;
  if (mins < 15) return `${hours} hour${hours > 1 ? "s" : ""}`;
  if (mins < 45) return `${hours}.5 hours`;
  return `${hours + 1} hour${hours > 0 ? "s" : ""}`;
}
