'use client';

import React, { useState, useEffect, useRef } from 'react';
import { db, ChatMessage } from '../lib/db';
import { Sparkles, Send, Trash2, Info, Settings, HelpCircle } from 'lucide-react';

export default function AICoach() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Settings state
  const [apiKey, setApiKey] = useState('');
  const [promptTemplate, setPromptTemplate] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChat();
    const config = db.getSettings();
    setApiKey(config.apiKey || '');
    setPromptTemplate(config.promptTemplate || '');
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadChat = () => {
    setMessages(db.getChatHistory());
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings({ apiKey, promptTemplate });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue.trim();
    setInputValue('');

    // Append User Message
    db.addChatMessage('user', userText);
    loadChat();

    // Trigger AI Simulator response
    setTimeout(() => {
      simulateAIResponse(userText);
    }, 800);
  };

  const simulateAIResponse = (query: string) => {
    const q = query.toLowerCase();
    const profile = db.getProfile();
    const cycle = db.getCycleStats();
    const weightLogs = db.getWeightLogs();
    const latestWeight = weightLogs[weightLogs.length - 1]?.weight || profile.weight;

    let response = "";

    // 1. Check for specific question categories
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      response = `Hello Sarah! I hope you are having a positive day. I've reviewed your logs—your current wellness score is ${db.calculateWellnessScore()} and your last logged weight is ${latestWeight} kg. What aspect of your lifestyle or hormone trackers would you like to discuss? I can recommend recipes, exercise routines, or suggest questions for your doctor.`;
    } 
    else if (q.includes('recipe') || q.includes('meal') || q.includes('eat') || q.includes('food') || q.includes('diet')) {
      response = `Based on your goal to "${profile.goals[2] || 'reduce daily bloating'}" and regulate your hormones, here are some PCOS-friendly nutrition tips:
      
1. **Follicular Phase Breakfast**: Try scrambled eggs with spinach and avocado on side. Avocado provides healthy fats which are essential building blocks for estrogen production, while spinach is rich in iron and folate.
2. **Lunch/Dinner Quinoa Bowl**: Mix quinoa, chickpeas, cucumbers, and a tahini drizzle. Quinoa has a low Glycemic Index (GI), preventing insulin spikes which worsen androgen levels.
3. **Limit High GI Foods**: Try to avoid processed pastries and white bread. Rapid blood glucose spikes stimulate ovaries to release extra testosterone.

Would you like me to find a specific recipe from our database?`;
    }
    else if (q.includes('exercise') || q.includes('workout') || q.includes('gym') || q.includes('yoga')) {
      response = `Regarding exercise, since you have a sedentary job, incorporating low-stress moderate training is vital:
      
* **Strength Training**: Lifting moderate weights 2-3 times weekly increases lean muscle mass. Muscle tissue contains large quantities of GLUT4 receptors, absorbing glucose directly from your blood and mitigating insulin resistance.
* **Gentle Yoga Flow**: Excellent for days when fatigue is high. Yoga lowers cortisol (your body's stress hormone). High cortisol blocks the brain-to-ovary signals, leading to irregular ovulation.
* **Brisk Walking**: Try a 20-minute post-meal power walk to naturally lower postprandial glucose spikes.

Which type of workout fits your schedule today?`;
    }
    else if (q.includes('late') || q.includes('period') || q.includes('cycle') || q.includes('irregular')) {
      response = `I notice your cycle stats display a status of: "${cycle.status}". For women with PCOS, cycle irregularity is often driven by a combination of insulin resistance and chronic cortisol.

Here are some healthy habits to help encourage regulatory cycles:
1. **Consistent Supplementation**: Log your Inositol dose daily. Inositol supports ovarian follicle maturation.
2. **Low GI Eating**: Prevents severe insulin peaks, lowering androgen synthesis in the ovaries.
3. **Stress Mitigation**: High cortisol stalls cycle progression. Prioritize 7-8 hours of sleep.

*Note: Cycle predictions are estimates. If you miss your period for more than 90 days, please schedule a visit with your physician.*`;
    }
    else if (q.includes('doctor') || q.includes('physician') || q.includes('ask') || q.includes('question')) {
      response = `Preparing for a doctor's consultation is a great way to take control of your health! Here are suggested questions to ask your endocrinologist or gynecologist based on your logs:

1. "Given that my period cycles are averaging ${cycle.averageCycleLength} days with signs of irregularity, should we run a pelvic ultrasound to monitor ovarian volume?"
2. "I'm tracking my symptoms daily and notice consistent fatigue and bloating. Could we check my fasting insulin and thyroid panels (TSH, Free T3/T4) to evaluate metabolic indicators?"
3. "Are my current supplement dosages (like Inositol) aligned with my goal to regulate ovulation, or do you recommend prescription adjustments?"

You can print/export your PMOS **Health Summary PDF** from the analytics tab to show them your actual cycle logs and symptom severity charts!`;
    }
    else {
      response = `That's an interesting question! Managing PCOS is about small, consistent lifestyle changes.

* For insulin sensitivity: prioritize protein and fiber with each meal.
* For hormone balance: maintain a regular sleep schedule and focus on low-impact exercise.
* For tracking: print your PDF Health Summary to share with your gynecologist.

Is there a specific symptom (acne, bloating, fatigue) you would like to tackle today?`;
    }

    // Append Disclaimer
    response += `\n\n*(Disclaimer: I am an AI lifestyle coach. I provide educational lifestyle suggestions. I cannot provide medical diagnoses, treatment recommendations, or replace consultations with licensed healthcare professionals.)*`;

    db.addChatMessage('assistant', response);
    loadChat();
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to clear your chat history?")) {
      db.clearChatHistory();
      loadChat();
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col md:flex-row gap-6 animate-fade-in">
      
      {/* Left Pane: Chat Screen */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between overflow-hidden">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 dark:bg-slate-850 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center dark:bg-purple-900/30">
              <Sparkles className="h-4.5 w-4.5 text-primary" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-850 dark:text-white">AI Lifestyle Coach</h2>
              <p className="text-[10px] text-green-500 font-semibold flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> Active companion
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Coach Settings"
            >
              <Settings className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={handleClearHistory}
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition"
              title="Clear History"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Messages Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
          {messages.map(msg => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? "justify-end" : "justify-start"} animate-scale-in`}
              >
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                  isUser
                    ? "bg-primary text-white rounded-tr-none"
                    : "bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none dark:bg-slate-800/40 dark:border-slate-800 dark:text-slate-200"
                }`}>
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input box */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex gap-2 dark:border-slate-800 shrink-0">
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-250 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs focus:outline-none"
            placeholder="Ask about bloating, insulin resistance, or recipe recommendations..."
          />
          <button
            type="submit"
            className="p-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl transition shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

      </div>

      {/* Right Pane: Settings (Drawer layout on mobile, side panel on desktop) */}
      {showSettings && (
        <div className="w-full md:w-80 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between animate-scale-in shrink-0">
          <div>
            <h3 className="font-bold text-slate-850 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-slate-500" /> Coach Configurations
            </h3>
            
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">OPENAI API KEY (OPTIONAL)</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                  placeholder="sk-..."
                />
                <p className="text-[10px] text-slate-400 mt-1">If blank, responses run on the local rule simulator.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">PROMPT RULES TEMPLATE</label>
                <textarea
                  value={promptTemplate}
                  onChange={e => setPromptTemplate(e.target.value)}
                  rows={6}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs font-sans leading-normal"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-primary text-white font-bold rounded-lg text-xs hover:bg-purple-700 transition"
              >
                Save Configurations
              </button>

              {settingsSaved && (
                <div className="text-center text-xs text-green-600 font-semibold">
                  Coach configurations updated!
                </div>
              )}
            </form>
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2 dark:bg-blue-950/15 dark:border-blue-900/30">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-700 leading-normal dark:text-blue-400 font-medium">
              You can ask the coach: "What are insulin spikes?", "Give me a meal recommendation," or "What should I ask my doctor?".
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
