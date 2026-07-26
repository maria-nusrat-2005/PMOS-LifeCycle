'use client';

import React, { useState, useEffect } from 'react';
import { db, UserProfile, PeriodLog, Medication, WaterLog, SleepLog, ExerciseLog } from '../lib/db';
import {
  Calendar,
  Droplet,
  Activity,
  Moon,
  Smile,
  AlertTriangle,
  Flame,
  Award,
  Sparkles,
  CheckCircle,
  Plus
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [profile, setProfile] = useState<UserProfile>(db.getProfile());
  const [wellnessScore, setWellnessScore] = useState(85);
  const [cycleStats, setCycleStats] = useState<any>({});
  const [todayWater, setTodayWater] = useState(0);
  const [todaySleep, setTodaySleep] = useState<SleepLog | null>(null);
  const [todayExercise, setTodayExercise] = useState<ExerciseLog[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [medLogs, setMedLogs] = useState<any[]>([]);
  const [todayMood, setTodayMood] = useState<number>(3); // Default moderate mood
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [streak, setStreak] = useState(7);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const prof = db.getProfile();
    setProfile(prof);

    // Calculate score
    const score = db.calculateWellnessScore(todayStr);
    setWellnessScore(score);

    // Cycle stats
    const stats = db.getCycleStats();
    setCycleStats(stats);

    // Water logs
    const water = db.getWaterLogs(todayStr);
    const totalWater = water.reduce((sum, w) => sum + w.amountMl, 0);
    setTodayWater(totalWater);

    // Sleep logs
    const sleepList = db.getSleepLogs();
    const sleepToday = sleepList.find(s => s.date === todayStr) || null;
    setTodaySleep(sleepToday);

    // Exercise logs
    const exercises = db.getExerciseLogs();
    const exToday = exercises.filter(e => e.date === todayStr);
    setTodayExercise(exToday);

    // Medications
    const meds = db.getMedications().filter(m => m.active);
    setMedications(meds);

    // Medications logs today
    const logs = db.getMedicationLogs(todayStr);
    setMedLogs(logs);

    // Today mood
    const symptoms = db.getSymptomLogs();
    const todayS = symptoms.find(s => s.date === todayStr);
    if (todayS) {
      setTodayMood(todayS.energyLevel || 3);
    } else {
      setTodayMood(3);
    }

    // Streak calculation (mock based on logging frequency)
    setStreak(8);

    // Generate dynamic suggestions based on logged stats
    generateSuggestions(totalWater, exToday, sleepToday, logs, meds);
  };

  const generateSuggestions = (
    water: number,
    exercises: ExerciseLog[],
    sleep: SleepLog | null,
    medLogsToday: any[],
    medsToday: Medication[]
  ) => {
    const suggestions: string[] = [];

    if (water < 2000) {
      suggestions.push("Hydration alert: Try drinking 1-2 more glasses of water today. Proper hydration helps decrease hormone-induced bloating and improves energy levels.");
    } else {
      suggestions.push("Excellent work on hydration! Drinking 2L+ of water supports kidney function and liver metabolism to process excess hormone levels.");
    }

    if (exercises.length === 0) {
      suggestions.push("Activity: Consider a 20-minute gentle yoga session or brisk walk. Light muscle contraction activates GLUT4 receptors to absorb blood sugar without requiring insulin.");
    } else {
      suggestions.push("Kudos on working out! Exercise significantly boosts muscle insulin sensitivity, helping to lower blood androgen levels.");
    }

    if (sleep && sleep.hours < 7) {
      suggestions.push("Sleep quality check: Lacking sleep increases cortisol levels, which can worsen insulin resistance and carb cravings tomorrow. Prioritize a wind-down routine tonight.");
    }

    const takenCount = medLogsToday.filter(l => l.taken).length;
    if (medsToday.length > 0 && takenCount < medsToday.length) {
      suggestions.push(`Medication check: You have taken ${takenCount}/${medsToday.length} of your medications/supplements. Consistently taking inositol and prescribed meds regulates ovulation patterns.`);
    }

    setAiSuggestions(suggestions);
  };

  const addWater = (amount: number) => {
    db.addWaterLog(amount, todayStr);
    loadDashboardData();
  };

  const resetWater = () => {
    db.resetWaterLog(todayStr);
    loadDashboardData();
  };

  const handleMedToggle = (medId: string, name: string, currentlyTaken: boolean) => {
    db.logMedicationDose(medId, name, !currentlyTaken, todayStr);
    loadDashboardData();
  };

  const logSleep = (hours: number, quality: number) => {
    db.addSleepLog(hours, quality, todayStr);
    loadDashboardData();
  };

  // Quick Mood log - we'll save this into symptom log for today
  const logMood = (val: number) => {
    setTodayMood(val);
    const symptoms = db.getSymptomLogs();
    const todayS = symptoms.find(s => s.date === todayStr);
    
    // Construct default symptoms or edit current
    const baseSymptoms = todayS || {
      date: todayStr,
      acne: 0, oilySkin: 0, pigmentation: 0,
      hairFall: 0, facialHair: 0, scalpThinning: 0,
      fatigue: 0, bloating: 0, weightGain: 0, pelvicPain: 0, headache: 0,
      moodSwings: 5 - val, // higher severity if low mood
      anxiety: 0, stress: 0, depression: 0,
      sleepQuality: todaySleep?.quality || 3,
      energyLevel: val,
      foodCravings: 0
    };
    
    baseSymptoms.moodSwings = Math.max(0, 5 - val);
    baseSymptoms.energyLevel = val;

    db.addSymptomLog(baseSymptoms);
    db.calculateWellnessScore(todayStr);
    loadDashboardData();
  };

  const getMoodLabel = (val: number) => {
    switch (val) {
      case 5: return 'Stunning';
      case 4: return 'Good';
      case 3: return 'Okay / Neutral';
      case 2: return 'Tired / Moody';
      case 1: return 'Very Low / Crampy';
      default: return 'Neutral';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-primary to-secondary p-6 rounded-2xl text-white shadow-lg">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold">Hello, {profile.name}!</h1>
            <span className="px-2.5 py-0.5 bg-white/20 text-white rounded-full text-[10px] font-bold border border-white/10 backdrop-blur shrink-0 mt-0.5">
              Current Mood: {getMoodLabel(todayMood)}
            </span>
          </div>
          <p className="text-white/80 mt-1 text-sm md:text-base">
            Your body dashboard is updated. Regular patterns build healthy cycles.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white/10 px-4 py-2.5 rounded-xl border border-white/20 backdrop-blur">
          <Flame className="h-6 w-6 text-amber-300 animate-pulse" />
          <div>
            <div className="text-xs uppercase tracking-wider opacity-85">Habit Streak</div>
            <div className="font-bold text-lg">{streak} Days Consistent</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Wellness score and Cycle prediction */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Wellness Score Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between items-center text-center">
          <div className="w-full flex justify-between items-center mb-2">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Award className="h-5 w-5 text-primary" /> Wellness Score
            </h2>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 text-primary dark:bg-purple-900/30">
              Lifestyle Index
            </span>
          </div>

          <div className="relative my-4 flex items-center justify-center">
            {/* Circular progress bar simulator */}
            <div className="w-36 h-36 rounded-full border-[10px] border-slate-100 flex flex-col items-center justify-center dark:border-slate-800">
              <span className="text-4xl font-extrabold text-slate-900 dark:text-white">{wellnessScore}</span>
              <span className="text-xs text-slate-400 mt-1">out of 100</span>
            </div>
            {/* Glow effect based on score */}
            <div className="absolute inset-0 bg-primary/5 rounded-full filter blur-xl -z-10" />
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-4">
            Calculated from your water intake, exercise consistency, sleep quality, medication adherence, and dietary logs today. Keep tracking to maintain a high score!
          </p>
        </div>

        {/* Cycle Summary Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-secondary" /> Menstrual Cycle
            </h2>
            <button
              onClick={() => onNavigate('period')}
              className="text-xs font-medium text-secondary hover:underline"
            >
              Logs & Calendar
            </button>
          </div>

          <div className="my-4 space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
              <span className="text-sm text-slate-500 dark:text-slate-400">Average Cycle</span>
              <span className="font-semibold text-slate-950 dark:text-slate-50">
                {cycleStats.averageCycleLength} days
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
              <span className="text-sm text-slate-500 dark:text-slate-400">Status</span>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                cycleStats.isIrregular 
                  ? "bg-amber-50 text-amber-600 dark:bg-amber-950/20" 
                  : "bg-green-50 text-green-600 dark:bg-green-950/20"
              }`}>
                {cycleStats.status}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-slate-500 dark:text-slate-400">Next Estimated Period</span>
              <span className="font-semibold text-slate-950 dark:text-slate-50">
                {cycleStats.nextPredictedDate ? new Date(cycleStats.nextPredictedDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : "N/A"}
              </span>
            </div>
          </div>

          {cycleStats.isIrregular && (
            <div className="p-3 bg-amber-50 rounded-xl flex gap-2 items-start border border-amber-100 dark:bg-amber-950/10 dark:border-amber-900/30">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-700 leading-normal dark:text-amber-500">
                <strong>PCOS Alert:</strong> Cycle predictions are estimates. Your irregular period history suggests variation. Rely on physical cues or consult your doctor.
              </p>
            </div>
          )}
        </div>

        {/* AI Lifestyle Coach Recommendations */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" /> AI Suggestions
            </h2>
            <button
              onClick={() => onNavigate('coach')}
              className="text-xs font-medium text-accent hover:underline flex items-center gap-1"
            >
              Ask Coach
            </button>
          </div>

          <div className="my-4 flex-1 space-y-3 max-h-48 overflow-y-auto pr-1">
            {aiSuggestions.map((suggestion, i) => (
              <div key={i} className="p-2.5 bg-sky-50/50 rounded-xl border border-sky-100/50 flex gap-2 text-[11px] text-slate-600 leading-relaxed dark:bg-slate-800/40 dark:border-slate-800 dark:text-slate-300">
                <span className="text-accent shrink-0">✦</span>
                <p>{suggestion}</p>
              </div>
            ))}
          </div>

          <div className="text-[9px] text-slate-400 dark:text-slate-500 leading-snug border-t border-slate-50 pt-2 dark:border-slate-800">
            *Disclaimer: All AI guidance is educational and does not constitute medical advice, diagnosis, or treatment.
          </div>
        </div>

      </div>

      {/* Today's Log Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Side: Water & Medication Checklists */}
        <div className="space-y-6">
          
          {/* Water Intake log */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Droplet className="h-5 w-5 text-sky-500" /> Water Intake
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={resetWater}
                  className="text-xs px-2.5 py-1 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex-1">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{todayWater} ml logged</span>
                  <span className="text-slate-400">Goal: 2000 ml</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3.5 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, (todayWater / 2000) * 100)}%` }}
                    className="bg-sky-500 h-full rounded-full transition-all duration-500"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={() => addWater(250)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 text-sky-600 rounded-xl hover:bg-sky-100 text-xs font-semibold dark:bg-sky-950/20 dark:text-sky-400 dark:hover:bg-sky-900/30 transition"
                >
                  <Plus className="h-3.5 w-3.5" /> 250ml
                </button>
                <button
                  onClick={() => addWater(500)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500 text-white rounded-xl hover:bg-sky-600 text-xs font-semibold transition"
                >
                  <Plus className="h-3.5 w-3.5" /> 500ml
                </button>
              </div>
            </div>
          </div>

          {/* Medication Tracker */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-emerald-500" /> Today's Medications & Supplements
              </h3>
              <button
                onClick={() => onNavigate('meds')}
                className="text-xs font-medium text-primary hover:underline"
              >
                Schedule manager
              </button>
            </div>

            {medications.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-2">
                No medications configured. Open the schedule manager to add your regular prescriptions or dietary supplements.
              </p>
            ) : (
              <div className="space-y-2">
                {medications.map(med => {
                  const logged = medLogs.find(l => l.medicationId === med.id);
                  const isTaken = logged ? logged.taken : false;
                  return (
                    <button
                      key={med.id}
                      onClick={() => handleMedToggle(med.id, med.name, isTaken)}
                      className={`w-full flex items-center justify-between p-3 border rounded-xl transition text-left ${
                        isTaken
                          ? "bg-emerald-50/50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/10 dark:border-emerald-900/30 dark:text-emerald-400"
                          : "border-slate-100 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-850 dark:text-slate-300 hover:bg-slate-100/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                          isTaken ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 dark:border-slate-600"
                        }`}>
                          {isTaken && <span className="text-[10px]">✓</span>}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{med.name}</p>
                          <p className="text-xs opacity-75">{med.dosage} · {med.frequency}</p>
                        </div>
                      </div>
                      {isTaken && <span className="text-xs italic text-emerald-600 dark:text-emerald-400">Logged</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Side: Sleep & Mood Quick Tracker */}
        <div className="space-y-6">
          
          {/* Quick Sleep Logger */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
              <Moon className="h-5 w-5 text-indigo-500" /> Sleep Log
            </h3>
            
            {todaySleep ? (
              <div className="flex justify-between items-center p-3 bg-indigo-50/30 rounded-xl border border-indigo-100/40 dark:bg-indigo-950/10 dark:border-indigo-900/20">
                <div>
                  <p className="font-bold text-sm text-slate-800 dark:text-slate-100">{todaySleep.hours} hours slept</p>
                  <p className="text-xs text-slate-400">Quality: {todaySleep.quality} / 5</p>
                </div>
                <span className="text-xs px-2.5 py-0.5 bg-indigo-500 text-white rounded-full">Logged</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">HOURS</label>
                    <select
                      id="sleep-hours"
                      defaultValue="8"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    >
                      {[5, 6, 7, 8, 9, 10, 11, 12].map(h => (
                        <option key={h} value={h}>{h} Hours</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">QUALITY</label>
                    <select
                      id="sleep-quality"
                      defaultValue="4"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    >
                      <option value="5">5/5 Excellent</option>
                      <option value="4">4/5 Restful</option>
                      <option value="3">3/5 Average</option>
                      <option value="2">2/5 Interrupted</option>
                      <option value="1">1/5 Insomnia</option>
                    </select>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const hours = parseFloat((document.getElementById('sleep-hours') as HTMLSelectElement).value);
                    const qual = parseInt((document.getElementById('sleep-quality') as HTMLSelectElement).value);
                    logSleep(hours, qual);
                  }}
                  className="w-full py-2 bg-indigo-500 text-white rounded-xl text-xs font-bold hover:bg-indigo-600 transition"
                >
                  Save Sleep Log
                </button>
              </div>
            )}
          </div>

          {/* Quick Mood/Energy Logger */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-4">
              <Smile className="h-5 w-5 text-amber-500" /> Today's Energy & Mood
            </h3>

            <div className="flex justify-around py-3">
              {[1, 2, 3, 4, 5].map(val => (
                <button
                  key={val}
                  onClick={() => logMood(val)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border transition ${
                    todayMood === val
                      ? "bg-amber-100 border-amber-400 text-amber-600 scale-110 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400"
                      : "border-slate-100 hover:bg-slate-50 dark:border-slate-850 dark:hover:bg-slate-800"
                  }`}
                  title={getMoodLabel(val)}
                >
                  {val === 5 ? '😊' : val === 4 ? '🙂' : val === 3 ? '😐' : val === 2 ? '😔' : '😩'}
                </button>
              ))}
            </div>

            <div className="text-center mt-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                Selected: {getMoodLabel(todayMood)}
              </p>
              <p className="text-[10px] text-slate-400 mt-1">
                Mood inputs automatically catalog in your hormone log to analyze stress/cycle correlations.
              </p>
            </div>
          </div>

          {/* Quick Exercise Tracker */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" /> Today's Exercise
              </h3>
              <button
                onClick={() => onNavigate('exercise')}
                className="text-xs font-medium text-primary hover:underline"
              >
                Log Workout
              </button>
            </div>

            {todayExercise.length === 0 ? (
              <p className="text-sm text-slate-400 italic py-2">
                No exercise logged today yet. Keep moving to support insulin pathways!
              </p>
            ) : (
              <div className="space-y-2">
                {todayExercise.map(ex => (
                  <div key={ex.id} className="flex justify-between items-center p-3 bg-purple-50/30 rounded-xl border border-purple-100/40 dark:bg-purple-950/10 dark:border-purple-900/20">
                    <div>
                      <p className="font-bold text-sm text-slate-800 dark:text-slate-100 capitalize">{ex.activityType}</p>
                      <p className="text-xs text-slate-400">{ex.durationMinutes} mins · {ex.caloriesBurned} kcal</p>
                    </div>
                    <span className="text-xs font-semibold text-primary">{ex.caloriesBurned} kcal burned</span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
