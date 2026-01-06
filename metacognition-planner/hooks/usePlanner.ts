import { useState, useEffect, useCallback } from 'react';
import { WeekState, ViewState, INITIAL_AREAS, Note, Area, DailyPlan } from '../types';

const STORAGE_KEY = 'metacognition-planner-v1';

const getInitialState = (): WeekState => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Failed to load state", e);
  }
  
  return {
    id: 'current-week',
    areas: INITIAL_AREAS,
    notes: [],
    dailyPlans: {},
    weeklyReflection: {
      general: '',
      remarkable: '',
      learned: '',
    }
  };
};

export const usePlanner = () => {
  const [data, setData] = useState<WeekState>(getInitialState);
  const [currentView, setCurrentView] = useState<ViewState>('weekly');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Area Actions
  const updateArea = useCallback((areaId: string, updates: Partial<Area>) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a => a.id === areaId ? { ...a, ...updates } : a)
    }));
  }, []);

  const addGoalToArea = useCallback((areaId: string, text: string, estimatedTime?: number) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a => 
        a.id === areaId 
          ? { 
              ...a, 
              goals: [...a.goals, { id: crypto.randomUUID(), text, completed: false, assignedToDay: false, estimatedTime }],
              expectedTime: (a.expectedTime || 0) + (estimatedTime || 0)
            } 
          : a
      )
    }));
  }, []);

  const toggleGoal = useCallback((areaId: string, goalId: string) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a => 
        a.id === areaId 
          ? { ...a, goals: a.goals.map(g => g.id === goalId ? { ...g, completed: !g.completed } : g) }
          : a
      )
    }));
  }, []);

  const deleteGoal = useCallback((areaId: string, goalId: string) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a => {
        if (a.id !== areaId) return a;
        const goalToRemove = a.goals.find(g => g.id === goalId);
        const timeToRemove = goalToRemove?.estimatedTime || 0;
        
        return { 
          ...a, 
          goals: a.goals.filter(g => g.id !== goalId),
          expectedTime: Math.max(0, (a.expectedTime || 0) - timeToRemove)
        };
      })
    }));
  }, []);

  // Note Actions
  const addNote = useCallback((content: string) => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      content,
      timestamp: Date.now(),
    };
    setData(prev => ({ ...prev, notes: [newNote, ...prev.notes] }));
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    setData(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== noteId) }));
  }, []);

  // Reflection Actions
  const updateReflection = useCallback((field: keyof WeekState['weeklyReflection'], value: string) => {
    setData(prev => ({
      ...prev,
      weeklyReflection: { ...prev.weeklyReflection, [field]: value }
    }));
  }, []);

  // Daily Actions
  const getTodayKey = () => new Date().toISOString().split('T')[0];

  // Generic daily plan updater
  const updateDailyPlan = useCallback((dateKey: string, updates: Partial<DailyPlan>) => {
    setData(prev => ({
      ...prev,
      dailyPlans: {
        ...prev.dailyPlans,
        [dateKey]: {
          ...(prev.dailyPlans[dateKey] || { timeline: {}, focusGoals: [], dailyReflection: '', dailySatisfaction: 3 }),
          ...updates
        }
      }
    }));
  }, []);

  const updateDailyTimeline = useCallback((hour: string, value: string) => {
    const key = getTodayKey();
    updateDailyPlan(key, { 
      timeline: { ...(data.dailyPlans[key]?.timeline || {}), [hour]: value } 
    });
  }, [data.dailyPlans, updateDailyPlan]);

  const updateDailyTimelineBulk = useCallback((updates: { [hour: string]: string }) => {
    const key = getTodayKey();
    setData(prev => {
        const currentDaily = prev.dailyPlans[key] || { timeline: {}, focusGoals: [], dailyReflection: '', dailySatisfaction: 3 };
        return {
            ...prev,
            dailyPlans: {
                ...prev.dailyPlans,
                [key]: {
                    ...currentDaily,
                    timeline: {
                        ...currentDaily.timeline,
                        ...updates
                    }
                }
            }
        };
    });
  }, []);

  const toggleDailyGoal = useCallback((goalId: string) => {
    const key = getTodayKey();
    setData(prev => {
        const currentFocus = prev.dailyPlans[key]?.focusGoals || [];
        const exists = currentFocus.includes(goalId);
        return {
            ...prev,
            dailyPlans: {
                ...prev.dailyPlans,
                [key]: {
                    ...(prev.dailyPlans[key] || { timeline: {}, focusGoals: [], dailyReflection: '', dailySatisfaction: 3 }),
                    focusGoals: exists ? currentFocus.filter(id => id !== goalId) : [...currentFocus, goalId]
                }
            }
        };
    });
  }, []);

  const logTime = useCallback((areaId: string, hours: number) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a => a.id === areaId ? { ...a, actualTime: Math.max(0, a.actualTime + hours) } : a)
    }));
  }, []);

  return {
    data,
    currentView,
    setCurrentView,
    updateArea,
    addGoalToArea,
    toggleGoal,
    deleteGoal,
    addNote,
    deleteNote,
    updateReflection,
    updateDailyTimeline,
    updateDailyTimelineBulk,
    updateDailyPlan,
    toggleDailyGoal,
    logTime
  };
};