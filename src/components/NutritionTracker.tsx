'use client';

import React, { useState, useEffect } from 'react';
import { db, MealLog, FoodItem } from '../lib/db';
import { Search, Plus, Trash2, CheckCircle, Apple, AlertTriangle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

export default function NutritionTracker() {
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [foodDatabase, setFoodDatabase] = useState<FoodItem[]>([]);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [description, setDescription] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [sugar, setSugar] = useState('');
  const [fiber] = useState(''); // custom field
  const [customFiber, setCustomFiber] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const [mealSaved, setMealSaved] = useState(false);

  useEffect(() => {
    loadData();
  }, [date]);

  const loadData = () => {
    setMealLogs(db.getMealLogs(date));
    setFoodDatabase(db.getFoodDatabase());
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    const c = parseInt(calories) || 0;
    const p = parseInt(protein) || 0;
    const cb = parseInt(carbs) || 0;
    const s = parseInt(sugar) || 0;
    const fb = parseInt(customFiber) || 0;

    if (description.trim()) {
      db.addMealLog({
        date,
        mealType,
        description,
        calories: c,
        protein: p,
        carbs: cb,
        sugar: s,
        fiber: fb
      });

      // Clear Form
      setDescription('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setSugar('');
      setCustomFiber('');
      setMealSaved(true);
      setTimeout(() => setMealSaved(false), 2000);
      loadData();
    }
  };

  const handleDeleteMeal = (id: string) => {
    db.deleteMealLog(id);
    loadData();
  };

  const handleQuickAddFood = (food: FoodItem) => {
    db.addMealLog({
      date,
      mealType: 'breakfast', // default type, can change
      description: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      sugar: food.sugar,
      fiber: food.fiber
    });
    loadData();
  };

  // Macro calculations
  const calculateTotals = () => {
    return mealLogs.reduce((acc, m) => {
      acc.calories += m.calories;
      acc.protein += m.protein;
      acc.carbs += m.carbs;
      acc.sugar += m.sugar;
      acc.fiber += m.fiber;
      return acc;
    }, { calories: 0, protein: 0, carbs: 0, sugar: 0, fiber: 0 });
  };

  const totals = calculateTotals();

  const getMacroChartData = () => {
    return [
      { name: 'Protein (g)', Logged: totals.protein, Target: 65 },
      { name: 'Carbs (g)', Logged: totals.carbs, Target: 130 },
      { name: 'Fiber (g)', Logged: totals.fiber, Target: 25 },
      { name: 'Sugar (g)', Logged: totals.sugar, Target: 30 }
    ];
  };

  const filteredFoods = foodDatabase.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    food.subcategory.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Nutrition & Diet Tracker</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Monitor your caloric load and insulin-balancing nutrients. High-protein, high-fiber diets decrease cravings and insulin surges.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Log Meals Section */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold text-lg text-slate-850 dark:text-slate-100">Log Daily Meals</h2>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="px-3 py-1.5 text-sm rounded-lg border border-slate-200 dark:bg-slate-850 dark:border-slate-750 dark:text-white"
              />
            </div>

            <form onSubmit={handleAddMeal} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">MEAL TYPE</label>
                  <select
                    value={mealType}
                    onChange={e => setMealType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">MEAL DESCRIPTION</label>
                  <input
                    type="text"
                    required
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none"
                    placeholder="e.g., Avocado Toast with Egg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">CALORIES</label>
                  <input
                    type="number"
                    value={calories}
                    onChange={e => setCalories(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="kcal"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">PROTEIN (G)</label>
                  <input
                    type="number"
                    value={protein}
                    onChange={e => setProtein(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="grams"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">CARBS (G)</label>
                  <input
                    type="number"
                    value={carbs}
                    onChange={e => setCarbs(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="grams"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">SUGAR (G)</label>
                  <input
                    type="number"
                    value={sugar}
                    onChange={e => setSugar(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="grams"
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-semibold text-slate-400 mb-1">FIBER (G)</label>
                  <input
                    type="number"
                    value={customFiber}
                    onChange={e => setCustomFiber(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="grams"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 text-sm"
                >
                  <Plus className="h-4 w-4" /> Add Food Entry
                </button>
              </div>

              {mealSaved && (
                <div className="text-center text-xs text-green-600 font-semibold mt-2">
                  Meal added successfully!
                </div>
              )}
            </form>
          </div>

          {/* Meals list */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-4">Meal Log List</h3>
            {mealLogs.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No food logged for this date.</p>
            ) : (
              <div className="space-y-3">
                {mealLogs.map(meal => (
                  <div key={meal.id} className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800 group animate-scale-in">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-primary bg-purple-50 px-2 py-0.5 rounded-md dark:bg-purple-900/30">
                        {meal.mealType}
                      </span>
                      <p className="font-semibold text-sm text-slate-850 mt-1 dark:text-slate-100">{meal.description}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Cal: {meal.calories} kcal · Prot: {meal.protein}g · Carbs: {meal.carbs}g · Sugar: {meal.sugar}g · Fiber: {meal.fiber}g
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteMeal(meal.id)}
                      className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Macros Summary & Food Guide */}
        <div className="space-y-6">
          
          {/* Nutrition Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 mb-2">Daily Macro balance</h3>
            <div className="text-xs text-slate-400 mb-4">
              Daily logged calories: <span className="font-bold text-slate-800 dark:text-slate-200">{totals.calories} kcal</span>
            </div>

            <div className="h-56 w-full text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getMacroChartData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="Logged" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Target" fill="#e2e8f0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* PCOS Food Guide */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col h-[400px]">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2 mb-3">
              <Apple className="h-5 w-5 text-secondary" /> PCOS Food Guide
            </h3>

            <div className="relative mb-3">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-white focus:outline-none"
                placeholder="Search PCOS foods (e.g. Avocado)..."
              />
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-3">
              {filteredFoods.map(food => (
                <div
                  key={food.id}
                  className={`p-3 rounded-xl border text-left ${
                    food.category === 'recommended'
                      ? "bg-emerald-50/20 border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-900/20"
                      : "bg-red-50/10 border-red-100 dark:bg-red-950/5 dark:border-red-900/10"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        food.category === 'recommended' ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      }`}>
                        {food.category === 'recommended' ? 'PCOS-Friendly' : 'Limit Intake'}
                      </span>
                      <h4 className="font-bold text-sm text-slate-850 mt-1 dark:text-white">{food.name}</h4>
                      <p className="text-[10px] text-slate-400 capitalize">{food.subcategory}</p>
                    </div>
                    {food.category === 'recommended' && (
                      <button
                        onClick={() => handleQuickAddFood(food)}
                        className="text-[10px] bg-emerald-500 text-white font-bold py-1 px-2 rounded-lg hover:bg-emerald-600 transition"
                      >
                        Quick Add
                      </button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-5 text-[10px] text-slate-500 mt-2 border-t border-dashed border-slate-100 pt-1.5 dark:border-slate-800">
                    <div>Cal: <span className="font-semibold text-slate-800 dark:text-white">{food.calories}</span></div>
                    <div>Prot: <span className="font-semibold text-slate-800 dark:text-white">{food.protein}g</span></div>
                    <div>Cb: <span className="font-semibold text-slate-800 dark:text-white">{food.carbs}g</span></div>
                    <div>Fib: <span className="font-semibold text-slate-800 dark:text-white">{food.fiber}g</span></div>
                    <div>Sug: <span className="font-semibold text-slate-800 dark:text-white">{food.sugar}g</span></div>
                  </div>

                  <p className="text-[10px] text-slate-500 leading-relaxed italic mt-2 dark:text-slate-400">
                    <strong>PCOS Note:</strong> {food.benefits}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
