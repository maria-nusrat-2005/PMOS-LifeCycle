'use client';

import React, { useState, useEffect } from 'react';
import { db, SymptomLog } from '../lib/db';
import { Sparkles, Save, CheckCircle, Info } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export default function HormoneTracker() {
  const [logs, setLogs] = useState<SymptomLog[]>([]);
  const [logSaved, setLogSaved] = useState(false);

  // Today's Form State
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [acne, setAcne] = useState(0);
  const [oilySkin, setOilySkin] = useState(0);
  const [pigmentation, setPigmentation] = useState(0);
  const [hairFall, setHairFall] = useState(0);
  const [facialHair, setFacialHair] = useState(0);
  const [scalpThinning, setScalpThinning] = useState(0);
  const [fatigue, setFatigue] = useState(0);
  const [bloating, setBloating] = useState(0);
  const [weightGain, setWeightGain] = useState(0);
  const [pelvicPain, setPelvicPain] = useState(0);
  const [headache, setHeadache] = useState(0);
  const [moodSwings, setMoodSwings] = useState(0);
  const [anxiety, setAnxiety] = useState(0);
  const [stress, setStress] = useState(0);
  const [depression, setDepression] = useState(0);
  const [sleepQuality, setSleepQuality] = useState(3);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [foodCravings, setFoodCravings] = useState(0);

  // Active chart category tab
  const [chartCategory, setChartCategory] = useState<'all' | 'skin' | 'physical' | 'emotional' | 'hair'>('all');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    const list = db.getSymptomLogs();
    setLogs(list);

    // Look if today already has a log and load values
    const todayLog = list.find(l => l.date === date);
    if (todayLog) {
      setAcne(todayLog.acne);
      setOilySkin(todayLog.oilySkin);
      setPigmentation(todayLog.pigmentation);
      setHairFall(todayLog.hairFall);
      setFacialHair(todayLog.facialHair);
      setScalpThinning(todayLog.scalpThinning);
      setFatigue(todayLog.fatigue);
      setBloating(todayLog.bloating);
      setWeightGain(todayLog.weightGain);
      setPelvicPain(todayLog.pelvicPain);
      setHeadache(todayLog.headache);
      setMoodSwings(todayLog.moodSwings);
      setAnxiety(todayLog.anxiety);
      setStress(todayLog.stress);
      setDepression(todayLog.depression);
      setSleepQuality(todayLog.sleepQuality);
      setEnergyLevel(todayLog.energyLevel);
      setFoodCravings(todayLog.foodCravings);
    }
  };

  const handleDateChange = (newDate: string) => {
    setDate(newDate);
    // Find log for this date and update form
    const existingLog = logs.find(l => l.date === newDate);
    if (existingLog) {
      setAcne(existingLog.acne);
      setOilySkin(existingLog.oilySkin);
      setPigmentation(existingLog.pigmentation);
      setHairFall(existingLog.hairFall);
      setFacialHair(existingLog.facialHair);
      setScalpThinning(existingLog.scalpThinning);
      setFatigue(existingLog.fatigue);
      setBloating(existingLog.bloating);
      setWeightGain(existingLog.weightGain);
      setPelvicPain(existingLog.pelvicPain);
      setHeadache(existingLog.headache);
      setMoodSwings(existingLog.moodSwings);
      setAnxiety(existingLog.anxiety);
      setStress(existingLog.stress);
      setDepression(existingLog.depression);
      setSleepQuality(existingLog.sleepQuality);
      setEnergyLevel(existingLog.energyLevel);
      setFoodCravings(existingLog.foodCravings);
    } else {
      // Clear form except default ratings
      setAcne(0); setOilySkin(0); setPigmentation(0);
      setHairFall(0); setFacialHair(0); setScalpThinning(0);
      setFatigue(0); setBloating(0); setWeightGain(0); setPelvicPain(0); setHeadache(0);
      setMoodSwings(0); setAnxiety(0); setStress(0); setDepression(0);
      setSleepQuality(3); setEnergyLevel(3); setFoodCravings(0);
    }
  };

  const handleSaveLog = (e: React.FormEvent) => {
    e.preventDefault();
    db.addSymptomLog({
      date,
      acne, oilySkin, pigmentation,
      hairFall, facialHair, scalpThinning,
      fatigue, bloating, weightGain, pelvicPain, headache,
      moodSwings, anxiety, stress, depression,
      sleepQuality, energyLevel, foodCravings
    });
    setLogSaved(true);
    setTimeout(() => setLogSaved(false), 3000);
    loadLogs();
  };

  // Get data formatted for charts
  const getChartData = () => {
    // Get last 14 logs for readability
    const lastLogs = logs.slice(-14);
    return lastLogs.map(l => {
      const d = new Date(l.date);
      return {
        ...l,
        displayDate: d.toLocaleDateString(undefined, {month: 'short', day: 'numeric'})
      };
    });
  };

  const renderSymptomSlider = (
    label: string,
    value: number,
    onChange: (v: number) => void,
    zeroLabel = "None",
    fiveLabel = "Severe"
  ) => {
    return (
      <div className="space-y-1.5 p-2 bg-slate-50 rounded-xl dark:bg-slate-800/40 border border-slate-100/30">
        <div className="flex justify-between items-center text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-300">{label}</span>
          <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
            value >= 4 ? "bg-red-50 text-red-600" : value >= 2 ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
          }`}>
            {value === 0 ? zeroLabel : value}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="5"
          step="1"
          value={value}
          onChange={e => onChange(parseInt(e.target.value))}
          className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-primary"
        />
        <div className="flex justify-between text-[9px] text-slate-400">
          <span>{zeroLabel}</span>
          <span>Moderate</span>
          <span>{fiveLabel}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Hormone Imbalance Tracker</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track biological markers and symptom severity daily to identify hormone spike correlations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Grid: Symptoms Log Form (Scrollable) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" /> Daily Severity Checklist
            </h2>
            <input
              type="date"
              value={date}
              onChange={e => handleDateChange(e.target.value)}
              className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-750 dark:text-white"
            />
          </div>

          <form onSubmit={handleSaveLog} className="space-y-6">
            
            {/* Skin Symptoms */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-primary uppercase tracking-wider border-l-2 border-primary pl-2">Skin</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderSymptomSlider("Acne & Breakouts", acne, setAcne)}
                {renderSymptomSlider("Oily Skin", oilySkin, setOilySkin)}
                {renderSymptomSlider("Skin Pigmentation", pigmentation, setPigmentation)}
              </div>
            </div>

            {/* Hair Symptoms */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-secondary uppercase tracking-wider border-l-2 border-secondary pl-2">Hair Health</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderSymptomSlider("Hair Fall / Shedding", hairFall, setHairFall)}
                {renderSymptomSlider("Excess Facial Hair", facialHair, setFacialHair, "None", "Hirsutism")}
                {renderSymptomSlider("Scalp Thinning", scalpThinning, setScalpThinning)}
              </div>
            </div>

            {/* Physical Symptoms */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-accent uppercase tracking-wider border-l-2 border-accent pl-2">Physical Well-being</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderSymptomSlider("Fatigue & Low Energy", fatigue, setFatigue)}
                {renderSymptomSlider("Bloating / Water Weight", bloating, setBloating)}
                {renderSymptomSlider("Pelvic Pain / Cramps", pelvicPain, setPelvicPain)}
                {renderSymptomSlider("Headache & Migraine", headache, setHeadache)}
                {renderSymptomSlider("Weight Gain Trend", weightGain, setWeightGain)}
                {renderSymptomSlider("Food Cravings (Sugars)", foodCravings, setFoodCravings)}
              </div>
            </div>

            {/* Emotional Symptoms */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-orange-500 uppercase tracking-wider border-l-2 border-orange-500 pl-2">Emotional Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {renderSymptomSlider("Mood Swings", moodSwings, setMoodSwings)}
                {renderSymptomSlider("Anxiety & Worry", anxiety, setAnxiety)}
                {renderSymptomSlider("Stress / Cortisol levels", stress, setStress)}
                {renderSymptomSlider("Depression / Low Mood", depression, setDepression)}
              </div>
            </div>

            {/* Others (1-5 range) */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-indigo-500 uppercase tracking-wider border-l-2 border-indigo-500 pl-2">Daily Vitality</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderSymptomSlider("Sleep Quality", sleepQuality, setSleepQuality, "Poor", "Amazing")}
                {renderSymptomSlider("Energy Levels", energyLevel, setEnergyLevel, "Tired", "Vibrant")}
              </div>
            </div>

            {/* Submit */}
            <div className="flex justify-end items-center gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              {logSaved && (
                <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold dark:text-green-400">
                  <CheckCircle className="h-4 w-4" /> Log entry saved successfully!
                </div>
              )}
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition shadow-sm"
              >
                <Save className="h-4 w-4" /> Save Symptoms
              </button>
            </div>

          </form>
        </div>

        {/* Right Grid: Symptom Trend Charts */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">Severity Logs Chart</h2>
            <p className="text-xs text-slate-400 mb-6">Historical trends based on your last logged days.</p>
            
            {/* Category tabs */}
            <div className="flex flex-wrap gap-1.5 mb-6">
              {(['all', 'skin', 'physical', 'emotional', 'hair'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setChartCategory(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider border transition ${
                    chartCategory === cat
                      ? "bg-purple-50 border-primary text-primary dark:bg-purple-950/20"
                      : "border-slate-200 text-slate-400 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Line chart container */}
            <div className="h-72 w-full mt-2 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={getChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="displayDate" stroke="#94a3b8" />
                  <YAxis domain={[0, 5]} tickCount={6} stroke="#94a3b8" />
                  <Tooltip />
                  <Legend />
                  
                  {(chartCategory === 'all' || chartCategory === 'skin') && (
                    <Line type="monotone" dataKey="acne" stroke="#7C3AED" activeDot={{ r: 6 }} name="Acne" strokeWidth={2} />
                  )}
                  {(chartCategory === 'all' || chartCategory === 'hair') && (
                    <Line type="monotone" dataKey="hairFall" stroke="#EC4899" name="Hair Fall" strokeWidth={2} />
                  )}
                  {(chartCategory === 'all' || chartCategory === 'physical') && (
                    <Line type="monotone" dataKey="fatigue" stroke="#06B6D4" name="Fatigue" strokeWidth={2} />
                  )}
                  {(chartCategory === 'all' || chartCategory === 'physical') && (
                    <Line type="monotone" dataKey="bloating" stroke="#10B981" name="Bloating" strokeWidth={2} />
                  )}
                  {(chartCategory === 'all' || chartCategory === 'emotional') && (
                    <Line type="monotone" dataKey="moodSwings" stroke="#F59E0B" name="Mood Swings" strokeWidth={2} />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-6 p-3 bg-amber-50 border border-amber-100 rounded-xl flex gap-2 dark:bg-amber-950/15 dark:border-amber-900/30">
            <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-amber-700 leading-normal dark:text-amber-400">
              Evaluating severity curves regularly exposes clinical trends (like mood drops peaking right before flow begins) which aids diagnostic endocrinology discussions.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
