'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { db } from '../lib/db';

// Component imports
import Onboarding from '../components/Onboarding';
import Dashboard from '../components/Dashboard';
import PeriodTracker from '../components/PeriodTracker';
import HormoneTracker from '../components/HormoneTracker';
import WeightTracker from '../components/WeightTracker';
import NutritionTracker from '../components/NutritionTracker';
import ExerciseTracker from '../components/ExerciseTracker';
import MedicationManager from '../components/MedicationManager';
import AICoach from '../components/AICoach';
import MedicalReports from '../components/MedicalReports';
import GoalTracker from '../components/GoalTracker';
import Analytics from '../components/Analytics';
import HealthSummaryPDF from '../components/HealthSummaryPDF';
import AdminPortal from '../components/AdminPortal';
import PublicViewer from '../components/PublicViewer';
import ThemedLogo from '../components/ThemedLogo';

// Icons
import {
  Menu,
  X,
  LayoutDashboard,
  Calendar,
  Sparkles,
  Scale,
  Apple,
  Activity,
  Pill,
  MessageSquare,
  FileText,
  Target,
  BarChart3,
  LogOut,
  User,
  Shield,
  Heart,
  Loader2,
  Lock,
  Globe
} from 'lucide-react';

type Tab =
  | 'dashboard'
  | 'period'
  | 'hormones'
  | 'weight'
  | 'nutrition'
  | 'exercise'
  | 'meds'
  | 'coach'
  | 'records'
  | 'goals'
  | 'analytics'
  | 'admin'
  | 'pdf';

export default function Home() {
  // Auth state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [loading, setLoading] = useState(true);

  // Guest Mode
  const [isGuestMode, setIsGuestMode] = useState(false);

  // Nav state
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auth form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUpMode, setIsSignUpMode] = useState(false);
  const [showError, setShowError] = useState('');

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark' | 'purple'>('light');

  // Handle Theme changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('pmos_theme') as 'light' | 'dark' | 'purple';
      if (savedTheme) {
        setTheme(savedTheme);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('pmos_theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
      
      // Keep Tailwind dark class synced
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('purple-mood');
      } else if (theme === 'purple') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.add('purple-mood');
      } else {
        document.documentElement.classList.remove('dark', 'purple-mood');
      }
    }
  }, [theme]);

  const getTodayMoodEmoji = () => {
    const today = new Date().toISOString().split('T')[0];
    const logs = db.getSymptomLogs();
    const todayLog = logs.find(l => l.date === today);
    if (todayLog) {
      const val = todayLog.energyLevel;
      if (val === 5) return '😊 Stunning';
      if (val === 4) return '🙂 Good';
      if (val === 3) return '😐 Neutral';
      if (val === 2) return '😔 Tired';
      if (val === 1) return '😩 Low';
    }
    return '😐 Unlogged';
  };

  // Initial Auth Check & Supabase Sync
  useEffect(() => {
    checkSession();

    // Subscribe to auth state updates
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session) {
          setIsAuthenticated(true);
          setUserEmail(session.user.email || '');
          const role = session.user.email === 'admin@pcosync.com' ? 'admin' : 'user';
          setUserRole(role);
          
          // Trigger sync
          setLoading(true);
          await db.syncFromSupabase();
          
          // Evaluate onboarding: if goals list or name is placeholder, prompt onboarding
          const profile = db.getProfile();
          const onboarded = role === 'admin' || (profile.name !== 'New Member' && profile.goals.length > 0);
          setIsOnboarded(onboarded);

          setActiveTab(role === 'admin' ? 'admin' : 'dashboard');
        } else {
          setIsAuthenticated(false);
          setIsOnboarded(false);
          setUserEmail('');
          db.syncFromSupabase(); // sync empty values
        }
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setIsAuthenticated(true);
        setUserEmail(session.user.email || '');
        const role = session.user.email === 'admin@pcosync.com' ? 'admin' : 'user';
        setUserRole(role);
        
        await db.syncFromSupabase();

        const profile = db.getProfile();
        const onboarded = role === 'admin' || (profile.name !== 'New Member' && profile.goals.length > 0);
        setIsOnboarded(onboarded);

        setActiveTab(role === 'admin' ? 'admin' : 'dashboard');
      }
    } catch (e) {
      console.error("Session fetch error:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleManualAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setShowError('');

    try {
      if (isSignUpMode) {
        // Sign Up Flow
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              name: email.split('@')[0]
            }
          }
        });

        if (error) throw error;
        
        // Alert user
        alert("Verification email sent! Check your inbox to activate your account.");
        setIsSignUpMode(false);
      } else {
        // Login Flow
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
      }
    } catch (err: any) {
      setShowError(err.message || 'Authentication failed. Please verify credentials.');
      setTimeout(() => setShowError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  // Google authentication simulator
  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? window.location.origin : ''
        }
      });
      if (error) throw error;
    } catch (err: any) {
      setShowError("Google Auth Redirect failed: " + err.message);
      setTimeout(() => setShowError(''), 4000);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setIsAuthenticated(false);
    setIsOnboarded(false);
    setLoading(false);
  };

  const handleOnboardingComplete = async () => {
    // Re-check cache to ensure onboarding values written to Supabase
    setLoading(true);
    await db.syncFromSupabase();
    setIsOnboarded(true);
    setActiveTab('dashboard');
    setLoading(false);
  };

  const menuItems = [
    { id: 'dashboard', label: 'Smart Dashboard', icon: LayoutDashboard, roles: ['user'] },
    { id: 'period', label: 'Period Cycle Tracker', icon: Calendar, roles: ['user'] },
    { id: 'hormones', label: 'Hormone Tracker', icon: Sparkles, roles: ['user'] },
    { id: 'weight', label: 'Weight & BMI', icon: Scale, roles: ['user'] },
    { id: 'nutrition', label: 'Nutrition & Diet', icon: Apple, roles: ['user'] },
    { id: 'exercise', label: 'Exercise & Fitness', icon: Activity, roles: ['user'] },
    { id: 'meds', label: 'Medications Stack', icon: Pill, roles: ['user'] },
    { id: 'coach', label: 'AI Lifestyle Coach', icon: MessageSquare, roles: ['user'] },
    { id: 'records', label: 'Medical Records', icon: FileText, roles: ['user'] },
    { id: 'goals', label: 'Habit Goals', icon: Target, roles: ['user'] },
    { id: 'analytics', label: 'Health Analytics', icon: BarChart3, roles: ['user'] },
    { id: 'admin', label: 'Admin Panel', icon: Shield, roles: ['admin'] }
  ];

  // Render active tab view
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={(tab) => setActiveTab(tab as Tab)} />;
      case 'period':
        return <PeriodTracker />;
      case 'hormones':
        return <HormoneTracker />;
      case 'weight':
        return <WeightTracker />;
      case 'nutrition':
        return <NutritionTracker />;
      case 'exercise':
        return <ExerciseTracker />;
      case 'meds':
        return <MedicationManager />;
      case 'coach':
        return <AICoach />;
      case 'records':
        return <MedicalReports />;
      case 'goals':
        return <GoalTracker />;
      case 'analytics':
        return <Analytics onPrintMode={() => setActiveTab('pdf')} />;
      case 'pdf':
        return <HealthSummaryPDF onBack={() => setActiveTab('analytics')} />;
      case 'admin':
        return <AdminPortal />;
      default:
        return <Dashboard onNavigate={(tab) => setActiveTab(tab as Tab)} />;
    }
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <span className="text-xs font-semibold text-slate-400">Syncing with Supabase vaults...</span>
        </div>
      </div>
    );
  }

  // Guest Mode View Override
  if (isGuestMode) {
    return <PublicViewer onBackToLogin={() => setIsGuestMode(false)} />;
  }

  // 1. Unauthenticated Landing & Login View
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between dark:bg-slate-950 font-sans text-xs">
        
        {/* Landing Navbar */}
        <header className="w-full max-w-7xl mx-auto px-6 py-5 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <ThemedLogo mode="horizontal" className="h-10 w-auto" />
          </div>
          <button
            onClick={() => setIsGuestMode(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-xl hover:bg-slate-100 font-bold transition text-[11px] text-slate-650 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900"
          >
            <Globe className="h-4 w-4 text-accent" /> Browse Educational Hub
          </button>
        </header>

        {/* Hero Section & Auth Form Card */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-8">
          
          <div className="space-y-6 max-w-lg">
            <span className="px-3 py-1 bg-purple-50 text-primary border border-purple-100 rounded-full text-[10px] font-bold dark:bg-purple-950/20 dark:border-purple-800/40">
              Supabase Cloud Sync Active
            </span>
            <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.15] dark:text-white">
              Take Charge of Your Hormone Health & Daily Lifestyle
            </h1>
            <p className="text-sm md:text-base text-slate-500 leading-relaxed dark:text-slate-400">
              PMOS helps women navigate Polycystic Ovary Syndrome (PCOS). Track irregular cycles, catalog severe hormone indicators, optimize glucose-balancing nutrition, manage prescriptions, and consult our intelligent AI Lifestyle Coach.
            </p>
            <div className="grid grid-cols-2 gap-4 text-xs font-bold text-slate-700 dark:text-slate-350">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" /> Irregular Cycle Track
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-secondary" /> Insulin Severity Metrics
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-accent" /> PCOS Nutrition Guides
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" /> Doctor Health Summaries
              </div>
            </div>
          </div>

          {/* Authentication Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 max-w-md w-full mx-auto space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {isSignUpMode ? 'Create Secure Account' : 'Portal Sign In'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isSignUpMode ? 'Register to sync your health data with Supabase vaults' : 'Sign in to access your dashboard'}
              </p>
            </div>

            {/* Manual Form */}
            <form onSubmit={handleManualAuth} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  EMAIL ADDRESS
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-slate-800 dark:border-slate-750 dark:text-white focus:outline-none"
                  placeholder="name@example.com"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  PASSWORD
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-slate-800 dark:border-slate-750 dark:text-white focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-primary to-purple-700 text-white rounded-xl font-bold hover:shadow-lg transition text-xs"
              >
                {isSignUpMode ? 'Create Account' : 'Sign In'}
              </button>

              {showError && (
                <div className="text-center text-xs text-red-500 font-semibold mt-1">
                  {showError}
                </div>
              )}
            </form>

            <div className="text-center text-xs text-slate-400 font-semibold">
              <button
                onClick={() => setIsSignUpMode(!isSignUpMode)}
                className="hover:underline text-primary"
              >
                {isSignUpMode ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
              </button>
            </div>

            <div className="relative flex py-2 items-center text-xs text-slate-350 uppercase">
              <div className="flex-grow border-t border-slate-150 dark:border-slate-800" />
              <span className="flex-shrink mx-3">Or Authenticate via OAuth</span>
              <div className="flex-grow border-t border-slate-150 dark:border-slate-800" />
            </div>

            <button
              onClick={handleGoogleLogin}
              className="w-full py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 flex items-center justify-center gap-2"
            >
              Sign In with Google
            </button>

            <div className="text-[10px] text-slate-450 text-center leading-normal pt-2 border-t border-dashed border-slate-100 dark:border-slate-800">
              *Demo Admin account: Log in using **admin@pcosync.com** to access back office catalogs.
            </div>
          </div>

        </main>

        {/* Landing Footer */}
        <footer className="w-full border-t border-slate-100 dark:border-slate-800 py-6 text-center text-[10px] text-slate-400 shrink-0 bg-white dark:bg-slate-900">
          © {new Date().getFullYear()} PMOS (Balancing Hormones, Building Health) Platform. Secure local tracking sandbox mode. All rights reserved.
        </footer>

      </div>
    );
  }

  // 2. Authenticated but Onboarded Form Required (for first-time manual sign-up)
  if (isAuthenticated && !isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const activeMenuItem = menuItems.find(item => item.id === activeTab);

  // 3. Authenticated & Onboarded Main Application Layout
  return (
    <div className="min-h-screen bg-pcos-bg flex dark:bg-slate-950 font-sans text-xs">
      
      {/* Sidebar Container */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-100 dark:bg-slate-900 dark:border-slate-850 flex flex-col justify-between transform lg:translate-x-0 transition-transform duration-300 ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      } print:hidden`}>
        
        {/* Sidebar Header */}
        <div>
          <div className="p-6 flex flex-col items-center gap-3 border-b border-slate-100 dark:border-slate-800 relative">
            <ThemedLogo mode="vertical" className="h-28 w-auto" />
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden absolute top-4 right-4 text-slate-400 hover:text-slate-650"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Sidebar Menu items */}
          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-200px)] no-scrollbar">
            {menuItems
              .filter(item => item.roles.includes(userRole))
              .map(item => {
                const ActiveIcon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as Tab);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                      isSelected
                        ? "bg-purple-50 text-primary dark:bg-purple-950/20"
                        : "text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-850/60"
                    }`}
                  >
                    <ActiveIcon className={`h-4.5 w-4.5 ${isSelected ? "text-primary" : "text-slate-400"}`} />
                    {item.label}
                  </button>
                );
              })}
          </nav>
        </div>

        {/* Sidebar Footer User profile */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3 shrink-0">
          <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-xl dark:bg-slate-800/40">
            <div className="h-7 w-7 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center shrink-0">
              {userRole === 'admin' ? 'A' : 'S'}
            </div>
            <div className="overflow-hidden flex-1 text-left">
              <p className="font-bold text-slate-800 dark:text-white truncate">{userRole === 'admin' ? 'Administrator' : db.getProfile().name}</p>
              <p className="text-[9px] text-slate-400 truncate">{userEmail}</p>
              {userRole !== 'admin' && (
                <div className="text-[9px] text-primary dark:text-purple-400 font-semibold mt-1 truncate">
                  Mood: {getTodayMoodEmoji()}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 border border-slate-200 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition dark:border-slate-800 dark:text-slate-400 dark:hover:bg-red-950/20 text-[11px] font-bold"
          >
            <LogOut className="h-4 w-4" /> Log Out
          </button>
        </div>

      </aside>

      {/* Main Container Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        
        {/* Top Navbar Header: hidden during print */}
        <header className="h-16 border-b border-slate-100 bg-white flex justify-between items-center px-6 dark:bg-slate-900 dark:border-slate-850 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border text-slate-400 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-bold text-slate-800 dark:text-white capitalize">
              {activeMenuItem?.label || "PMOS Portal"}
            </span>
          </div>
          <div className="flex items-center gap-4 text-[10px] text-slate-450 font-medium">
            {/* Theme Toggle Bar */}
            <div className="flex items-center bg-slate-100 rounded-lg p-0.5 dark:bg-slate-800 border dark:border-slate-700">
              <button
                onClick={() => setTheme('light')}
                className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase transition ${
                  theme === 'light'
                    ? "bg-white text-primary shadow dark:bg-slate-700 dark:text-white"
                    : "text-slate-505 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase transition ${
                  theme === 'dark'
                    ? "bg-white text-primary shadow dark:bg-slate-700 dark:text-white"
                    : "text-slate-550 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                Dark
              </button>
              <button
                onClick={() => setTheme('purple')}
                className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase transition ${
                  theme === 'purple'
                    ? "bg-white text-purple-750 shadow dark:bg-purple-950 dark:text-purple-300"
                    : "text-purple-400 hover:text-purple-650"
                }`}
              >
                Purple Mood
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="h-3 w-3 text-emerald-500" />
              <span>Supabase Connection Encrypted</span>
            </div>
          </div>
        </header>

        {/* Dynamic page contents wrapper */}
        <main className="flex-1 p-6 overflow-y-auto print:p-0 print:bg-white print:text-black">
          {renderActiveView()}
        </main>

      </div>
    </div>
  );
}
