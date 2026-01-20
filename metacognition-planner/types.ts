export type ViewState = 'weekly' | 'yesterday' | 'daily' | 'review' | 'inbox' | 'settings';

export interface Goal {
  id: string;
  text: string;
  completed: boolean;
  assignedToDay: boolean; // If true, it's moved to the daily focused list
  estimatedTime?: number; // Estimated hours to complete
  implementationIntention?: string; // "When X happens, I will Y"
  isProcessGoal?: boolean;
}

export interface Area {
  id: string;
  name: string;
  color: string;
  goals: Goal[];
  expectedTime: number; // Hours planned for the week
  actualTime: number; // Hours actually spent (accumulated)
  satisfaction: number; // 1-5 score for this area
}

export interface Note {
  id: string;
  content: string;
  timestamp: number;
  tags?: string[];
}

export interface DailyPlan {
  timeline: { [hour: string]: string }; // "08:00" -> "Focus on X"
  focusGoals: string[]; // IDs of goals pulled from areas
  dailyReflection: string;
  dailySatisfaction: number; // 1-5
}

export interface WeekState {
  id: string; // e.g., "2023-W42"
  areas: Area[];
  notes: Note[];
  dailyPlans: { [date: string]: DailyPlan };
  weeklyReflection: {
    general: string;
    remarkable: string;
    learned: string;
  };
  apiKey?: string;
  replicateApiKey?: string;
  activeSession?: {
    goalId: string;
    startTime: number;
  };
  gamification: GamificationState;
}

export interface GamificationState {
  moodScore: number; // 0 to 100
  streakDays: number;
  lastInteraction: number;
  avatar?: {
    originalUrl: string;
    agedUrl: string;
    isGenerating: boolean;
  };
}

export const INITIAL_AREAS: Area[] = [
  { id: 'area-1', name: 'Work / Career', color: 'bg-blue-100 border-blue-200 text-blue-800', goals: [], expectedTime: 0, actualTime: 0, satisfaction: 3 },
  { id: 'area-2', name: 'University / Learning', color: 'bg-emerald-100 border-emerald-200 text-emerald-800', goals: [], expectedTime: 0, actualTime: 0, satisfaction: 3 },
  { id: 'area-3', name: 'Health & Body', color: 'bg-rose-100 border-rose-200 text-rose-800', goals: [], expectedTime: 0, actualTime: 0, satisfaction: 3 },
  { id: 'area-4', name: 'Social & Private', color: 'bg-amber-100 border-amber-200 text-amber-800', goals: [], expectedTime: 0, actualTime: 0, satisfaction: 3 },
];