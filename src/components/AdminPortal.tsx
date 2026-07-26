'use client';

import React, { useState, useEffect } from 'react';
import { db, FoodItem, WorkoutTemplate, EducationalArticle } from '../lib/db';
import { Settings, Plus, Trash2, CheckCircle, BookOpen, Apple, Activity, ShieldAlert } from 'lucide-react';

export default function AdminPortal() {
  const [articles, setArticles] = useState<EducationalArticle[]>([]);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutTemplate[]>([]);
  const [adminSaved, setAdminSaved] = useState(false);

  // Active view: 'articles' | 'foods' | 'workouts' | 'settings'
  const [adminTab, setAdminTab] = useState<'articles' | 'foods' | 'workouts' | 'settings'>('articles');

  // Form State: Article
  const [artTitle, setArtTitle] = useState('');
  const [artCat, setArtCat] = useState('Hormone Education');
  const [artSummary, setArtSummary] = useState('');
  const [artContent, setArtContent] = useState('');

  // Form State: Food
  const [foodName, setFoodName] = useState('');
  const [foodCat, setFoodCat] = useState<'recommended' | 'limit'>('recommended');
  const [foodSubcat, setFoodSubcat] = useState('High Protein');
  const [foodCal, setFoodCal] = useState('');
  const [foodProt, setFoodProt] = useState('');
  const [foodCarbs, setFoodCarbs] = useState('');
  const [foodSugar, setFoodSugar] = useState('');
  const [foodFiber, setFoodFiber] = useState('');
  const [foodBenefits, setFoodBenefits] = useState('');

  // Form State: Workout
  const [workTitle, setWorkTitle] = useState('');
  const [workType, setWorkType] = useState('Yoga');
  const [workMins, setWorkMins] = useState('');
  const [workLevel, setWorkLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [workDesc, setWorkDesc] = useState('');
  const [workBenefits, setWorkBenefits] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setArticles(db.getArticles());
    setFoods(db.getFoodDatabase());
    setWorkouts(db.getWorkouts());
  };

  const handleAddArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (artTitle.trim() && artContent.trim()) {
      db.addArticle({
        title: artTitle.trim(),
        category: artCat,
        summary: artSummary.trim(),
        content: artContent.trim(),
        readTime: "5 min read",
        publishedDate: new Date().toISOString().split('T')[0]
      });

      // Clear
      setArtTitle('');
      setArtSummary('');
      setArtContent('');
      setAdminSaved(true);
      setTimeout(() => setAdminSaved(false), 2000);
      loadData();
    }
  };

  const handleDeleteArticle = (id: string) => {
    db.deleteArticle(id);
    loadData();
  };

  const handleAddFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (foodName.trim() && foodBenefits.trim()) {
      db.addFoodToDatabase({
        name: foodName.trim(),
        category: foodCat,
        subcategory: foodSubcat,
        calories: parseInt(foodCal) || 0,
        protein: parseInt(foodProt) || 0,
        carbs: parseInt(foodCarbs) || 0,
        sugar: parseInt(foodSugar) || 0,
        fiber: parseInt(foodFiber) || 0,
        fat: 5,
        benefits: foodBenefits.trim()
      });

      // Clear
      setFoodName('');
      setFoodCal('');
      setFoodProt('');
      setFoodCarbs('');
      setFoodSugar('');
      setFoodFiber('');
      setFoodBenefits('');
      setAdminSaved(true);
      setTimeout(() => setAdminSaved(false), 2000);
      loadData();
    }
  };

  const handleDeleteFood = (id: string) => {
    db.deleteFoodFromDatabase(id);
    loadData();
  };

  const handleAddWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (workTitle.trim() && workBenefits.trim()) {
      db.addWorkoutTemplate({
        title: workTitle.trim(),
        type: workType,
        durationMinutes: parseInt(workMins) || 20,
        level: workLevel,
        description: workDesc.trim(),
        benefits: workBenefits.trim()
      });

      // Clear
      setWorkTitle('');
      setWorkMins('');
      setWorkDesc('');
      setWorkBenefits('');
      setAdminSaved(true);
      setTimeout(() => setAdminSaved(false), 2000);
      loadData();
    }
  };

  const handleDeleteWorkout = (id: string) => {
    db.deleteWorkoutTemplate(id);
    loadData();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Title Header */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Admin Management Portal</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish educational materials, append workout profiles, and moderate database configurations.
          </p>
        </div>
        <span className="flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold dark:bg-red-950/20 dark:text-red-400 shrink-0">
          <ShieldAlert className="h-4 w-4" /> Admin Account
        </span>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setAdminTab('articles')}
          className={`py-3.5 font-semibold text-sm border-b-2 transition flex items-center gap-2 ${
            adminTab === 'articles' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
          }`}
        >
          <BookOpen className="h-4.5 w-4.5" /> Articles Manager
        </button>
        <button
          onClick={() => setAdminTab('foods')}
          className={`py-3.5 font-semibold text-sm border-b-2 transition flex items-center gap-2 ${
            adminTab === 'foods' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
          }`}
        >
          <Apple className="h-4.5 w-4.5" /> Food database
        </button>
        <button
          onClick={() => setAdminTab('workouts')}
          className={`py-3.5 font-semibold text-sm border-b-2 transition flex items-center gap-2 ${
            adminTab === 'workouts' ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-650"
          }`}
        >
          <Activity className="h-4.5 w-4.5" /> Workout library
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Form (2 cols) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          
          {/* TAB 1: ARTICLES FORM */}
          {adminTab === 'articles' && (
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Publish Health Article</h3>
              
              <form onSubmit={handleAddArticle} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">ARTICLE TITLE</label>
                    <input
                      type="text"
                      required
                      value={artTitle}
                      onChange={e => setArtTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., Guide to Seed Cycling"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">CATEGORY</label>
                    <select
                      value={artCat}
                      onChange={e => setArtCat(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    >
                      <option value="Hormone Education">Hormone Education</option>
                      <option value="Nutrition">Nutrition</option>
                      <option value="Lifestyle">Lifestyle / Habits</option>
                      <option value="Cycle Regulation">Cycle Regulation</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1 font-sans">SUMMARY</label>
                  <input
                    type="text"
                    required
                    value={artSummary}
                    onChange={e => setArtSummary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    placeholder="Short description for preview card..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">CONTENT BODY</label>
                  <textarea
                    required
                    value={artContent}
                    onChange={e => setArtContent(e.target.value)}
                    rows={6}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs font-sans leading-normal"
                    placeholder="Write detailed PCOS educational content..."
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 text-xs shadow-sm"
                  >
                    <Plus className="h-4 w-4" /> Publish Article
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: FOODS FORM */}
          {adminTab === 'foods' && (
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Seed Food Database Item</h3>
              
              <form onSubmit={handleAddFood} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">FOOD NAME</label>
                    <input
                      type="text"
                      required
                      value={foodName}
                      onChange={e => setFoodName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., Avocado"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">FOOD CATEGORY</label>
                    <select
                      value={foodCat}
                      onChange={e => setFoodCat(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    >
                      <option value="recommended">Recommended PCOS-Friendly</option>
                      <option value="limit">Limit / Highly Processed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 font-sans">SUBCATEGORY</label>
                    <input
                      type="text"
                      required
                      value={foodSubcat}
                      onChange={e => setFoodSubcat(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., Healthy Fats, Sugary Drinks"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">CALORIES</label>
                    <input
                      type="number"
                      value={foodCal}
                      onChange={e => setFoodCal(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 text-xs dark:text-white"
                      placeholder="kcal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">PROTEIN (G)</label>
                    <input
                      type="number"
                      value={foodProt}
                      onChange={e => setFoodProt(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 text-xs dark:text-white"
                      placeholder="grams"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">CARBS (G)</label>
                    <input
                      type="number"
                      value={foodCarbs}
                      onChange={e => setFoodCarbs(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 text-xs dark:text-white"
                      placeholder="grams"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">SUGAR (G)</label>
                    <input
                      type="number"
                      value={foodSugar}
                      onChange={e => setFoodSugar(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 text-xs dark:text-white"
                      placeholder="grams"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1 font-sans">FIBER (G)</label>
                    <input
                      type="number"
                      value={foodFiber}
                      onChange={e => setFoodFiber(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 text-xs dark:text-white"
                      placeholder="grams"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">PCOS BENEFITS / EXPLANATION</label>
                  <input
                    type="text"
                    required
                    value={foodBenefits}
                    onChange={e => setFoodBenefits(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    placeholder="Why this food helps ovulation or worsens insulin resistance..."
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 text-xs shadow-sm"
                  >
                    <Plus className="h-4 w-4" /> Seed Food Item
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 3: WORKOUTS FORM */}
          {adminTab === 'workouts' && (
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Seed Recommended Workout Template</h3>
              
              <form onSubmit={handleAddWorkout} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">WORKOUT TITLE</label>
                    <input
                      type="text"
                      required
                      value={workTitle}
                      onChange={e => setWorkTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., Lower Body Strength Circuit"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">TYPE</label>
                    <select
                      value={workType}
                      onChange={e => setWorkType(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    >
                      <option value="Walking">Walking</option>
                      <option value="Yoga">Yoga</option>
                      <option value="Gym">Gym</option>
                      <option value="Home workout">Home Workout</option>
                      <option value="Stretching">Stretching</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">DURATION (MINS)</label>
                    <input
                      type="number"
                      required
                      value={workMins}
                      onChange={e => setWorkMins(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 text-xs dark:text-white"
                      placeholder="30"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">FITNESS LEVEL</label>
                    <select
                      value={workLevel}
                      onChange={e => setWorkLevel(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                    >
                      <option value="beginner">Beginner Friendly</option>
                      <option value="intermediate">Intermediate Intensity</option>
                      <option value="advanced">Advanced Conditioning</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">BENEFITS FOR PCOS</label>
                    <input
                      type="text"
                      required
                      value={workBenefits}
                      onChange={e => setWorkBenefits(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                      placeholder="e.g., Increases lean muscle and GLUT4 insulin uptake..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">EXERCISE PROFILE DESCRIPTION</label>
                  <textarea
                    value={workDesc}
                    onChange={e => setWorkDesc(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs font-sans leading-normal"
                    placeholder="List intervals, equipment needed, and instructions..."
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 text-xs shadow-sm"
                  >
                    <Plus className="h-4 w-4" /> Seed Workout Profile
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

        {/* Right Catalog View & Statistics */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 max-h-[500px] overflow-y-auto no-scrollbar">
          
          {adminTab === 'articles' && (
            <div>
              <h3 className="font-bold text-slate-850 dark:text-white mb-4">Educational Articles Stack</h3>
              <div className="space-y-3">
                {articles.map(art => (
                  <div key={art.id} className="p-3 bg-slate-50 border rounded-xl dark:bg-slate-800/40 dark:border-slate-800 flex justify-between items-start group">
                    <div>
                      <span className="text-[8px] font-bold uppercase bg-purple-50 text-primary px-2 py-0.5 rounded-md dark:bg-purple-900/30">
                        {art.category}
                      </span>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white mt-1">{art.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{art.summary}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteArticle(art.id)}
                      className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1 rounded-lg shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === 'foods' && (
            <div>
              <h3 className="font-bold text-slate-850 dark:text-white mb-4 font-sans">Food Database Stack</h3>
              <div className="space-y-3">
                {foods.map(food => (
                  <div key={food.id} className="p-3 bg-slate-50 border rounded-xl dark:bg-slate-800/40 dark:border-slate-800 flex justify-between items-start group">
                    <div>
                      <span className={`text-[8px] font-bold uppercase px-2 py-0.5 rounded-md ${
                        food.category === 'recommended' ? "bg-green-55 bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                      }`}>
                        {food.category}
                      </span>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white mt-1">{food.name}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{food.calories} kcal · {food.protein}p/{food.carbs}c/{food.fiber}f</p>
                    </div>
                    <button
                      onClick={() => handleDeleteFood(food.id)}
                      className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1 rounded-lg shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {adminTab === 'workouts' && (
            <div>
              <h3 className="font-bold text-slate-850 dark:text-white mb-4">Workout Library Templates</h3>
              <div className="space-y-3">
                {workouts.map(work => (
                  <div key={work.id} className="p-3 bg-slate-50 border rounded-xl dark:bg-slate-800/40 dark:border-slate-800 flex justify-between items-start group">
                    <div>
                      <span className="text-[8px] font-bold uppercase bg-purple-50 text-primary px-2 py-0.5 rounded-md dark:bg-purple-900/30">
                        {work.level} · {work.type}
                      </span>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white mt-1">{work.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{work.durationMinutes} mins</p>
                    </div>
                    <button
                      onClick={() => handleDeleteWorkout(work.id)}
                      className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1 rounded-lg shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>

      {adminSaved && (
        <div className="fixed bottom-4 right-4 bg-emerald-500 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5 font-semibold text-xs animate-scale-in">
          <CheckCircle className="h-4 w-4" /> Action processed successfully!
        </div>
      )}

    </div>
  );
}
