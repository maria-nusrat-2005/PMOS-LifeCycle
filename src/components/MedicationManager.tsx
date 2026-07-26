'use client';

import React, { useState, useEffect } from 'react';
import { db, Medication, MedicationLog } from '../lib/db';
import { Pill, Plus, Calendar, Check, Circle, AlertCircle } from 'lucide-react';

export default function MedicationManager() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [medSaved, setMedSaved] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'twice daily' | 'weekly'>('daily');
  const [notes, setNotes] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setMedications(db.getMedications());
    setLogs(db.getMedicationLogs());
  };

  const handleAddMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && dosage.trim()) {
      db.addMedication({
        name: name.trim(),
        dosage: dosage.trim(),
        frequency,
        notes: notes.trim() || undefined,
        startDate
      });

      // Clear Form
      setName('');
      setDosage('');
      setNotes('');
      setMedSaved(true);
      setTimeout(() => setMedSaved(false), 2000);
      loadData();
    }
  };

  const handleToggleActive = (id: string) => {
    db.toggleMedicationActive(id);
    loadData();
  };

  const handleLogDose = (medId: string, medName: string, currentlyTaken: boolean) => {
    db.logMedicationDose(medId, medName, !currentlyTaken, todayStr);
    loadData();
  };

  // Calculate Adherence rate for active meds over past 14 days
  const calculateAdherence = () => {
    const activeMeds = medications.filter(m => m.active);
    if (activeMeds.length === 0) return 100;

    let possibleDoses = 0;
    let takenDoses = 0;

    // Check past 14 days
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      // For each active medication, count required doses based on frequency
      activeMeds.forEach(med => {
        let dosesPerDay = 1;
        if (med.frequency === 'twice daily') dosesPerDay = 2;
        if (med.frequency === 'weekly') {
          // simple approximation: dose required only once a week (e.g. every Sunday)
          dosesPerDay = d.getDay() === 0 ? 1 : 0;
        }

        possibleDoses += dosesPerDay;

        // Check logs for this date
        const dayLogs = logs.filter(l => l.date === dateStr && l.medicationId === med.id);
        const takenCount = dayLogs.filter(l => l.taken).length;
        
        // Log counts
        if (med.frequency === 'twice daily') {
          // If twice daily and user logged taken, count how many. In local db we log single taken flag.
          // To approximate: if user checked it, count 2 taken.
          takenDoses += takenCount > 0 ? 2 : 0;
        } else {
          takenDoses += takenCount > 0 ? 1 : 0;
        }
      });
    }

    if (possibleDoses === 0) return 100;
    return Math.round((takenDoses / possibleDoses) * 100);
  };

  const compliance = calculateAdherence();
  const todayLogs = logs.filter(l => l.date === todayStr);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Medication & Supplement Manager</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Stay consistent with your cycle support. Adherence to insulin sensitizers (Metformin) and ovulation regulators (Inositol) directly improves long-term endocrine balances.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Compliance Meter */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">14-Day Compliance Rate</span>
            <p className="text-4xl font-extrabold text-slate-950 mt-1 dark:text-white">
              {compliance}%
            </p>
            <p className="text-xs text-slate-400 mt-2">Target adherence is 90%+</p>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-4 dark:bg-slate-800 overflow-hidden">
            <div
              style={{ width: `${compliance}%` }}
              className={`h-full rounded-full transition-all duration-500 ${
                compliance >= 90 ? "bg-emerald-500" : compliance >= 70 ? "bg-amber-500" : "bg-red-500"
              }`}
            />
          </div>
        </div>

        {/* Meds logged count */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Doses Logged Today</span>
          <p className="text-4xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {todayLogs.filter(l => l.taken).length} <span className="text-sm font-medium text-slate-400">doses</span>
          </p>
          <p className="text-xs text-slate-450 mt-2">Active schedule items: {medications.filter(m => m.active).length}</p>
        </div>

        {/* Warning card */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex gap-3 items-start">
          <AlertCircle className="h-5 w-5 text-purple-500 shrink-0 mt-0.5" />
          <div>
            <span className="text-xs font-semibold text-slate-450 uppercase tracking-wider">Supplements vs Prescriptions</span>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed dark:text-slate-400">
              Ensure you separate clinical prescription check-ins (Metformin, Spironolactone) from daily nutritional supplements (Inositol, Vitamin D, Zinc). Discuss all stacks with your physician.
            </p>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Checklist Log */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-2 flex items-center gap-2">
            <Pill className="h-5 w-5 text-primary" /> Today's Doses Checklist
          </h2>
          <p className="text-xs text-slate-400 mb-6">Tick checked items once consumed today.</p>

          {medications.filter(m => m.active).length === 0 ? (
            <p className="text-sm text-slate-400 italic">No active medications scheduled. Use the form to configure your daily prescriptions or supplements.</p>
          ) : (
            <div className="space-y-3">
              {medications
                .filter(m => m.active)
                .map(med => {
                  const log = todayLogs.find(l => l.medicationId === med.id);
                  const taken = log ? log.taken : false;

                  return (
                    <button
                      key={med.id}
                      onClick={() => handleLogDose(med.id, med.name, taken)}
                      className={`w-full flex items-center justify-between p-4 border rounded-xl transition text-left ${
                        taken
                          ? "bg-emerald-50/50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/10 dark:border-emerald-900/30 dark:text-emerald-450"
                          : "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-850 dark:text-slate-300 hover:bg-slate-100/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-6 w-6 rounded-lg border flex items-center justify-center shrink-0 ${
                          taken ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                        }`}>
                          {taken && <Check className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{med.name}</p>
                          <p className="text-xs opacity-75">{med.dosage} · {med.frequency}</p>
                          {med.notes && <p className="text-[10px] text-slate-400 mt-1 font-medium">{med.notes}</p>}
                        </div>
                      </div>
                      {taken && <span className="text-xs italic text-emerald-600 dark:text-emerald-400">Taken</span>}
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {/* Schedule Manager & Create Form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Add Medication Form */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 mb-4">Add Schedule Item</h3>
            
            <form onSubmit={handleAddMed} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">MEDICATION / SUPPLEMENT NAME</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="e.g., Metformin"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">DOSAGE</label>
                  <input
                    type="text"
                    required
                    value={dosage}
                    onChange={e => setDosage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                    placeholder="e.g., 500mg, 1 Capsule"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">FREQUENCY</label>
                  <select
                    value={frequency}
                    onChange={e => setFrequency(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="twice daily">Twice Daily</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">START DATE</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">DIRECTIONS / NOTES</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  placeholder="e.g., Take with dinner to avoid stomach upset"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 text-sm"
                >
                  <Plus className="h-4 w-4" /> Add to Schedule
                </button>
              </div>

              {medSaved && (
                <div className="text-center text-xs text-green-600 font-semibold mt-2">
                  Medication schedule created successfully!
                </div>
              )}
            </form>
          </div>

          {/* Schedule list with status toggles */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-850 dark:text-slate-100 mb-4">Configured Schedule Items</h3>
            
            <div className="space-y-3">
              {medications.map(med => (
                <div key={med.id} className="flex justify-between items-center p-3.5 bg-slate-50 rounded-xl border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800">
                  <div>
                    <h4 className={`font-bold text-sm ${med.active ? "text-slate-850 dark:text-slate-100" : "text-slate-400 line-through"}`}>{med.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Dose: {med.dosage} · Freq: {med.frequency} · Start: {new Date(med.startDate).toLocaleDateString()}
                    </p>
                    {med.notes && <p className="text-xs text-slate-450 italic mt-1 font-medium">"{med.notes}"</p>}
                  </div>
                  <button
                    onClick={() => handleToggleActive(med.id)}
                    className={`text-xs px-3 py-1.5 font-bold rounded-lg transition ${
                      med.active
                        ? "bg-purple-100 text-primary hover:bg-purple-200 dark:bg-purple-950/20"
                        : "bg-slate-200 text-slate-500 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-450"
                    }`}
                  >
                    {med.active ? "Pause Schedule" : "Resume Schedule"}
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
