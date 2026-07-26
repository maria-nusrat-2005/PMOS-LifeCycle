-- PCOSync Supabase Database Schema & Seed Script
-- Run this script in the Supabase SQL Editor to initialize all tables, RLS rules, and seeds.

-- 1. Enable UUID generation extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CREATE DATABASE TABLES

-- Profiles Table (holds user settings, onboarding answers)
CREATE TABLE IF NOT EXISTS public.profiles (
    id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
    name text,
    age integer,
    height numeric(5,2),
    weight numeric(5,2),
    marital_status text CHECK (marital_status IN ('unmarried', 'married')),
    diagnosis_date date,
    lifestyle_habits text[],
    current_medications text[],
    goals text[],
    updated_at timestamptz DEFAULT now()
);

-- Period Logs (Menstrual cycle calendar logs)
CREATE TABLE IF NOT EXISTS public.period_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    flow_intensity text CHECK (flow_intensity IN ('light', 'medium', 'heavy')),
    pain_level integer CHECK (pain_level BETWEEN 1 AND 5),
    notes text,
    created_at timestamptz DEFAULT now()
);

-- Symptom Logs (Daily severity tracking indices)
CREATE TABLE IF NOT EXISTS public.symptom_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    acne integer DEFAULT 0 CHECK (acne BETWEEN 0 AND 5),
    oily_skin integer DEFAULT 0 CHECK (oily_skin BETWEEN 0 AND 5),
    pigmentation integer DEFAULT 0 CHECK (pigmentation BETWEEN 0 AND 5),
    hair_fall integer DEFAULT 0 CHECK (hair_fall BETWEEN 0 AND 5),
    facial_hair integer DEFAULT 0 CHECK (facial_hair BETWEEN 0 AND 5),
    scalp_thinning integer DEFAULT 0 CHECK (scalp_thinning BETWEEN 0 AND 5),
    fatigue integer DEFAULT 0 CHECK (fatigue BETWEEN 0 AND 5),
    bloating integer DEFAULT 0 CHECK (bloating BETWEEN 0 AND 5),
    weight_gain integer DEFAULT 0 CHECK (weight_gain BETWEEN 0 AND 5),
    pelvic_pain integer DEFAULT 0 CHECK (pelvic_pain BETWEEN 0 AND 5),
    headache integer DEFAULT 0 CHECK (headache BETWEEN 0 AND 5),
    mood_swings integer DEFAULT 0 CHECK (mood_swings BETWEEN 0 AND 5),
    anxiety integer DEFAULT 0 CHECK (anxiety BETWEEN 0 AND 5),
    stress integer DEFAULT 0 CHECK (stress BETWEEN 0 AND 5),
    depression integer DEFAULT 0 CHECK (depression BETWEEN 0 AND 5),
    sleep_quality integer DEFAULT 3 CHECK (sleep_quality BETWEEN 1 AND 5),
    energy_level integer DEFAULT 3 CHECK (energy_level BETWEEN 1 AND 5),
    food_cravings integer DEFAULT 0 CHECK (food_cravings BETWEEN 0 AND 5),
    created_at timestamptz DEFAULT now(),
    UNIQUE (user_id, date)
);

-- Weight Logs
CREATE TABLE IF NOT EXISTS public.weight_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    weight numeric(5,2) NOT NULL,
    bmi numeric(4,1) NOT NULL,
    waist_circumference numeric(4,1),
    created_at timestamptz DEFAULT now()
);

-- Meal Logs (Diet Diary logs)
CREATE TABLE IF NOT EXISTS public.meal_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    meal_type text CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    description text NOT NULL,
    calories integer DEFAULT 0,
    protein integer DEFAULT 0,
    carbs integer DEFAULT 0,
    sugar integer DEFAULT 0,
    fiber integer DEFAULT 0,
    created_at timestamptz DEFAULT now()
);

-- Water Logs
CREATE TABLE IF NOT EXISTS public.water_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    amount_ml integer NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- Sleep Logs
CREATE TABLE IF NOT EXISTS public.sleep_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    hours numeric(3,1) NOT NULL,
    quality integer DEFAULT 3 CHECK (quality BETWEEN 1 AND 5),
    created_at timestamptz DEFAULT now()
);

-- Exercise Logs (Workouts)
CREATE TABLE IF NOT EXISTS public.exercise_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    activity_type text NOT NULL,
    duration_minutes integer NOT NULL,
    calories_burned integer NOT NULL,
    notes text,
    created_at timestamptz DEFAULT now()
);

-- Medications schedule
CREATE TABLE IF NOT EXISTS public.medications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    name text NOT NULL,
    dosage text NOT NULL,
    frequency text NOT NULL,
    notes text,
    start_date date NOT NULL,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);

-- Medication Compliance Logs
CREATE TABLE IF NOT EXISTS public.medication_logs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    medication_id uuid REFERENCES public.medications ON DELETE CASCADE NOT NULL,
    medication_name text NOT NULL,
    taken boolean NOT NULL,
    timestamp timestamptz,
    created_at timestamptz DEFAULT now()
);

-- Goals List
CREATE TABLE IF NOT EXISTS public.goals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    title text NOT NULL,
    category text NOT NULL,
    target_value numeric(8,2) NOT NULL,
    current_value numeric(8,2) NOT NULL,
    unit text NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    completed boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- Medical records catalog (ulterior scanner storage records metadata)
CREATE TABLE IF NOT EXISTS public.medical_reports (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    date date NOT NULL,
    file_name text NOT NULL,
    file_type text NOT NULL,
    file_size text NOT NULL,
    doctor_name text,
    notes text,
    content_simulated text,
    created_at timestamptz DEFAULT now()
);

-- AI Chat Logs (historical thread)
CREATE TABLE IF NOT EXISTS public.ai_chat_history (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users ON DELETE CASCADE NOT NULL,
    sender text CHECK (sender IN ('user', 'assistant')) NOT NULL,
    content text NOT NULL,
    timestamp timestamptz DEFAULT now()
);

-- Static Reference: Educational articles
CREATE TABLE IF NOT EXISTS public.educational_articles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    category text NOT NULL,
    summary text NOT NULL,
    content text NOT NULL,
    read_time text NOT NULL,
    published_date date DEFAULT current_date
);

-- Static Reference: PCOS Foods Guide
CREATE TABLE IF NOT EXISTS public.food_database (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    category text CHECK (category IN ('recommended', 'limit')) NOT NULL,
    subcategory text NOT NULL,
    calories integer NOT NULL,
    protein integer NOT NULL,
    carbs integer NOT NULL,
    sugar integer NOT NULL,
    fiber integer NOT NULL,
    fat integer NOT NULL,
    benefits text NOT NULL
);

-- Static Reference: Workout templates
CREATE TABLE IF NOT EXISTS public.exercise_library (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    type text NOT NULL,
    duration_minutes integer NOT NULL,
    level text NOT NULL,
    description text NOT NULL,
    benefits text NOT NULL
);

-- 3. ENABLE ROW LEVEL SECURITY (RLS) FOR ALL USER-SPECIFIC TABLES

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.period_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weight_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sleep_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_chat_history ENABLE ROW LEVEL SECURITY;

-- Allow public reads on static guides (articles, foods, library)
ALTER TABLE public.educational_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_database ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_library ENABLE ROW LEVEL SECURITY;

-- 4. CREATE SECURITY POLICIES

-- Profiles RLS rules
CREATE POLICY "Users can manage their own profile." ON public.profiles
    FOR ALL USING (auth.uid() = id);

-- General RLS templates for user tables
CREATE POLICY "Manage own periods" ON public.period_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own symptoms" ON public.symptom_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own weight" ON public.weight_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own meals" ON public.meal_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own water" ON public.water_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own sleep" ON public.sleep_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own exercises" ON public.exercise_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own medications" ON public.medications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own meds checks" ON public.medication_logs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own goals" ON public.goals FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own reports" ON public.medical_reports FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Manage own chat logs" ON public.ai_chat_history FOR ALL USING (auth.uid() = user_id);

-- Static read-only access for anonymous users
CREATE POLICY "Allow public select articles" ON public.educational_articles FOR SELECT USING (true);
CREATE POLICY "Allow public select foods" ON public.food_database FOR SELECT USING (true);
CREATE POLICY "Allow public select library" ON public.exercise_library FOR SELECT USING (true);

-- 5. TRIGGER FOR AUTOMATIC USER PROFILE CREATION
-- Automatically provisions a profiles row when a user completes Supabase Auth registration

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, name, age, height, weight, marital_status, goals, lifestyle_habits, current_medications)
    VALUES (
        new.id,
        coalesce(new.raw_user_meta_data->>'name', 'New Member'),
        25,
        160.0,
        65.0,
        'unmarried',
        ARRAY['Regulate cycle', 'Manage bloating'],
        ARRAY['Sedentary job'],
        ARRAY[]::text[]
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 6. POPULATE STATIC CATALOG SEED QUERIES

INSERT INTO public.food_database (name, category, subcategory, calories, protein, carbs, sugar, fiber, fat, benefits) VALUES
('Avocado', 'recommended', 'Healthy Fats', 160, 2, 9, 1, 7, 15, 'High in monounsaturated fats which help balance hormones and improve insulin sensitivity.'),
('Salmon', 'recommended', 'High Protein', 208, 22, 0, 0, 0, 13, 'Rich in Omega-3 fatty acids that reduce androgen levels and inflammation.'),
('Quinoa', 'recommended', 'Whole Grains', 120, 4, 21, 1, 3, 2, 'Low glycemic index grain that provides steady energy and prevents glucose spikes.'),
('Spinach', 'recommended', 'Vegetables', 23, 3, 4, 0, 2, 0, 'Packed with iron, folate, and calcium to support ovulation and reduce oxidative stress.'),
('Blueberries', 'recommended', 'Fruits', 57, 1, 14, 10, 2, 0, 'High in antioxidants which combat inflammation associated with PCOS.'),
('Cinnamon', 'recommended', 'Spices', 247, 4, 81, 2, 53, 1, 'Shown to help regulate blood glucose levels and improve insulin resistance.'),
('Chia Seeds', 'recommended', 'Healthy Fats', 486, 17, 42, 0, 34, 31, 'High in fiber and Omega-3s, which aids in digestion and hormone regulation.'),
('Soda & Cola', 'limit', 'Sugary Drinks', 140, 0, 39, 39, 0, 0, 'High sugar content triggers rapid insulin spikes, worsening insulin resistance.'),
('White Bread', 'limit', 'Refined Carbs', 265, 9, 49, 5, 3, 3, 'Refined grains are quickly converted into sugar, raising insulin levels and androgen production.'),
('French Fries', 'limit', 'Processed Foods', 312, 3, 41, 0, 4, 15, 'High in unhealthy trans fats and hydrogenated oils which increase systemic inflammation.'),
('Sweet Pastries', 'limit', 'Processed Foods', 412, 5, 54, 27, 2, 18, 'A combination of refined flours and simple sugars that cause hormone instability.');

INSERT INTO public.exercise_library (title, type, duration_minutes, level, description, benefits) VALUES
('Gentle Flow Yoga', 'Yoga', 25, 'beginner', 'A calming yoga sequence focused on deep breathing, hip openers, and stress reduction.', 'Lowers cortisol (stress hormone) which directly disrupts menstrual cycle regulation.'),
('Strength & Resistance Training', 'Gym', 40, 'intermediate', 'Moderate weight lifting targeting major muscle groups (squats, chest press, rows).', 'Builds lean muscle mass, significantly improving basal metabolic rate and insulin sensitivity.'),
('PCOS HIIT (Low Impact)', 'Home workout', 20, 'beginner', 'Interval training with low impact moves like squats, modified jacks, and lunges.', 'Boosts cardiovascular fitness without excessive cortisol spikes associated with extreme cardio.'),
('Brisk Walking Interval', 'Walking', 30, 'beginner', 'Power walking session alternating 2 minutes fast and 1 minute recovery walk.', 'Easy on joints, helps lower blood sugar post-meals and supports steady weight loss.'),
('Full Body Mat Pilates', 'Home workout', 30, 'intermediate', 'Core-focused bodyweight movements to improve core strength, stability, and posture.', 'Improves muscular endurance and alignment while keeping stress hormones low.');

INSERT INTO public.educational_articles (title, category, summary, content, read_time) VALUES
('Understanding Insulin Resistance in PCOS', 'Hormone Education', 'Over 70% of women with PCOS have insulin resistance. Learn what it means for your body, cycle, and cravings.', 'Insulin is a hormone produced by the pancreas that allows your cells to use glucose for energy. In insulin resistance, your cells do not respond effectively to insulin. As a result, your body produces even more insulin to keep blood sugar stable. Elevated insulin levels stimulate the ovaries to produce excess male hormones (androgens), leading to symptoms like irregular periods, acne, weight gain around the abdomen, and hair thinning. Lifestyle modifications like strength training and eating complex, high-fiber carbs are key to managing insulin pathways.', '5 min read'),
('Seed Cycling for Hormone Balance', 'Nutrition', 'An educational guide on using pumpkin, flax, sesame, and sunflower seeds to support estrogen and progesterone levels.', 'Seed cycling is a popular nutritional practice that involves eating specific seeds during different phases of your menstrual cycle. During the Follicular Phase (Days 1-14), eating flax and pumpkin seeds supports estrogen production. Flax contains lignins which bind excess estrogen, while pumpkin seeds are rich in zinc which supports progesterone production in the next phase. During the Luteal Phase (Days 15-28), sesame and sunflower seeds support progesterone levels. Sesame seeds contain lignins and zinc, while sunflower seeds are high in selenium and Vitamin E, supporting liver function and ovarian health.', '4 min read'),
('Stress & Cortisol: The PCOS Trigger', 'Lifestyle', 'How high stress levels worsen androgen excess, weight gain, and disrupt normal ovarian function.', 'Stress activates the hypothalamic-pituitary-adrenal (HPA) axis, causing the adrenal glands to release cortisol and DHEA-S (an androgenic hormone). For women with PCOS, this adrenal response is often heightened. Chronic elevation of cortisol raises blood glucose levels, increases insulin resistance, promotes belly fat storage, and disrupts the signal from your brain to your ovaries, leading to delayed or absent ovulation. Managing stress through low-intensity yoga, deep breathing exercises, and adequate sleep is just as critical as diet and exercise in regulating your hormones.', '6 min read');
