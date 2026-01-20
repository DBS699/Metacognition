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
    },
    apiKey: '',
    replicateApiKey: '',
    gamification: {
      moodScore: 50, // Start neutral
      streakDays: 0,
      lastInteraction: Date.now()
    }
  };
};

export const usePlanner = () => {
  const [data, setData] = useState<WeekState>(getInitialState);
  const [currentView, setCurrentView] = useState<ViewState>('weekly');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Gamification Helper
  const updateMood = (points: number) => {
    setData(prev => {
      // Check for daily decay first
      const now = Date.now();
      const last = prev.gamification.lastInteraction;
      const hoursSince = (now - last) / (1000 * 60 * 60);
      let newScore = prev.gamification.moodScore;

      // Simple decay logic: -5 mood every 24h
      if (hoursSince > 24) {
        const daysMissed = Math.floor(hoursSince / 24);
        newScore -= (daysMissed * 10);
      }

      newScore = Math.min(100, Math.max(0, newScore + points));

      return {
        ...prev,
        gamification: {
          ...prev.gamification,
          moodScore: newScore,
          lastInteraction: now
        }
      };
    });
  };

  // Area Actions
  const updateArea = useCallback((areaId: string, updates: Partial<Area>) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a => a.id === areaId ? { ...a, ...updates } : a)
    }));
  }, []);

  const addGoalToArea = useCallback((areaId: string, text: string, estimatedTime?: number, implementationIntention?: string, isProcessGoal?: boolean) => {
    setData(prev => ({
      ...prev,
      areas: prev.areas.map(a =>
        a.id === areaId
          ? {
            ...a,
            goals: [...a.goals, {
              id: crypto.randomUUID(),
              text,
              completed: false,
              assignedToDay: false,
              estimatedTime,
              implementationIntention,
              isProcessGoal
            }],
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
    // Mood Boost on completion
    setData(prev => {
      const area = prev.areas.find(a => a.id === areaId);
      const goal = area?.goals.find(g => g.id === goalId);
      if (goal && !goal.completed) { // If we just completed it
        // Manually calling helper logic inline as setData is async batch
        let mood = prev.gamification.moodScore + 5;
        mood = Math.min(100, Math.max(0, mood));
        return { ...prev, gamification: { ...prev.gamification, moodScore: mood, lastInteraction: Date.now() } };
      }
      return prev;
    });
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

  const resetDailyTimeline = useCallback(() => {
    const key = getTodayKey();
    setData(prev => ({
      ...prev,
      dailyPlans: {
        ...prev.dailyPlans,
        [key]: {
          ...(prev.dailyPlans[key] || { focusGoals: [], dailyReflection: '', dailySatisfaction: 3 }),
          timeline: {}
        }
      }
    }));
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
    // Small mood boost for logging time
    if (hours > 0) updateMood(2);
  }, []);

  // --- API / Identity Management ---
  const setApiKeys = useCallback((geminiKey: string, replicateKey: string) => {
    setData(prev => ({ ...prev, apiKey: geminiKey, replicateApiKey: replicateKey }));
  }, []);

  const startTimer = useCallback((goalId: string) => {
    setData(prev => {
      // Don't start if already running for this goal
      if (prev.activeSession?.goalId === goalId) return prev;

      return {
        ...prev,
        activeSession: {
          goalId,
          startTime: Date.now()
        }
      };
    });
  }, []);

  const stopTimer = useCallback(() => {
    setData(prev => {
      if (!prev.activeSession) return prev;

      const { goalId, startTime } = prev.activeSession;
      const elapsedSeconds = (Date.now() - startTime) / 1000;
      const hours = Math.ceil((elapsedSeconds / 3600) * 10) / 10;

      // Find the area containing this goal
      const area = prev.areas.find(a => a.goals.some(g => g.id === goalId));
      if (!area || hours <= 0) {
        return {
          ...prev,
          activeSession: undefined
        };
      }

      // Log time to the area
      return {
        ...prev,
        activeSession: undefined,
        areas: prev.areas.map(a =>
          a.id === area.id
            ? { ...a, actualTime: Math.max(0, a.actualTime + hours) }
            : a
        )
      };
    });
  }, []);

  // --- Avatar Logic with Replicate ---
  const updateAvatar = useCallback(async (originalUrl: string) => {
    // 1. Set Initial (Normal non-aged)
    setData(prev => ({
      ...prev,
      gamification: {
        ...prev.gamification,
        avatar: {
          originalUrl,
          agedUrl: originalUrl, // Default to same until aged
          isGenerating: true // Start spinner
        }
      }
    }));

    // 2. Trigger Aging if Key Exists
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : {};
    const replicateKey = parsed.replicateApiKey;

    if (!replicateKey) {
      console.warn("No Replicate Key found. Skipping aging.");
      // Must clear loading state
      setTimeout(() => {
        setData(prev => ({
          ...prev,
          gamification: { ...prev.gamification, avatar: { ...prev.gamification.avatar!, isGenerating: false } }
        }));
      }, 500);
      return;
    }

    try {
      console.log("Starting Replicate Aging Process...");

      // Determine if running in Electron (IPC) or Web (Proxy)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const electronAPI = (window as any).electronAPI;
      let responseData;

      if (electronAPI) {
        console.log("Mode: Electron Desktop App (IPC)");
        // Use IPC Bridge
        const result = await electronAPI.replicate({
          url: 'https://api.replicate.com/v1/predictions',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${replicateKey}`
          },
          body: {
            version: "39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
            input: {
              image: originalUrl,
              prompt: "3d render of an elderly version of this person, 80 years old, highly detailed, unreal engine 5, cinematic lighting, volumetric, octane render, 8k, depth of field, hyperrealistic texture",
              prompt_strength: 0.75,
              num_inference_steps: 30
            }
          }
        });

        if (!result.ok) throw new Error(`Replicate IPC Error: ${JSON.stringify(result.error || result.status)}`);
        responseData = result.data;

      } else {
        console.log("Mode: Web Browser (Proxy)");
        // Fallback to fetch proxy (original logic)
        const response = await fetch('/api/replicate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${replicateKey}`
          },
          body: JSON.stringify({
            version: "39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
            input: {
              image: originalUrl,
              prompt: "3d render of an elderly version of this person, 80 years old, highly detailed, unreal engine 5, cinematic lighting, volumetric, octane render, 8k, depth of field, hyperrealistic texture",
              prompt_strength: 0.75,
              num_inference_steps: 30
            }
          })
        });
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Replicate API Error: ${errText}`);
        }
        responseData = await response.json();
      }

      const prediction = responseData;

      // Polling logic with timeout (max 60s)
      let processedUrl = originalUrl;
      let p = prediction;
      let attempts = 0;
      const MAX_ATTEMPTS = 30; // 30 * 2s = 60s

      while (p.status !== 'succeeded' && p.status !== 'failed' && attempts < MAX_ATTEMPTS) {
        await new Promise(r => setTimeout(r, 2000));
        attempts++;

        let pollData;
        if (electronAPI) {
          const pollRes = await electronAPI.replicate({
            url: `https://api.replicate.com/v1/predictions/${p.id}`,
            method: 'GET',
            headers: { 'Authorization': `Token ${replicateKey}` }
          });
          if (pollRes.ok) pollData = pollRes.data;
        } else {
          const pollRes = await fetch(`/api/replicate/${p.id}`, {
            headers: { 'Authorization': `Token ${replicateKey}` }
          });
          if (pollRes.ok) pollData = await pollRes.json();
        }

        if (pollData) {
          p = pollData;
          console.log(`Polling Replicate... Status: ${p.status}`);
        } else {
          console.warn("Poll failed, retrying...");
        }
      }

      if (p.status === 'succeeded' && p.output) {
        // Output is array of URLs
        processedUrl = Array.isArray(p.output) ? p.output[0] : p.output;
        console.log("Aging Successful:", processedUrl);
      } else {
        console.error("Aging Verification Failed:", p.status, p.error);
        alert(`Aging failed: ${p.error || p.status || "Timeout"}`);
      }

      setData(prev => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          avatar: {
            originalUrl,
            agedUrl: processedUrl,
            isGenerating: false
          }
        }
      }));

    } catch (e) {
      console.error("Aging Exception", e);
      alert("Failed to generate aged avatar. Check Replicate Key.");
      setData(prev => ({
        ...prev,
        gamification: { ...prev.gamification, avatar: { ...prev.gamification.avatar!, isGenerating: false } }
      }));
    }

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
    resetDailyTimeline,
    toggleDailyGoal,
    logTime,
    setApiKeys, // Expose new function
    startTimer,
    stopTimer,
    updateAvatar,
    setAvatarGenerating: useCallback((isGenerating: boolean) => {
      setData(prev => ({
        ...prev,
        gamification: {
          ...prev.gamification,
          avatar: {
            ...(prev.gamification.avatar || { originalUrl: '', agedUrl: '' }),
            isGenerating
          }
        }
      }));
    }, [])
  };
};