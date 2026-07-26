// PMOS state-cache database synchronization service
import { supabase } from './supabaseClient';

export interface UserProfile {
  name: string;
  age: number;
  height: number;
  weight: number;
  maritalStatus: 'unmarried' | 'married';
  diagnosisDate: string;
  lifestyleHabits: string[];
  currentMedications: string[];
  goals: string[];
}

export interface PeriodLog {
  id: string;
  startDate: string;
  endDate: string;
  flowIntensity: 'light' | 'medium' | 'heavy';
  painLevel: number;
  notes: string;
}

export interface SymptomLog {
  id: string;
  date: string;
  acne: number;
  oilySkin: number;
  pigmentation: number;
  hairFall: number;
  facialHair: number;
  scalpThinning: number;
  fatigue: number;
  bloating: number;
  weightGain: number;
  pelvicPain: number;
  headache: number;
  moodSwings: number;
  anxiety: number;
  stress: number;
  depression: number;
  sleepQuality: number;
  energyLevel: number;
  foodCravings: number;
}

export interface WeightLog {
  id: string;
  date: string;
  weight: number;
  bmi: number;
  waistCircumference?: number;
}

export interface MealLog {
  id: string;
  date: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fiber: number;
}

export interface WaterLog {
  id: string;
  date: string;
  amountMl: number;
}

export interface SleepLog {
  id: string;
  date: string;
  hours: number;
  quality: number;
}

export interface ExerciseLog {
  id: string;
  date: string;
  activityType: 'walking' | 'running' | 'yoga' | 'gym' | 'home workout' | 'stretching';
  durationMinutes: number;
  caloriesBurned: number;
  notes?: string;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: 'daily' | 'twice daily' | 'weekly';
  notes?: string;
  startDate: string;
  active: boolean;
}

export interface MedicationLog {
  id: string;
  date: string;
  medicationId: string;
  medicationName: string;
  taken: boolean;
  timestamp?: string;
}

export interface HealthGoal {
  id: string;
  title: string;
  category: 'weight' | 'water' | 'exercise' | 'sleep' | 'diet' | 'medication';
  targetValue: number;
  currentValue: number;
  unit: string;
  startDate: string;
  endDate: string;
  completed: boolean;
}

export interface MedicalReport {
  id: string;
  date: string;
  fileName: string;
  fileType: 'blood' | 'hormone' | 'ultrasound' | 'prescription' | 'notes';
  fileSize: string;
  doctorName?: string;
  notes?: string;
  contentSimulated?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'recommended' | 'limit';
  subcategory: string;
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fiber: number;
  fat: number;
  benefits: string;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  type: string;
  durationMinutes: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  benefits: string;
}

export interface EducationalArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  readTime: string;
  publishedDate: string;
}

// Memory caches
class PMOSDB {
  private isBrowser: boolean;

  // Local state caches
  private profile: UserProfile;
  private periodLogs: PeriodLog[] = [];
  private symptomLogs: SymptomLog[] = [];
  private weightLogs: WeightLog[] = [];
  private mealLogs: MealLog[] = [];
  private waterLogs: WaterLog[] = [];
  private sleepLogs: SleepLog[] = [];
  private exerciseLogs: ExerciseLog[] = [];
  private medications: Medication[] = [];
  private medicationLogs: MedicationLog[] = [];
  private goals: HealthGoal[] = [];
  private reports: MedicalReport[] = [];
  private chatHistory: ChatMessage[] = [];

  // Public catalogs (static seeds)
  private foodDatabase: FoodItem[] = [];
  private workoutsList: WorkoutTemplate[] = [];
  private articles: EducationalArticle[] = [];

  constructor() {
    this.isBrowser = typeof window !== 'undefined';
    this.profile = {
      name: "SARAH JENKINS",
      age: 27,
      height: 165,
      weight: 76.5,
      maritalStatus: "unmarried",
      diagnosisDate: "2025-03-12",
      lifestyleHabits: ["Sedentary job"],
      currentMedications: [],
      goals: []
    };
  }

  // Fetch all user specific and static catalog details from Supabase on boot/login
  async syncFromSupabase(): Promise<void> {
    if (!this.isBrowser) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userId = session?.user?.id;

      // 1. Fetch Static Catalogs (anonymous reads allowed)
      const { data: foodData } = await supabase.from('food_database').select('*');
      if (foodData) {
        this.foodDatabase = foodData.map(f => ({
          id: f.id, name: f.name, category: f.category, subcategory: f.subcategory,
          calories: f.calories, protein: f.protein, carbs: f.carbs, sugar: f.sugar, fiber: f.fiber, fat: f.fat, benefits: f.benefits
        }));
      }

      const { data: exerciseData } = await supabase.from('exercise_library').select('*');
      if (exerciseData) {
        this.workoutsList = exerciseData.map(w => ({
          id: w.id, title: w.title, type: w.type, durationMinutes: w.duration_minutes, level: w.level, description: w.description, benefits: w.benefits
        }));
      }

      const { data: articleData } = await supabase.from('educational_articles').select('*');
      if (articleData) {
        this.articles = articleData.map(a => ({
          id: a.id, title: a.title, category: a.category, summary: a.summary, content: a.content, readTime: a.read_time, publishedDate: a.published_date
        }));
      }

      if (!userId) {
        console.log("PMOS: Guest mode active. Personal logs empty.");
        this.clearUserCaches();
        return;
      }

      // 2. Fetch User Specific Profile
      const { data: profData } = await supabase.from('profiles').select('*').eq('id', userId).single();
      if (profData) {
        this.profile = {
          name: profData.name || 'New Member',
          age: profData.age || 25,
          height: Number(profData.height) || 160,
          weight: Number(profData.weight) || 65,
          maritalStatus: profData.marital_status || 'unmarried',
          diagnosisDate: profData.diagnosis_date || '',
          lifestyleHabits: profData.lifestyle_habits || [],
          currentMedications: profData.current_medications || [],
          goals: profData.goals || []
        };
      }

      // 3. Fetch logs
      const { data: periods } = await supabase.from('period_logs').select('*').eq('user_id', userId);
      this.periodLogs = periods ? periods.map(p => ({
        id: p.id, startDate: p.start_date, endDate: p.end_date, flowIntensity: p.flow_intensity, painLevel: p.pain_level, notes: p.notes || ''
      })) : [];

      const { data: symptoms } = await supabase.from('symptom_logs').select('*').eq('user_id', userId);
      this.symptomLogs = symptoms ? symptoms.map(s => ({
        id: s.id, date: s.date, acne: s.acne, oilySkin: s.oily_skin, pigmentation: s.pigmentation, hairFall: s.hair_fall, facialHair: s.facial_hair,
        scalpThinning: s.scalp_thinning, fatigue: s.fatigue, bloating: s.bloating, weightGain: s.weight_gain, pelvicPain: s.pelvic_pain, headache: s.headache,
        moodSwings: s.mood_swings, anxiety: s.anxiety, stress: s.stress, depression: s.depression, sleepQuality: s.sleep_quality, energyLevel: s.energy_level, foodCravings: s.food_cravings
      })) : [];

      const { data: weights } = await supabase.from('weight_logs').select('*').eq('user_id', userId);
      this.weightLogs = weights ? weights.map(w => ({
        id: w.id, date: w.date, weight: Number(w.weight), bmi: Number(w.bmi), waistCircumference: w.waist_circumference ? Number(w.waist_circumference) : undefined
      })) : [];

      const { data: meals } = await supabase.from('meal_logs').select('*').eq('user_id', userId);
      this.mealLogs = meals ? meals.map(m => ({
        id: m.id, date: m.date, mealType: m.meal_type, description: m.description, calories: m.calories, protein: m.protein, carbs: m.carbs, sugar: m.sugar, fiber: m.fiber
      })) : [];

      const { data: water } = await supabase.from('water_logs').select('*').eq('user_id', userId);
      this.waterLogs = water ? water.map(wt => ({
        id: wt.id, date: wt.date, amountMl: wt.amount_ml
      })) : [];

      const { data: sleep } = await supabase.from('sleep_logs').select('*').eq('user_id', userId);
      this.sleepLogs = sleep ? sleep.map(sl => ({
        id: sl.id, date: sl.date, hours: Number(sl.hours), quality: sl.quality
      })) : [];

      const { data: exercises } = await supabase.from('exercise_logs').select('*').eq('user_id', userId);
      this.exerciseLogs = exercises ? exercises.map(ex => ({
        id: ex.id, date: ex.date, activityType: ex.activity_type, durationMinutes: ex.duration_minutes, caloriesBurned: ex.calories_burned, notes: ex.notes || ''
      })) : [];

      const { data: meds } = await supabase.from('medications').select('*').eq('user_id', userId);
      this.medications = meds ? meds.map(m => ({
        id: m.id, name: m.name, dosage: m.dosage, frequency: m.frequency, notes: m.notes || '', startDate: m.start_date, active: m.active
      })) : [];

      const { data: medLs } = await supabase.from('medication_logs').select('*').eq('user_id', userId);
      this.medicationLogs = medLs ? medLs.map(l => ({
        id: l.id, date: l.date, medicationId: l.medication_id, medicationName: l.medication_name, taken: l.taken, timestamp: l.timestamp || undefined
      })) : [];

      const { data: gls } = await supabase.from('goals').select('*').eq('user_id', userId);
      this.goals = gls ? gls.map(g => ({
        id: g.id, title: g.title, category: g.category, targetValue: Number(g.target_value), currentValue: Number(g.current_value), unit: g.unit, startDate: g.start_date, endDate: g.end_date, completed: g.completed
      })) : [];

      const { data: reps } = await supabase.from('medical_reports').select('*').eq('user_id', userId);
      this.reports = reps ? reps.map(r => ({
        id: r.id, date: r.date, fileName: r.file_name, fileType: r.file_type, fileSize: r.file_size, doctorName: r.doctor_name || '', notes: r.notes || '', contentSimulated: r.content_simulated || ''
      })) : [];

      const { data: chat } = await supabase.from('ai_chat_history').select('*').eq('user_id', userId);
      this.chatHistory = chat ? chat.map(c => ({
        id: c.id, sender: c.sender, content: c.content, timestamp: c.timestamp
      })) : [];

      if (this.chatHistory.length === 0) {
        // Seed default chat greeting locally
        this.chatHistory = [{
          id: "chat_0",
          sender: "assistant",
          content: "Hi! I am your PMOS AI Lifestyle Coach. How can I help you manage your hormonal health today?",
          timestamp: new Date().toISOString()
        }];
      }

    } catch (e) {
      console.error("Supabase synchronization failed. Running offline fallback.", e);
    }
  }

  private clearUserCaches() {
    this.periodLogs = [];
    this.symptomLogs = [];
    this.weightLogs = [];
    this.mealLogs = [];
    this.waterLogs = [];
    this.sleepLogs = [];
    this.exerciseLogs = [];
    this.medications = [];
    this.medicationLogs = [];
    this.goals = [];
    this.reports = [];
    this.chatHistory = [];
  }

  // -------------------------------------------------------------
  // SYNCHRONOUS GETTERS (FEEDS OFF LOCAL CACHE IN MEMORY)
  // -------------------------------------------------------------

  getProfile(): UserProfile {
    return this.profile;
  }

  async updateProfile(profile: UserProfile): Promise<void> {
    this.profile = profile;
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      // Async Sync
      supabase.from('profiles').upsert({
        id: session.user.id,
        name: profile.name,
        age: profile.age,
        height: profile.height,
        weight: profile.weight,
        marital_status: profile.maritalStatus,
        diagnosis_date: profile.diagnosisDate,
        lifestyle_habits: profile.lifestyleHabits,
        current_medications: profile.currentMedications,
        goals: profile.goals,
        updated_at: new Date().toISOString()
      }).then(({ error }) => {
        if (error) console.error("Async profile sync error:", error);
      });
    }
  }

  getPeriodLogs(): PeriodLog[] {
    return [...this.periodLogs].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    );
  }

  async addPeriodLog(log: Omit<PeriodLog, 'id'>): Promise<PeriodLog> {
    const id = `p_${Date.now()}`;
    const newLog = { ...log, id };
    this.periodLogs.push(newLog);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('period_logs').insert({
        start_date: log.startDate,
        end_date: log.endDate,
        flow_intensity: log.flowIntensity,
        pain_level: log.painLevel,
        notes: log.notes,
        user_id: session.user.id
      }).then();
    }
    return newLog;
  }

  async deletePeriodLog(id: string): Promise<void> {
    this.periodLogs = this.periodLogs.filter(p => p.id !== id);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('period_logs').delete().eq('id', id).eq('user_id', session.user.id).then();
    }
  }

  getSymptomLogs(): SymptomLog[] {
    return [...this.symptomLogs].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  async addSymptomLog(log: Omit<SymptomLog, 'id'>): Promise<SymptomLog> {
    const existingIdx = this.symptomLogs.findIndex(s => s.date === log.date);
    const id = existingIdx > -1 ? this.symptomLogs[existingIdx].id : `s_${Date.now()}`;
    const newLog = { ...log, id };

    if (existingIdx > -1) {
      this.symptomLogs[existingIdx] = newLog;
    } else {
      this.symptomLogs.push(newLog);
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('symptom_logs').upsert({
        user_id: session.user.id,
        date: log.date,
        acne: log.acne,
        oily_skin: log.oilySkin,
        pigmentation: log.pigmentation,
        hair_fall: log.hairFall,
        facial_hair: log.facialHair,
        scalp_thinning: log.scalpThinning,
        fatigue: log.fatigue,
        bloating: log.bloating,
        weight_gain: log.weightGain,
        pelvic_pain: log.pelvicPain,
        headache: log.headache,
        mood_swings: log.moodSwings,
        anxiety: log.anxiety,
        stress: log.stress,
        depression: log.depression,
        sleep_quality: log.sleepQuality,
        energy_level: log.energyLevel,
        food_cravings: log.foodCravings
      }, { onConflict: 'user_id,date' }).then();
    }

    return newLog;
  }

  getWeightLogs(): WeightLog[] {
    return [...this.weightLogs].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
  }

  async addWeightLog(weight: number, waistCircumference?: number, date?: string): Promise<WeightLog> {
    const dateStr = date || new Date().toISOString().split('T')[0];
    const heightM = this.profile.height / 100;
    const bmi = parseFloat((weight / (heightM * heightM)).toFixed(1));

    const id = `w_${Date.now()}`;
    const newLog = { id, date: dateStr, weight, bmi, waistCircumference };
    
    // Upsert weight locally
    const existingIdx = this.weightLogs.findIndex(w => w.date === dateStr);
    if (existingIdx > -1) {
      this.weightLogs[existingIdx] = newLog;
    } else {
      this.weightLogs.push(newLog);
    }

    this.profile.weight = weight;

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('weight_logs').insert({
        user_id: session.user.id,
        date: dateStr,
        weight,
        bmi,
        waist_circumference: waistCircumference
      }).then();
      
      // Sync profile weight
      supabase.from('profiles').update({ weight }).eq('id', session.user.id).then();
    }

    return newLog;
  }

  getMealLogs(date?: string): MealLog[] {
    if (date) {
      return this.mealLogs.filter(m => m.date === date);
    }
    return [...this.mealLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async addMealLog(meal: Omit<MealLog, 'id'>): Promise<MealLog> {
    const id = `meal_${Date.now()}`;
    const newLog = { ...meal, id };
    this.mealLogs.push(newLog);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('meal_logs').insert({
        user_id: session.user.id,
        date: meal.date,
        meal_type: meal.mealType,
        description: meal.description,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        sugar: meal.sugar,
        fiber: meal.fiber
      }).then();
    }
    return newLog;
  }

  async deleteMealLog(id: string): Promise<void> {
    this.mealLogs = this.mealLogs.filter(m => m.id !== id);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('meal_logs').delete().eq('id', id).eq('user_id', session.user.id).then();
    }
  }

  getWaterLogs(date?: string): WaterLog[] {
    if (date) {
      return this.waterLogs.filter(w => w.date === date);
    }
    return this.waterLogs;
  }

  async addWaterLog(amountMl: number, date?: string): Promise<WaterLog> {
    const dateStr = date || new Date().toISOString().split('T')[0];
    const existing = this.waterLogs.find(w => w.date === dateStr);

    let result: WaterLog;
    if (existing) {
      existing.amountMl += amountMl;
      result = existing;
      
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        supabase.from('water_logs').update({ amount_ml: existing.amountMl }).eq('id', existing.id).eq('user_id', session.user.id).then();
      }
    } else {
      result = { id: `wat_${Date.now()}`, date: dateStr, amountMl };
      this.waterLogs.push(result);

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user?.id) {
        supabase.from('water_logs').insert({
          user_id: session.user.id,
          date: dateStr,
          amount_ml: amountMl
        }).then();
      }
    }
    return result;
  }

  async resetWaterLog(date?: string): Promise<void> {
    const dateStr = date || new Date().toISOString().split('T')[0];
    this.waterLogs = this.waterLogs.filter(w => w.date !== dateStr);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('water_logs').delete().eq('user_id', session.user.id).eq('date', dateStr).then();
    }
  }

  getSleepLogs(): SleepLog[] {
    return [...this.sleepLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  async addSleepLog(hours: number, quality: number, date?: string): Promise<SleepLog> {
    const dateStr = date || new Date().toISOString().split('T')[0];
    const existingIdx = this.sleepLogs.findIndex(s => s.date === dateStr);
    const id = existingIdx > -1 ? this.sleepLogs[existingIdx].id : `sl_${Date.now()}`;
    const newLog = { id, date: dateStr, hours, quality };

    if (existingIdx > -1) {
      this.sleepLogs[existingIdx] = newLog;
    } else {
      this.sleepLogs.push(newLog);
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('sleep_logs').upsert({
        user_id: session.user.id,
        date: dateStr,
        hours,
        quality
      }, { onConflict: 'user_id,date' }).then();
    }
    return newLog;
  }

  getExerciseLogs(): ExerciseLog[] {
    return [...this.exerciseLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async addExerciseLog(log: Omit<ExerciseLog, 'id'>): Promise<ExerciseLog> {
    const id = `ex_${Date.now()}`;
    const newLog = { ...log, id };
    this.exerciseLogs.push(newLog);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('exercise_logs').insert({
        user_id: session.user.id,
        date: log.date,
        activity_type: log.activityType,
        duration_minutes: log.durationMinutes,
        calories_burned: log.caloriesBurned,
        notes: log.notes
      }).then();
    }
    return newLog;
  }

  async deleteExerciseLog(id: string): Promise<void> {
    this.exerciseLogs = this.exerciseLogs.filter(e => e.id !== id);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('exercise_logs').delete().eq('id', id).eq('user_id', session.user.id).then();
    }
  }

  getMedications(): Medication[] {
    return this.medications;
  }

  async addMedication(med: Omit<Medication, 'id' | 'active'>): Promise<Medication> {
    const id = `m_${Date.now()}`;
    const newMed = { ...med, id, active: true };
    this.medications.push(newMed);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('medications').insert({
        user_id: session.user.id,
        name: med.name,
        dosage: med.dosage,
        frequency: med.frequency,
        notes: med.notes,
        start_date: med.startDate,
        active: true
      }).then();
    }
    return newMed;
  }

  async toggleMedicationActive(id: string): Promise<void> {
    this.medications = this.medications.map(m => m.id === id ? { ...m, active: !m.active } : m);
    const item = this.medications.find(m => m.id === id);
    
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id && item) {
      supabase.from('medications').update({ active: item.active }).eq('id', id).eq('user_id', session.user.id).then();
    }
  }

  getMedicationLogs(date?: string): MedicationLog[] {
    if (date) {
      return this.medicationLogs.filter(l => l.date === date);
    }
    return this.medicationLogs;
  }

  async logMedicationDose(medicationId: string, medicationName: string, taken: boolean, date?: string): Promise<MedicationLog> {
    const dateStr = date || new Date().toISOString().split('T')[0];
    this.medicationLogs = this.medicationLogs.filter(l => !(l.medicationId === medicationId && l.date === dateStr));

    const id = `med_log_${Date.now()}`;
    const newLog = { id, date: dateStr, medicationId, medicationName, taken, timestamp: taken ? new Date().toISOString() : undefined };
    this.medicationLogs.push(newLog);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      // clear old
      supabase.from('medication_logs').delete().eq('user_id', session.user.id).eq('medication_id', medicationId).eq('date', dateStr).then(() => {
        // insert
        supabase.from('medication_logs').insert({
          user_id: session.user.id,
          date: dateStr,
          medication_id: medicationId,
          medication_name: medicationName,
          taken,
          timestamp: taken ? new Date().toISOString() : null
        }).then();
      });
    }

    return newLog;
  }

  getGoals(): HealthGoal[] {
    return this.goals;
  }

  async addGoal(goal: Omit<HealthGoal, 'id' | 'completed'>): Promise<HealthGoal> {
    const id = `g_${Date.now()}`;
    const newGoal = { ...goal, id, completed: false };
    this.goals.push(newGoal);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('goals').insert({
        user_id: session.user.id,
        title: goal.title,
        category: goal.category,
        target_value: goal.targetValue,
        current_value: goal.currentValue,
        unit: goal.unit,
        start_date: goal.startDate,
        end_date: goal.endDate,
        completed: false
      }).then();
    }
    return newGoal;
  }

  async updateGoalProgress(id: string, currentValue: number): Promise<void> {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id;

    this.goals = this.goals.map(g => {
      if (g.id === id) {
        const completed = currentValue >= g.targetValue;
        
        if (userId) {
          supabase.from('goals').update({ current_value: currentValue, completed }).eq('id', id).eq('user_id', userId).then();
        }

        return { ...g, currentValue, completed };
      }
      return g;
    });
  }

  async deleteGoal(id: string): Promise<void> {
    this.goals = this.goals.filter(g => g.id !== id);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('goals').delete().eq('id', id).eq('user_id', session.user.id).then();
    }
  }

  getReports(): MedicalReport[] {
    return [...this.reports].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  async addReport(report: Omit<MedicalReport, 'id'>): Promise<MedicalReport> {
    const id = `rep_${Date.now()}`;
    const newReport = { ...report, id };
    this.reports.push(newReport);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('medical_reports').insert({
        user_id: session.user.id,
        date: report.date,
        file_name: report.fileName,
        file_type: report.fileType,
        file_size: report.fileSize,
        doctor_name: report.doctorName,
        notes: report.notes,
        content_simulated: report.contentSimulated
      }).then();
    }
    return newReport;
  }

  async deleteReport(id: string): Promise<void> {
    this.reports = this.reports.filter(r => r.id !== id);
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('medical_reports').delete().eq('id', id).eq('user_id', session.user.id).then();
    }
  }

  getChatHistory(): ChatMessage[] {
    return this.chatHistory;
  }

  async addChatMessage(sender: 'user' | 'assistant', content: string): Promise<ChatMessage> {
    const id = `chat_${Date.now()}`;
    const newMsg = { id, sender, content, timestamp: new Date().toISOString() };
    this.chatHistory.push(newMsg);

    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('ai_chat_history').insert({
        user_id: session.user.id,
        sender,
        content
      }).then();
    }
    return newMsg;
  }

  async clearChatHistory(): Promise<void> {
    this.chatHistory = [{
      id: "chat_0",
      sender: "assistant",
      content: "Chat history cleared. How can I help you regulate your PCOS symptoms today?",
      timestamp: new Date().toISOString()
    }];
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user?.id) {
      supabase.from('ai_chat_history').delete().eq('user_id', session.user.id).then();
    }
  }

  getSettings() {
    if (!this.isBrowser) return { apiKey: "", promptTemplate: "" };
    const set = localStorage.getItem('pmos_settings');
    return set ? JSON.parse(set) : {
      apiKey: "",
      promptTemplate: "You are an empathetic, knowledgeable, and professional PCOS Lifestyle & Health Coach. Encourage sustainable wellness habits. Never diagnose or prescribe medical treatments. Always add a small disclaimer at the end."
    };
  }

  updateSettings(settings: { apiKey: string; promptTemplate: string }): void {
    if (!this.isBrowser) return;
    localStorage.setItem('pmos_settings', JSON.stringify(settings));
  }

  // -------------------------------------------------------------
  // CATALOG GETTERS (SYNCHRONOUS ACCESS TO SYNCED TABLES)
  // -------------------------------------------------------------
  getFoodDatabase(): FoodItem[] {
    return this.foodDatabase;
  }

  async addFoodToDatabase(food: Omit<FoodItem, 'id'>): Promise<FoodItem> {
    const id = `f_${Date.now()}`;
    const newFood = { ...food, id };
    this.foodDatabase.push(newFood);
    
    supabase.from('food_database').insert({
      name: food.name,
      category: food.category,
      subcategory: food.subcategory,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      sugar: food.sugar,
      fiber: food.fiber,
      fat: food.fat,
      benefits: food.benefits
    }).then();
    return newFood;
  }

  async deleteFoodFromDatabase(id: string): Promise<void> {
    this.foodDatabase = this.foodDatabase.filter(f => f.id !== id);
    supabase.from('food_database').delete().eq('id', id).then();
  }

  getWorkouts(): WorkoutTemplate[] {
    return this.workoutsList;
  }

  async addWorkoutTemplate(workout: Omit<WorkoutTemplate, 'id'>): Promise<WorkoutTemplate> {
    const id = `w_${Date.now()}`;
    const newWorkout = { ...workout, id };
    this.workoutsList.push(newWorkout);

    supabase.from('exercise_library').insert({
      title: workout.title,
      type: workout.type,
      duration_minutes: workout.durationMinutes,
      level: workout.level,
      description: workout.description,
      benefits: workout.benefits
    }).then();
    return newWorkout;
  }

  async deleteWorkoutTemplate(id: string): Promise<void> {
    this.workoutsList = this.workoutsList.filter(w => w.id !== id);
    supabase.from('exercise_library').delete().eq('id', id).then();
  }

  getArticles(): EducationalArticle[] {
    return this.articles;
  }

  async addArticle(article: Omit<EducationalArticle, 'id'>): Promise<EducationalArticle> {
    const id = `art_${Date.now()}`;
    const newArticle = { ...article, id, publishedDate: new Date().toISOString().split('T')[0] };
    this.articles.push(newArticle);

    supabase.from('educational_articles').insert({
      title: article.title,
      category: article.category,
      summary: article.summary,
      content: article.content,
      read_time: article.readTime
    }).then();
    return newArticle;
  }

  async deleteArticle(id: string): Promise<void> {
    this.articles = this.articles.filter(a => a.id !== id);
    supabase.from('educational_articles').delete().eq('id', id).then();
  }

  // -------------------------------------------------------------
  // CALCULATIONS / ANALYTICS
  // -------------------------------------------------------------
  calculateWellnessScore(dateStr?: string): number {
    const targetDate = dateStr || new Date().toISOString().split('T')[0];

    // Water score (max 20 pts)
    const water = this.getWaterLogs(targetDate);
    const totalWater = water.reduce((sum, w) => sum + w.amountMl, 0);
    const waterScore = Math.min(20, (totalWater / 2000) * 20);

    // Exercise score (max 20 pts)
    const todayEx = this.exerciseLogs.find(e => e.date === targetDate);
    const past7Days = this.exerciseLogs.filter(e => {
      const diffTime = Math.abs(new Date(targetDate).getTime() - new Date(e.date).getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    });
    let exerciseScore = 0;
    if (todayEx) exerciseScore += 10;
    exerciseScore += Math.min(10, past7Days.length * 3.33);

    // Sleep score (max 20 pts)
    const todaySleep = this.sleepLogs.find(s => s.date === targetDate);
    let sleepScore = 0;
    if (todaySleep) {
      const hourPoints = todaySleep.hours >= 7 && todaySleep.hours <= 9 ? 10 : todaySleep.hours > 9 ? 7 : 5;
      const qualityPoints = (todaySleep.quality / 5) * 10;
      sleepScore = hourPoints + qualityPoints;
    } else {
      sleepScore = 10;
    }

    // Meds score (max 20 pts)
    const activeMedCount = this.medications.filter(m => m.active).length;
    const medLogs = this.getMedicationLogs(targetDate);
    let medScore = 20;
    if (activeMedCount > 0) {
      const takenCount = medLogs.filter(l => l.taken).length;
      medScore = (takenCount / activeMedCount) * 20;
    }

    // Diet score (max 20 pts)
    const meals = this.getMealLogs(targetDate);
    let dietScore = 0;
    if (meals.length > 0) {
      const totals = meals.reduce((acc, m) => {
        acc.calories += m.calories;
        acc.protein += m.protein;
        acc.sugar += m.sugar;
        acc.fiber += m.fiber;
        return acc;
      }, { calories: 0, protein: 0, sugar: 0, fiber: 0 });

      const calPoints = totals.calories >= 1400 && totals.calories <= 2200 ? 5 : 2;
      const sugarPoints = totals.sugar <= 35 ? 5 : 2;
      const fiberPoints = totals.fiber >= 20 ? 5 : 2;
      const proteinPoints = totals.protein >= 50 ? 5 : 2;
      dietScore = calPoints + sugarPoints + fiberPoints + proteinPoints;
    } else {
      dietScore = 8;
    }

    return Math.round(waterScore + exerciseScore + sleepScore + medScore + dietScore);
  }

  getCycleStats() {
    const periods = this.getPeriodLogs();
    if (periods.length < 2) {
      return {
        averageCycleLength: 35,
        averagePeriodDuration: 5,
        status: "Insufficient logs to calculate patterns",
        nextPredictedDate: null,
        isIrregular: true,
        daysLate: 0
      };
    }

    const chronoPeriods = [...periods].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );

    const cycleLengths: number[] = [];
    const durations: number[] = [];

    for (let i = 0; i < chronoPeriods.length - 1; i++) {
      const start1 = new Date(chronoPeriods[i].startDate);
      const start2 = new Date(chronoPeriods[i+1].startDate);
      const diffTime = Math.abs(start2.getTime() - start1.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      cycleLengths.push(diffDays);
    }

    chronoPeriods.forEach(p => {
      const start = new Date(p.startDate);
      const end = new Date(p.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      durations.push(diffDays);
    });

    const averageCycleLength = cycleLengths.length > 0
      ? Math.round(cycleLengths.reduce((s, c) => s + c, 0) / cycleLengths.length)
      : 40;
    const averagePeriodDuration = Math.round(durations.reduce((s, d) => s + d, 0) / durations.length);

    const isIrregular = cycleLengths.some(l => l > 38 || l < 21) ||
                        (cycleLengths.length > 1 && (Math.max(...cycleLengths) - Math.min(...cycleLengths)) > 7);

    const latestPeriod = chronoPeriods[chronoPeriods.length - 1];
    const predicted = new Date(latestPeriod.startDate);
    predicted.setDate(predicted.getDate() + averageCycleLength);
    const nextPredictedDate = predicted.toISOString().split('T')[0];

    const today = new Date();
    const predDate = new Date(nextPredictedDate);
    const diffTimeFromPred = today.getTime() - predDate.getTime();
    const daysLate = Math.ceil(diffTimeFromPred / (1000 * 60 * 60 * 24));

    let status = "Regular (estimate)";
    if (isIrregular) {
      status = "Irregular cycle detected";
    }
    if (daysLate > 5) {
      status = `Late cycle by ${daysLate} days (Potential missed period)`;
    }

    return {
      averageCycleLength,
      averagePeriodDuration,
      status,
      nextPredictedDate,
      isIrregular,
      daysLate: daysLate > 0 ? daysLate : 0
    };
  }
}

export const db = new PMOSDB();
