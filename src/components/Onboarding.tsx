'use client';

import React, { useState } from 'react';
import { db, UserProfile } from '../lib/db';
import { User, Activity, CheckSquare, Heart } from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>(db.getProfile());
  const [habitInput, setHabitInput] = useState('');
  const [medInput, setMedInput] = useState('');

  const handleProfileChange = (key: keyof UserProfile, value: any) => {
    setProfile(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const addHabit = () => {
    if (habitInput.trim() && !profile.lifestyleHabits.includes(habitInput.trim())) {
      handleProfileChange('lifestyleHabits', [...profile.lifestyleHabits, habitInput.trim()]);
      setHabitInput('');
    }
  };

  const removeHabit = (habit: string) => {
    handleProfileChange('lifestyleHabits', profile.lifestyleHabits.filter(h => h !== habit));
  };

  const addMed = () => {
    if (medInput.trim() && !profile.currentMedications.includes(medInput.trim())) {
      handleProfileChange('currentMedications', [...profile.currentMedications, medInput.trim()]);
      setMedInput('');
    }
  };

  const removeMed = (med: string) => {
    handleProfileChange('currentMedications', profile.currentMedications.filter(m => m !== med));
  };

  const selectGoal = (goal: string) => {
    if (profile.goals.includes(goal)) {
      handleProfileChange('goals', profile.goals.filter(g => g !== goal));
    } else {
      handleProfileChange('goals', [...profile.goals, goal]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    } else {
      db.updateProfile(profile);
      onComplete();
    }
  };

  const goalsList = [
    "Regulate cycle",
    "Lose weight",
    "Manage acne",
    "Reduce hair fall",
    "Reduce daily bloating",
    "Improve sleep quality",
    "Increase energy levels",
    "Reduce food cravings",
    "Pregnancy planning",
    "Fertility preparation"
  ];

  return (
    <div className="min-h-screen bg-pcos-bg flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 dark:bg-slate-950">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl border border-purple-50 dark:bg-slate-900 dark:border-slate-800 animate-slide-up">
        
        {/* Header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center dark:bg-purple-900/30">
            <Heart className="h-6 w-6 text-primary" />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-slate-50">
            Welcome to PMOS
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Let's personalize your hormone & lifestyle companion
          </p>
        </div>

        {/* Progress bar */}
        <div className="relative">
          <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-purple-100 dark:bg-slate-800">
            <div
              style={{ width: `${(step / 3) * 100}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary transition-all duration-300"
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span className={step >= 1 ? "font-bold text-primary" : ""}>Basics</span>
            <span className={step >= 2 ? "font-bold text-primary" : ""}>Health Profile</span>
            <span className={step >= 3 ? "font-bold text-primary" : ""}>Goals</span>
          </div>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" /> About You
              </h3>
              
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={profile.name}
                  onChange={e => handleProfileChange('name', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="Your Name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    required
                    min="12"
                    max="100"
                    value={profile.age || ''}
                    onChange={e => handleProfileChange('age', parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Marital Status
                  </label>
                  <select
                    value={profile.maritalStatus}
                    onChange={e => handleProfileChange('maritalStatus', e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  >
                    <option value="unmarried">Unmarried</option>
                    <option value="married">Married</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    required
                    value={profile.height || ''}
                    onChange={e => handleProfileChange('height', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="165"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    required
                    step="0.1"
                    value={profile.weight || ''}
                    onChange={e => handleProfileChange('weight', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="75"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" /> PCOS Diagnosis & Meds
              </h3>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  PCOS Diagnosis Date (Approximate)
                </label>
                <input
                  type="date"
                  value={profile.diagnosisDate}
                  onChange={e => handleProfileChange('diagnosisDate', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Current Medications / Supplements
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={medInput}
                    onChange={e => setMedInput(e.target.value)}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="e.g., Metformin 500mg"
                  />
                  <button
                    type="button"
                    onClick={addMed}
                    className="px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-purple-700 transition"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.currentMedications.map(med => (
                    <span
                      key={med}
                      className="px-3 py-1 bg-purple-50 text-primary border border-purple-100 text-xs rounded-full flex items-center gap-1 dark:bg-purple-900/20 dark:border-purple-800/40"
                    >
                      {med}
                      <button
                        type="button"
                        onClick={() => removeMed(med)}
                        className="hover:text-red-500 font-bold text-[10px]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                  Lifestyle Habits / Work Environment
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={habitInput}
                    onChange={e => setHabitInput(e.target.value)}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="e.g., Sedentary Job, High Stress"
                  />
                  <button
                    type="button"
                    onClick={addHabit}
                    className="px-4 py-2 rounded-lg bg-primary text-white font-medium hover:bg-purple-700 transition"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {profile.lifestyleHabits.map(habit => (
                    <span
                      key={habit}
                      className="px-3 py-1 bg-pink-50 text-secondary border border-pink-100 text-xs rounded-full flex items-center gap-1 dark:bg-pink-900/20 dark:border-pink-800/40"
                    >
                      {habit}
                      <button
                        type="button"
                        onClick={() => removeHabit(habit)}
                        className="hover:text-red-500 font-bold text-[10px]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-primary" /> Focus Areas & Goals
              </h3>

              <div className="max-h-60 overflow-y-auto space-y-2 border border-slate-100 p-3 rounded-lg dark:border-slate-800 dark:bg-slate-950">
                {goalsList.map(g => {
                  const selected = profile.goals.includes(g);
                  return (
                    <button
                      type="button"
                      key={g}
                      onClick={() => selectGoal(g)}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition flex items-center justify-between ${
                        selected
                          ? "bg-purple-50 border-primary text-primary font-medium dark:bg-purple-950/40 dark:border-purple-800"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900"
                      }`}
                    >
                      {g}
                      {selected && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="w-1/3 py-2 px-4 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              className={`py-2.5 px-4 rounded-lg text-sm font-medium text-white bg-primary hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition ${
                step > 1 ? "w-2/3" : "w-full"
              }`}
            >
              {step === 3 ? "Complete Onboarding" : "Continue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
