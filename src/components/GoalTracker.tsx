'use client';

import React, { useState, useEffect } from 'react';
import { db, HealthGoal } from '../lib/db';
import { Target, Plus, Trash2, Edit3, CheckCircle2 } from 'lucide-react';

export default function GoalTracker() {
  const [goals, setGoals] = useState<HealthGoal[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [goalSaved, setGoalSaved] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HealthGoal['category']>('exercise');
  const [targetValue, setTargetValue] = useState('');
  const [currentValue, setCurrentValue] = useState('');
  const [unit, setUnit] = useState('workouts');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(getFutureDate(30));

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = () => {
    setGoals(db.getGoals());
  };

  function getFutureDate(daysAhead: number): string {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  }

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const tv = parseFloat(targetValue) || 0;
    const cv = parseFloat(currentValue) || 0;

    if (title.trim() && tv > 0) {
      db.addGoal({
        title: title.trim(),
        category,
        targetValue: tv,
        currentValue: cv,
        unit: unit.trim() || 'units',
        startDate,
        endDate
      });

      // Clear
      setTitle('');
      setTargetValue('');
      setCurrentValue('');
      setUnit('workouts');
      setShowAddForm(false);
      setGoalSaved(true);
      setTimeout(() => setGoalSaved(false), 2000);
      loadGoals();
    }
  };

  const handleUpdateProgress = (id: string) => {
    const val = parseFloat(editValue);
    if (!isNaN(val)) {
      db.updateGoalProgress(id, val);
      setEditingId(null);
      setEditValue('');
      loadGoals();
    }
  };

  const handleDeleteGoal = (id: string) => {
    if (confirm("Are you sure you want to delete this goal?")) {
      db.deleteGoal(id);
      loadGoals();
    }
  };

  const getCategoryColor = (cat: HealthGoal['category']) => {
    switch (cat) {
      case 'weight': return 'text-purple-600 bg-purple-50';
      case 'water': return 'text-sky-600 bg-sky-50';
      case 'exercise': return 'text-emerald-600 bg-emerald-50';
      case 'sleep': return 'text-indigo-600 bg-indigo-50';
      case 'diet': return 'text-pink-600 bg-pink-50';
      default: return 'text-amber-600 bg-amber-50';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Lifestyle Goal Tracker</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Define daily, weekly, or long-term healthy lifestyle goals to maintain compliance streaks.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition shadow-sm text-sm"
        >
          <Plus className="h-4.5 w-4.5" /> {showAddForm ? "Show Goals" : "Create Goal"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Goals Directory */}
        <div className="lg:col-span-2 space-y-4">
          
          {showAddForm ? (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
              <h2 className="font-bold text-lg text-slate-850 dark:text-slate-100 mb-4">Create New Goal</h2>
              
              <form onSubmit={handleAddGoal} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">GOAL TITLE</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., Run 10 kilometers"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">GOAL CATEGORY</label>
                    <select
                      value={category}
                      onChange={e => {
                        setCategory(e.target.value as any);
                        if (e.target.value === 'weight') setUnit('kg');
                        else if (e.target.value === 'water') setUnit('ml');
                        else if (e.target.value === 'exercise') setUnit('workouts');
                        else if (e.target.value === 'sleep') setUnit('hours');
                        else if (e.target.value === 'diet') setUnit('meals');
                        else setUnit('%');
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    >
                      <option value="exercise">Exercise Consistency</option>
                      <option value="weight">Weight target</option>
                      <option value="water">Daily Hydration</option>
                      <option value="sleep">Restful sleep</option>
                      <option value="diet">PCOS Diet meal checks</option>
                      <option value="medication">Pill compliance logs</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">TARGET VALUE</label>
                    <input
                      type="number"
                      required
                      value={targetValue}
                      onChange={e => setTargetValue(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="Target score"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 font-sans">START VALUE</label>
                    <input
                      type="number"
                      required
                      value={currentValue}
                      onChange={e => setCurrentValue(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="Current score"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">UNIT</label>
                    <input
                      type="text"
                      required
                      value={unit}
                      onChange={e => setUnit(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., workouts, ml, kg"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">START DATE</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">END DATE</label>
                    <input
                      type="date"
                      required
                      value={endDate}
                      onChange={e => setEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="w-1/3 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-2 bg-primary hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                  >
                    Save Goal Target
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
              <h2 className="font-bold text-lg text-slate-850 dark:text-slate-100 mb-4">Active Lifestyle Goals</h2>
              
              {goals.length === 0 ? (
                <p className="text-sm text-slate-400 italic">No health goals saved. Click "Create Goal" to set milestones.</p>
              ) : (
                <div className="space-y-4">
                  {goals.map(goal => {
                    const percent = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
                    
                    return (
                      <div
                        key={goal.id}
                        className="p-4 bg-slate-50 rounded-2xl border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800 relative group animate-scale-in"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg shrink-0 ${getCategoryColor(goal.category)}`}>
                              <Target className="h-5 w-5" />
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-slate-850 dark:text-white capitalize">
                                {goal.title}
                              </h4>
                              <p className="text-[10px] text-slate-400">
                                Target: {goal.targetValue} {goal.unit} · Current: {goal.currentValue} {goal.unit}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingId(goal.id);
                                setEditValue(goal.currentValue.toString());
                              }}
                              className="text-slate-400 hover:text-primary p-1 rounded hover:bg-slate-200 transition dark:hover:bg-slate-800"
                              title="Update Progress"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteGoal(goal.id)}
                              className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-slate-250 transition dark:hover:bg-slate-800"
                              title="Delete Goal"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-3.5 flex items-center gap-3">
                          <div className="flex-1 bg-slate-200 rounded-full h-2 dark:bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${percent}%` }}
                              className="bg-primary h-full rounded-full transition-all duration-500"
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-500">{percent}%</span>
                        </div>

                        {/* Inline progress updater */}
                        {editingId === goal.id && (
                          <div className="mt-3 flex items-center gap-2 pt-2 border-t border-dashed border-slate-200/50 dark:border-slate-800 animate-scale-in">
                            <input
                              type="number"
                              value={editValue}
                              onChange={e => setEditValue(e.target.value)}
                              className="w-20 px-2 py-1 text-xs border rounded focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                              placeholder="New val"
                            />
                            <button
                              onClick={() => handleUpdateProgress(goal.id)}
                              className="px-3 py-1 bg-primary text-white font-bold rounded text-[10px] hover:bg-purple-700 transition"
                            >
                              Update Progress
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-[10px] border px-2 py-1 rounded text-slate-500 hover:bg-slate-100 transition dark:border-slate-700 dark:hover:bg-slate-800"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Motivational Side panel */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="font-bold text-lg text-slate-850 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Focus-Driven Habits
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              Women with PCOS often experience motivational blocks due to hormonal mood disruptions. Goal parameters provide concrete check-points, creating small dopaminergic spikes that sustain healthy eating and exercise consistency over weeks.
            </p>
          </div>

          <div className="text-[9px] text-slate-400 dark:text-slate-500 leading-tight border-t border-slate-100 pt-3 mt-4 dark:border-slate-800">
            *Lifestyle goals help maintain streak adherence and build healthy long term behavioral shifts.
          </div>
        </div>

      </div>

      {goalSaved && (
        <div className="fixed bottom-4 right-4 bg-emerald-500 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5 font-semibold text-xs animate-scale-in">
          Goal registered successfully!
        </div>
      )}

    </div>
  );
}
