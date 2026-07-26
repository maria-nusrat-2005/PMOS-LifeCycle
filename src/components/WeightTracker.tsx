'use client';

import React, { useState, useEffect } from 'react';
import { db, WeightLog, UserProfile } from '../lib/db';
import { Save, AlertCircle, Info, Scale } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

export default function WeightTracker() {
  const [profile, setProfile] = useState<UserProfile>(db.getProfile());
  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [weightSaved, setWeightSaved] = useState(false);

  // Form inputs
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Target values
  const [targetWeight, setTargetWeight] = useState(70); // default goal

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setProfile(db.getProfile());
    const list = db.getWeightLogs();
    setLogs(list);

    // Default weight input to current profile weight
    const currentProfile = db.getProfile();
    setWeight(currentProfile.weight.toString());

    // Try finding today's waist circumference if logged
    const todayLog = list.find(l => l.date === date);
    if (todayLog && todayLog.waistCircumference) {
      setWaist(todayLog.waistCircumference.toString());
    } else {
      setWaist('88'); // Seed average
    }

    // Load target weight from goals if available
    const goals = db.getGoals();
    const weightGoal = goals.find(g => g.category === 'weight');
    if (weightGoal) {
      setTargetWeight(weightGoal.targetValue);
    }
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(weight);
    const wc = waist ? parseFloat(waist) : undefined;
    if (w > 0) {
      db.addWeightLog(w, wc, date);
      setWeightSaved(true);
      setTimeout(() => setWeightSaved(false), 3000);
      loadData();
    }
  };

  // BMI calculations
  const calculateBMIInfo = () => {
    const currentWeight = profile.weight;
    const heightM = profile.height / 100;
    const bmi = parseFloat((currentWeight / (heightM * heightM)).toFixed(1));

    let category = "Normal weight";
    let color = "text-green-600";
    if (bmi < 18.5) {
      category = "Underweight";
      color = "text-amber-500";
    } else if (bmi >= 25 && bmi < 29.9) {
      category = "Overweight";
      color = "text-amber-500";
    } else if (bmi >= 30) {
      category = "Obese";
      color = "text-red-500";
    }

    return { bmi, category, color };
  };

  const bmiInfo = calculateBMIInfo();

  const getChartData = () => {
    // Format logs for line chart
    return logs.map(l => {
      const d = new Date(l.date);
      return {
        ...l,
        target: targetWeight,
        displayDate: d.toLocaleDateString(undefined, {month: 'short', day: 'numeric'})
      };
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Weight & BMI Tracker</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor weight parameters. Slow, steady weight reduction is vital in reducing insulin levels and restoring normal periods in overweight PCOS patients.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Weight</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {profile.weight} <span className="text-sm font-medium text-slate-400 font-sans">kg</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">Target weight: {targetWeight} kg</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Height</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {profile.height} <span className="text-sm font-medium text-slate-400">cm</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">Used for BMI scaling</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Body Mass Index (BMI)</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {bmiInfo.bmi}
          </p>
          <p className={`text-xs mt-2 font-semibold ${bmiInfo.color}`}>{bmiInfo.category}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Waist Circumference</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {logs[logs.length - 1]?.waistCircumference || "N/A"} <span className="text-sm font-medium text-slate-400">cm</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">Marker for abdominal fat</p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weight Log Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
              <Scale className="h-5 w-5 text-primary" /> Log Body Metrics
            </h2>

            <form onSubmit={handleSaveLog} className="space-y-4">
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
                <label className="block text-xs font-semibold text-slate-400 mb-1">WEIGHT (KG)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={weight}
                  onChange={e => setWeight(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="e.g., 75.4"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">WAIST CIRCUMFERENCE (CM) - OPTIONAL</label>
                <input
                  type="number"
                  step="0.5"
                  value={waist}
                  onChange={e => setWaist(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="e.g., 88.0"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition shadow-sm"
                >
                  Save Metrics Log
                </button>
              </div>

              {weightSaved && (
                <div className="text-center text-xs text-green-600 font-semibold mt-2">
                  Body weight entry saved successfully!
                </div>
              )}
            </form>
          </div>

          <div className="mt-6 p-3 bg-red-50 border border-red-100 rounded-xl flex gap-2 dark:bg-red-950/15 dark:border-red-900/30">
            <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-red-700 leading-normal dark:text-red-400">
              <strong>Medical Note:</strong> Rapid changes in weight are not typical. Avoid overly restrictive crash dieting which increases stress/cortisol and stalls cycles.
            </p>
          </div>
        </div>

        {/* Weight Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">Weight Trend over Time</h2>
          <p className="text-xs text-slate-400 mb-6">Visual tracking of your weight compared to your health goal.</p>

          <div className="h-72 w-full mt-2 text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="displayDate" stroke="#94a3b8" />
                <YAxis domain={['auto', 'auto']} stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="weight" stroke="#7C3AED" activeDot={{ r: 6 }} name="Logged Weight (kg)" strokeWidth={2.5} />
                <Line type="monotone" dataKey="target" stroke="#EC4899" strokeDasharray="5 5" name="Target Goal (kg)" strokeWidth={1.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2 dark:bg-blue-950/15 dark:border-blue-900/30">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-700 leading-normal dark:text-blue-400 font-medium">
              Losing as little as 5% to 10% of total body weight has been shown to improve menstrual regularity, hirsutism, and clinical biochemical profiles in women with PCOS.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
