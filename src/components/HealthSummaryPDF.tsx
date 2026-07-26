'use client';

import React, { useState, useEffect } from 'react';
import { db, UserProfile, PeriodLog, Medication, WeightLog, SymptomLog } from '../lib/db';
import { Printer, ChevronLeft, Award } from 'lucide-react';

interface HealthSummaryPDFProps {
  onBack: () => void;
}

export default function HealthSummaryPDF({ onBack }: HealthSummaryPDFProps) {
  const [profile, setProfile] = useState<UserProfile>(db.getProfile());
  const [periods, setPeriods] = useState<PeriodLog[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([]);
  const [symptomLogs, setSymptomLogs] = useState<SymptomLog[]>([]);
  
  const [todayDate] = useState(new Date().toLocaleDateString(undefined, {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }));

  useEffect(() => {
    setProfile(db.getProfile());
    setPeriods(db.getPeriodLogs());
    setMedications(db.getMedications());
    setWeightLogs(db.getWeightLogs());
    setSymptomLogs(db.getSymptomLogs());
  }, []);

  const handlePrint = () => {
    window.print();
  };

  // Helper: calculate average symptom severity
  const getAverageSymptom = (key: keyof SymptomLog) => {
    if (symptomLogs.length === 0) return 0;
    const sum = symptomLogs.reduce((acc, curr) => acc + (curr[key] as number), 0);
    return (sum / symptomLogs.length).toFixed(1);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 py-6 px-4 sm:px-6">
      
      {/* Controls: hidden during print */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white font-bold text-sm"
        >
          <ChevronLeft className="h-5 w-5" /> Back to Dashboard
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-purple-700 text-white rounded-lg font-bold transition shadow-sm text-sm"
        >
          <Printer className="h-4 w-4" /> Trigger Browser Print
        </button>
      </div>

      {/* Main Print Layout Wrapper */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800 shadow-sm print:border-none print:shadow-none print:p-0 print:bg-white print:text-black">
        
        {/* Document Header */}
        <div className="flex justify-between items-start border-b-2 border-primary pb-6">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white print:text-black">
              PMOS Health Summary
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 print:text-slate-600">
              Personal lifestyle logs compiled for medical consultations.
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 font-semibold block uppercase">Report Generated On</span>
            <span className="font-bold text-sm text-slate-800 dark:text-slate-200 print:text-black">{todayDate}</span>
          </div>
        </div>

        {/* Profile Details Block */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">PATIENT NAME</span>
            <p className="font-bold text-sm text-slate-800 dark:text-slate-200 print:text-black">{profile.name}</p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">AGE / MARITAL STATUS</span>
            <p className="font-bold text-sm text-slate-800 dark:text-slate-200 print:text-black capitalize">
              {profile.age} Yrs · {profile.maritalStatus}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">HEIGHT & WEIGHT</span>
            <p className="font-bold text-sm text-slate-800 dark:text-slate-200 print:text-black">
              {profile.height} cm · {profile.weight} kg
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">PCOS DIAGNOSIS DATE</span>
            <p className="font-bold text-sm text-slate-800 dark:text-slate-200 print:text-black">
              {profile.diagnosisDate ? new Date(profile.diagnosisDate).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>

        {/* Focus Areas & Meds */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="font-bold text-xs uppercase text-slate-400 mb-2">Prescribed Stack & Active Supplements</h3>
            {medications.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No medications scheduled.</p>
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 print:text-black">
                {medications.map(med => (
                  <li key={med.id} className="flex justify-between items-start border-b border-dashed border-slate-100 pb-1.5 dark:border-slate-800">
                    <div>
                      <strong className="font-semibold text-slate-800 dark:text-slate-200 print:text-black">{med.name}</strong> ({med.dosage})
                      {med.notes && <p className="text-[10px] text-slate-400">"{med.notes}"</p>}
                    </div>
                    <span className="font-medium shrink-0 uppercase text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {med.frequency}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="font-bold text-xs uppercase text-slate-400 mb-2 font-sans">Patient Core Focus Goals</h3>
            <div className="flex flex-wrap gap-2">
              {profile.goals.map((g, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 bg-purple-50 text-primary border border-purple-100 rounded-full text-xs font-semibold dark:bg-purple-900/10 dark:border-purple-800/40 print:bg-slate-100 print:text-black print:border-slate-200"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 1. Cycle history */}
        <div className="py-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-sm text-slate-850 dark:text-white mb-3 flex items-center gap-1.5 uppercase print:text-black">
            1. Menstrual Cycle History
          </h2>
          
          {periods.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No period cycle entries cataloged.</p>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400">
                  <th className="py-2">START DATE</th>
                  <th className="py-2">END DATE</th>
                  <th className="py-2">DURATION</th>
                  <th className="py-2">FLOW</th>
                  <th className="py-2">PAIN LEVEL</th>
                  <th className="py-2">LOG NOTES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {periods.map(log => {
                  const start = new Date(log.startDate);
                  const end = new Date(log.endDate);
                  const duration = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

                  return (
                    <tr key={log.id} className="text-slate-700 dark:text-slate-300 print:text-black">
                      <td className="py-2.5 font-semibold">{start.toLocaleDateString()}</td>
                      <td className="py-2.5 font-semibold">{end.toLocaleDateString()}</td>
                      <td className="py-2.5">{duration} Days</td>
                      <td className="py-2.5 capitalize">{log.flowIntensity}</td>
                      <td className="py-2.5">{log.painLevel} / 5</td>
                      <td className="py-2.5 italic text-slate-500">{log.notes || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* 2. Symptom severity averages */}
        <div className="py-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-sm text-slate-850 dark:text-white mb-3 flex items-center gap-1.5 uppercase print:text-black">
            2. Symptom Severity Metrics (Averages)
          </h2>
          
          {symptomLogs.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No symptom logs found.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl dark:bg-slate-800/40 print:bg-white print:border print:border-slate-200">
                <span className="block font-bold text-slate-400">ACNE SEVERITY</span>
                <span className="text-lg font-bold text-slate-850 dark:text-white print:text-black">{getAverageSymptom('acne')} / 5</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl dark:bg-slate-800/40 print:bg-white print:border print:border-slate-200">
                <span className="block font-bold text-slate-400">HAIR FALL</span>
                <span className="text-lg font-bold text-slate-850 dark:text-white print:text-black">{getAverageSymptom('hairFall')} / 5</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl dark:bg-slate-800/40 print:bg-white print:border print:border-slate-200">
                <span className="block font-bold text-slate-400">FATIGUE INDEX</span>
                <span className="text-lg font-bold text-slate-850 dark:text-white print:text-black">{getAverageSymptom('fatigue')} / 5</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl dark:bg-slate-800/40 print:bg-white print:border print:border-slate-200">
                <span className="block font-bold text-slate-400">BLOATING CURVES</span>
                <span className="text-lg font-bold text-slate-850 dark:text-white print:text-black">{getAverageSymptom('bloating')} / 5</span>
              </div>
            </div>
          )}
        </div>

        {/* 3. Weight log values */}
        <div className="py-6 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-bold text-sm text-slate-850 dark:text-white mb-3 flex items-center gap-1.5 uppercase print:text-black">
            3. Weight & Body Metrics Track
          </h2>
          
          {weightLogs.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No weight entries found.</p>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400">
                  <th className="py-2">LOG DATE</th>
                  <th className="py-2">WEIGHT (KG)</th>
                  <th className="py-2">BODY MASS INDEX (BMI)</th>
                  <th className="py-2">WAIST CIRCUMFERENCE (CM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {weightLogs.slice(-6).map(log => (
                  <tr key={log.id} className="text-slate-700 dark:text-slate-300 print:text-black">
                    <td className="py-2">{new Date(log.date).toLocaleDateString()}</td>
                    <td className="py-2 font-bold">{log.weight} kg</td>
                    <td className="py-2">{log.bmi}</td>
                    <td className="py-2">{log.waistCircumference || '—'} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Disclaimer */}
        <div className="mt-8 pt-4 border-t border-slate-100 text-[10px] text-slate-400 leading-normal dark:border-slate-800 print:text-slate-500">
          <p>
            <strong>Medical Disclaimer:</strong> PMOS Health Summary is compiled based on user self-reported lifestyle and symptom logs. It is intended for educational purposes and to support patient-provider communication. It is not a clinical diagnosis or treatment prescription. Any adjustments in medication stacks or health guidelines must be reviewed by a licensed endocrinologist, gynecologist, or general physician.
          </p>
        </div>

      </div>
    </div>
  );
}
