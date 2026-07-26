'use client';

import React, { useState, useEffect } from 'react';
import { db, ExerciseLog } from '../lib/db';
import { Activity, Plus, Trash2, Check, TrendingUp } from 'lucide-react';

export default function ExerciseTracker() {
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [exerciseSaved, setExerciseSaved] = useState(false);

  // Form State
  const [activityType, setActivityType] = useState<ExerciseLog['activityType']>('walking');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Workout templates library shortcut
  const [workoutsList, setWorkoutsList] = useState<any[]>([]);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    setExerciseLogs(db.getExerciseLogs());
    setWorkoutsList(db.getWorkouts());
  };

  const handleAddWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    const dur = parseInt(duration) || 0;
    
    // Auto calculate calories if left blank
    let cal = parseInt(calories) || 0;
    if (cal === 0 && dur > 0) {
      if (activityType === 'walking') cal = dur * 4;
      else if (activityType === 'running') cal = dur * 10;
      else if (activityType === 'yoga') cal = dur * 3;
      else if (activityType === 'gym') cal = dur * 7;
      else if (activityType === 'home workout') cal = dur * 6;
      else if (activityType === 'stretching') cal = dur * 2;
    }

    if (dur > 0) {
      db.addExerciseLog({
        date,
        activityType,
        durationMinutes: dur,
        caloriesBurned: cal,
        notes: notes || undefined
      });

      // Reset
      setDuration('');
      setCalories('');
      setNotes('');
      setExerciseSaved(true);
      setTimeout(() => setExerciseSaved(false), 2000);
      loadLogs();
    }
  };

  const handleDeleteWorkout = (id: string) => {
    db.deleteExerciseLog(id);
    loadLogs();
  };

  const handleQuickAddWorkout = (workout: any) => {
    let cal = workout.durationMinutes * 5; // default estimate
    if (workout.type.toLowerCase().includes('yoga')) cal = workout.durationMinutes * 3;
    if (workout.type.toLowerCase().includes('walking')) cal = workout.durationMinutes * 4;
    if (workout.type.toLowerCase().includes('gym')) cal = workout.durationMinutes * 7;

    db.addExerciseLog({
      date: new Date().toISOString().split('T')[0],
      activityType: workout.type.toLowerCase() as any,
      durationMinutes: workout.durationMinutes,
      caloriesBurned: cal,
      notes: `Quick log: ${workout.title}`
    });
    loadLogs();
  };

  // Get active workout days for past 7 days to display consistency grid
  const getWeeklyConsistency = () => {
    const today = new Date();
    const list = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const hasWorkout = exerciseLogs.some(e => e.date === dateStr);
      
      list.push({
        dayName: d.toLocaleDateString(undefined, {weekday: 'narrow'}),
        date: dateStr,
        active: hasWorkout
      });
    }
    return list;
  };

  const consistency = getWeeklyConsistency();
  const totalBurnedThisWeek = exerciseLogs
    .slice(0, 7)
    .reduce((sum, e) => sum + e.caloriesBurned, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Exercise & Fitness Tracker</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Plan low-stress workouts and monitor consistency. Steady moderate exercise improves mitochondrial insulin uptake, reducing ovarian androgen levels.
        </p>
      </div>

      {/* Fitness summary counters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Weekly Calorie Burn</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white flex items-center gap-2">
            {totalBurnedThisWeek} <span className="text-sm font-medium text-slate-400">kcal</span>
          </p>
          <div className="flex items-center gap-1 text-xs text-green-600 mt-2 font-semibold">
            <TrendingUp className="h-4 w-4" /> Active metabolic output
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans">Active Workouts (7 Days)</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {exerciseLogs.filter(e => {
              const diff = Math.abs(new Date().getTime() - new Date(e.date).getTime());
              return diff / (1000 * 60 * 60 * 24) <= 7;
            }).length} <span className="text-sm font-medium text-slate-400">sessions</span>
          </p>
          <p className="text-xs text-slate-405 mt-2">Target: 4-5 workouts per week</p>
        </div>

        {/* Weekly Consistency Visualizer */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">7-Day Consistency Grid</span>
          <div className="flex justify-between items-center mt-3">
            {consistency.map((day, idx) => (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-450 uppercase">{day.dayName}</span>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center border transition ${
                  day.active
                    ? "bg-green-500 border-green-500 text-white shadow-sm"
                    : "bg-slate-50 border-slate-200 text-slate-300 dark:bg-slate-800 dark:border-slate-700"
                }`}>
                  {day.active && <Check className="h-4.5 w-4.5 font-bold" />}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Exercise Logger Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" /> Log Fitness Activity
          </h2>

          <form onSubmit={handleAddWorkout} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">DATE</label>
              <input
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">ACTIVITY TYPE</label>
              <select
                value={activityType}
                onChange={e => setActivityType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
              >
                <option value="walking">Walking</option>
                <option value="running">Running</option>
                <option value="yoga">Yoga</option>
                <option value="gym">Gym / Weights</option>
                <option value="home workout">Home Workout</option>
                <option value="stretching">Stretching</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 font-sans">DURATION (MINS)</label>
                <input
                  type="number"
                  required
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="e.g., 30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">CALORIES (OPTIONAL)</label>
                <input
                  type="number"
                  value={calories}
                  onChange={e => setCalories(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="Auto if empty"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">SESSION NOTES</label>
              <input
                type="text"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                placeholder="How did you feel? (e.g., Energized)"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition shadow-sm text-sm"
              >
                Log Workout
              </button>
            </div>

            {exerciseSaved && (
              <div className="text-center text-xs text-green-600 font-semibold mt-2">
                Workout logged successfully!
              </div>
            )}
          </form>
        </div>

        {/* Workout Library shortcuts & History list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* PCOS Workout Templates */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Recommended PCOS Workout Library</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workoutsList.map(workout => (
                <div key={workout.id} className="p-3 bg-purple-50/20 border border-purple-100/50 rounded-xl dark:bg-purple-950/10 dark:border-purple-900/30 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold uppercase bg-purple-100 text-primary px-2 py-0.5 rounded dark:bg-purple-900/40">
                        {workout.level} · {workout.type}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">{workout.durationMinutes} mins</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-850 mt-1 dark:text-white">{workout.title}</h4>
                    <p className="text-[10px] text-slate-500 leading-normal mt-1">{workout.description}</p>
                    <p className="text-[9px] text-slate-500 leading-normal italic mt-1.5">
                      <strong>PCOS Benefit:</strong> {workout.benefits}
                    </p>
                  </div>
                  <button
                    onClick={() => handleQuickAddWorkout(workout)}
                    className="w-full mt-3 py-1.5 bg-primary/10 hover:bg-primary text-primary hover:text-white text-xs font-bold rounded-lg transition"
                  >
                    Quick Log Finished Session
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Exercise History */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 mb-4">Workout Log History</h3>
            {exerciseLogs.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No fitness sessions logged yet.</p>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {exerciseLogs.map(log => {
                  const d = new Date(log.date);
                  return (
                    <div key={log.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800 group animate-scale-in">
                      <div>
                        <p className="font-bold text-sm text-slate-800 dark:text-slate-100 capitalize">{log.activityType}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Date: {d.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})} · Duration: {log.durationMinutes} mins · Burned: {log.caloriesBurned} kcal
                        </p>
                        {log.notes && <p className="text-xs text-slate-500 italic mt-1 font-sans">"{log.notes}"</p>}
                      </div>
                      <button
                        onClick={() => handleDeleteWorkout(log.id)}
                        className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
