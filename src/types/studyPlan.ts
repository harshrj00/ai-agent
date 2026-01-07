export interface Chapter {
  id: string;
  name: string;
  completed: boolean;
}

export interface Subject {
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  notes: string;
  resources: Resource[];
  chapters: Chapter[];
}

export interface Resource {
  id: string;
  title: string;
  url: string;
  type: 'link' | 'note' | 'video' | 'document';
}

export interface DayPlan {
  [key: string]: string;
}

export interface StudyPlan {
  [day: string]: DayPlan;
}

export interface TaskProgress {
  [dayKey: string]: {
    [taskKey: string]: boolean;
  };
}

export interface StudyPlanFormData {
  subjects: Subject[];
  hoursPerDay: number;
  examDate: string;
}

export interface AISuggestion {
  id: string;
  type: 'focus' | 'break' | 'revision' | 'encouragement';
  title: string;
  message: string;
  priority: 'high' | 'medium' | 'low';
}
