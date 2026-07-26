'use client';

import React, { useState, useEffect } from 'react';
import { db, FoodItem, WorkoutTemplate, EducationalArticle } from '../lib/db';
import { BookOpen, Apple, Activity, Search, Calculator, Heart, Info, ArrowLeft } from 'lucide-react';
import ThemedLogo from './ThemedLogo';

interface PublicViewerProps {
  onBackToLogin: () => void;
}

export default function PublicViewer({ onBackToLogin }: PublicViewerProps) {
  const [activeTab, setActiveTab] = useState<'articles' | 'foods' | 'workouts' | 'estimator'>('articles');
  
  // Data State
  const [articles, setArticles] = useState<EducationalArticle[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutTemplate[]>([]);

  // Search State
  const [foodSearch, setFoodSearch] = useState('');

  // Cycle Estimator State
  const [cycleInputs, setCycleInputs] = useState<string[]>(['32', '45', '38', '']);
  const [estimationResult, setEstimationResult] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    // If Supabase queries fail (e.g. table not seeded yet), handle fallback
    try {
      setArticles(await db.getArticles());
      setFoods(await db.getFoodDatabase());
      setWorkouts(await db.getWorkouts());
    } catch (e) {
      console.warn("Could not load public catalog from Supabase. Ensure supabase_schema.sql was run in the dashboard.", e);
    }
  };

  // Run Estimator calculations in guest mode
  const calculateCycleSandbox = () => {
    const vals = cycleInputs
      .map(v => parseInt(v))
      .filter(v => !isNaN(v) && v > 0);

    if (vals.length === 0) return;

    const avgLength = Math.round(vals.reduce((s, c) => s + c, 0) / vals.length);
    const isIrregular = vals.some(v => v > 38 || v < 21) ||
                        (vals.length > 1 && (Math.max(...vals) - Math.min(...vals)) > 7);

    // estimate next date from today
    const predicted = new Date();
    predicted.setDate(predicted.getDate() + avgLength);
    const dateStr = predicted.toLocaleDateString(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });

    setEstimationResult({
      avgLength,
      isIrregular,
      dateStr
    });
  };

  const updateCycleInput = (idx: number, val: string) => {
    const next = [...cycleInputs];
    next[idx] = val;
    setCycleInputs(next);
  };

  const addCycleField = () => {
    setCycleInputs([...cycleInputs, '']);
  };

  const filteredFoods = foods.filter(food =>
    food.name.toLowerCase().includes(foodSearch.toLowerCase()) ||
    food.subcategory.toLowerCase().includes(foodSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-xs flex flex-col justify-between">
      
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-100 dark:bg-slate-900 dark:border-slate-800 shrink-0">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <button
              onClick={onBackToLogin}
              className="p-1.5 rounded-lg border text-slate-400 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <ThemedLogo mode="horizontal" className="h-10 w-auto" />
          </div>

          <div className="flex gap-2">
            <span className="px-3 py-1 bg-purple-50 text-primary border border-purple-100 rounded-full text-[10px] font-bold dark:bg-purple-950/20 dark:border-purple-800/40 shrink-0">
              Read-Only Viewer
            </span>
            <button
              onClick={onBackToLogin}
              className="text-[10px] bg-primary hover:bg-purple-700 text-white font-bold px-3 py-1 rounded-lg transition"
            >
              Login / Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8 space-y-6">
        
        {/* Hub introduction banner */}
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-2xl border border-purple-100/40 dark:border-purple-900/10">
          <h2 className="text-xl font-bold text-slate-850 dark:text-white">PCOS Reference Guides & Clinical Calculators</h2>
          <p className="text-slate-500 mt-1 dark:text-slate-400 leading-normal">
            Explore resources compiled by our health team. To log your personal logs, access AI coaching stacks, and export PDFs for your doctor, create a free PMOS account.
          </p>
        </div>

        {/* Tab switcher buttons */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
          <button
            onClick={() => setActiveTab('articles')}
            className={`py-3 font-semibold text-xs border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'articles' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
            }`}
          >
            <BookOpen className="h-4 w-4" /> Educational Articles
          </button>
          <button
            onClick={() => setActiveTab('foods')}
            className={`py-3 font-semibold text-xs border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'foods' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
            }`}
          >
            <Apple className="h-4 w-4" /> PCOS Food Guide
          </button>
          <button
            onClick={() => setActiveTab('workouts')}
            className={`py-3 font-semibold text-xs border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'workouts' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
            }`}
          >
            <Activity className="h-4 w-4" /> Exercise Libraries
          </button>
          <button
            onClick={() => setActiveTab('estimator')}
            className={`py-3 font-semibold text-xs border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'estimator' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
            }`}
          >
            <Calculator className="h-4 w-4" /> Cycle Sandbox Estimator
          </button>
        </div>

        {/* Dynamic Display Panels */}
        <div className="mt-4">
          
          {/* ARTICLES */}
          {activeTab === 'articles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articles.length === 0 ? (
                <p className="text-sm text-slate-400 italic col-span-2">No educational articles seeded. Check database setup.</p>
              ) : (
                articles.map(art => (
                  <div key={art.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-3">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-primary uppercase bg-purple-50 px-2 py-0.5 rounded dark:bg-purple-900/30">
                        {art.category}
                      </span>
                      <span className="text-slate-400 font-semibold">{art.readTime}</span>
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-850 dark:text-white leading-snug">{art.title}</h3>
                    <p className="text-slate-500 leading-normal text-xs">{art.summary}</p>
                    <div className="bg-slate-50 p-3.5 rounded-xl text-slate-600 dark:bg-slate-950 dark:text-slate-350 leading-relaxed font-sans mt-2">
                      {art.content}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* FOODS DATABASE */}
          {activeTab === 'foods' && (
            <div className="space-y-4">
              <div className="relative max-w-md">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <Search className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={foodSearch}
                  onChange={e => setFoodSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border rounded-xl dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none"
                  placeholder="Search ingredient guide (e.g. Cinnamon)..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFoods.map(food => (
                  <div
                    key={food.id}
                    className={`bg-white p-4 rounded-2xl border shadow-sm dark:bg-slate-900 ${
                      food.category === 'recommended' ? "border-emerald-100" : "border-red-100"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        food.category === 'recommended' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      }`}>
                        {food.category === 'recommended' ? 'PCOS-Friendly' : 'Limit Intake'}
                      </span>
                      <span className="text-[10px] text-slate-400 capitalize font-medium">{food.subcategory}</span>
                    </div>

                    <h4 className="font-extrabold text-sm text-slate-850 dark:text-white mt-1">{food.name}</h4>

                    <div className="grid grid-cols-5 text-[9px] text-slate-500 mt-3 border-t border-dashed border-slate-100 pt-2 dark:border-slate-800">
                      <div>Cal: <span className="font-bold text-slate-850 dark:text-white">{food.calories}</span></div>
                      <div>Prot: <span className="font-bold text-slate-850 dark:text-white">{food.protein}g</span></div>
                      <div>Cb: <span className="font-bold text-slate-850 dark:text-white">{food.carbs}g</span></div>
                      <div>Fib: <span className="font-bold text-slate-850 dark:text-white">{food.fiber}g</span></div>
                      <div>Fat: <span className="font-bold text-slate-850 dark:text-white">{food.fat}g</span></div>
                    </div>

                    <p className="text-[10px] text-slate-500 leading-relaxed italic mt-3 border-t border-slate-50 pt-2 dark:border-slate-800 dark:text-slate-400">
                      <strong>Hormone Impact:</strong> {food.benefits}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WORKOUT LIBRARY */}
          {activeTab === 'workouts' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {workouts.map(work => (
                <div key={work.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-bold uppercase bg-purple-100 text-primary px-2 py-0.5 rounded dark:bg-purple-900/40">
                        {work.level} · {work.type}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">{work.durationMinutes} mins</span>
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-850 dark:text-white mt-2 leading-snug">{work.title}</h3>
                    <p className="text-slate-500 mt-1 leading-normal">{work.description}</p>
                  </div>
                  
                  <div className="mt-4 p-3 bg-purple-50/30 border border-purple-100/50 rounded-xl dark:bg-purple-950/15 dark:border-purple-900/20">
                    <p className="text-[10px] text-slate-600 leading-normal dark:text-slate-450">
                      <strong>PCOS Fitness Target:</strong> {work.benefits}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* CYCLE SANDBOX ESTIMATOR */}
          {activeTab === 'estimator' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              
              {/* Inputs */}
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-4">
                <div>
                  <h3 className="font-bold text-sm text-slate-850 dark:text-white">Cycle Duration Estimator</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">Input your last cycle lengths (start of one period to start of next) to test prediction formulas.</p>
                </div>

                <div className="space-y-2">
                  {cycleInputs.map((val, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <span className="w-20 font-semibold text-slate-400 text-[10px]">CYCLE {idx + 1}</span>
                      <input
                        type="number"
                        value={val}
                        onChange={e => updateCycleInput(idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                        placeholder="e.g., 35"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    onClick={addCycleField}
                    className="py-1.5 px-3 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg font-bold dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    + Add Cycle Day
                  </button>
                  <button
                    onClick={calculateCycleSandbox}
                    className="flex-1 py-1.5 bg-primary hover:bg-purple-700 text-white rounded-lg font-bold transition"
                  >
                    Calculate Sandbox Estimates
                  </button>
                </div>
              </div>

              {/* Estimation output */}
              <div className="space-y-4">
                
                {estimationResult ? (
                  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm dark:bg-slate-900 dark:border-slate-800 space-y-4 animate-scale-in">
                    <div>
                      <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Sandbox Calculations</h4>
                      <p className="text-2xl font-extrabold text-slate-900 mt-1 dark:text-white">
                        {estimationResult.avgLength} <span className="text-xs font-medium text-slate-400">days avg</span>
                      </p>
                    </div>

                    <div className="flex gap-2 items-center py-2 border-y border-slate-50 dark:border-slate-800">
                      <span className="text-slate-400">Consistency:</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        estimationResult.isIrregular ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
                      }`}>
                        {estimationResult.isIrregular ? 'Irregular Cycle Pattern' : 'Regular Cycle Pattern'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 leading-normal">
                      Estimated start of next cycle: <strong className="text-slate-800 dark:text-white">{estimationResult.dateStr}</strong>
                    </p>
                  </div>
                ) : (
                  <div className="p-6 bg-slate-50 border border-dashed rounded-2xl text-center text-slate-400 italic dark:bg-slate-950 dark:border-slate-850">
                    Enter cycle lengths and click "Calculate Sandbox Estimates" to display patterns.
                  </div>
                )}

                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-2.5 dark:bg-amber-950/15 dark:border-amber-900/30">
                  <Info className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-bold text-[10px] text-amber-800 dark:text-amber-400">PCOS Irregular Cycle Notice</h5>
                    <p className="text-[10px] text-amber-700 leading-normal mt-0.5 dark:text-amber-500">
                      Predictions are based on mathematical averages. Because hormone surges can vary, cycles exceeding 38 days or changing by more than 7 days require clinical consultation.
                    </p>
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-100 dark:border-slate-800 py-6 text-center text-[10px] text-slate-400 shrink-0 bg-white dark:bg-slate-900">
        © {new Date().getFullYear()} PMOS (Balancing Hormones, Building Health) Platform. Anonymous guest viewer node.
      </footer>

    </div>
  );
}
