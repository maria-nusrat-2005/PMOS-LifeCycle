'use client';

import React, { useState, useEffect } from 'react';
import { db, PeriodLog } from '../lib/db';
import { Calendar as CalendarIcon, Plus, Trash2, HelpCircle, Info } from 'lucide-react';

export default function PeriodTracker() {
  const [periodLogs, setPeriodLogs] = useState<PeriodLog[]>([]);
  const [stats, setStats] = useState<any>({});
  const [showLogModal, setShowLogModal] = useState(false);

  // Form State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy'>('medium');
  const [pain, setPain] = useState(3);
  const [notes, setNotes] = useState('');

  // Calendar State
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0-indexed

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = () => {
    setPeriodLogs(db.getPeriodLogs());
    setStats(db.getCycleStats());
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    db.addPeriodLog({
      startDate,
      endDate,
      flowIntensity: flow,
      painLevel: pain,
      notes
    });
    // Reset Form
    setStartDate('');
    setEndDate('');
    setFlow('medium');
    setPain(3);
    setNotes('');
    setShowLogModal(false);
    loadLogs();
  };

  const handleDeleteLog = (id: string) => {
    if (confirm("Are you sure you want to delete this period log?")) {
      db.deletePeriodLog(id);
      loadLogs();
    }
  };

  // Calendar Helpers
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayIndex = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const getMonthName = (monthIdx: number) => {
    const names = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    return names[monthIdx];
  };

  // Determine if a specific day is in a period range
  const isPeriodDay = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const targetTime = new Date(dateStr).getTime();

    return periodLogs.some(log => {
      const start = new Date(log.startDate).getTime();
      const end = new Date(log.endDate).getTime();
      return targetTime >= start && targetTime <= end;
    });
  };

  // Determine if a specific day is predicted period start
  const isPredictedStartDay = (day: number) => {
    if (!stats.nextPredictedDate) return false;
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return dateStr === stats.nextPredictedDate;
  };

  const renderDays = () => {
    const totalDays = daysInMonth(currentYear, currentMonth);
    const startIdx = firstDayIndex(currentYear, currentMonth);
    const cells: React.ReactNode[] = [];

    // Empty cells for padding
    for (let i = 0; i < startIdx; i++) {
      cells.push(<div key={`empty-${i}`} className="p-2" />);
    }

    // Days cells
    for (let day = 1; day <= totalDays; day++) {
      const isPeriod = isPeriodDay(day);
      const isPredicted = isPredictedStartDay(day);
      const isToday = new Date().getDate() === day &&
                      new Date().getMonth() === currentMonth &&
                      new Date().getFullYear() === currentYear;

      cells.push(
        <div
          key={`day-${day}`}
          className={`p-2 h-10 md:h-12 border border-slate-100 flex flex-col justify-between items-center rounded-lg relative ${
            isPeriod
              ? "bg-pink-100 text-pink-700 font-bold dark:bg-pink-900/40 dark:text-pink-300 border-pink-200"
              : isPredicted
              ? "border-purple-300 border-dashed bg-purple-50 text-purple-700 font-semibold dark:bg-purple-950/20 dark:text-purple-300"
              : "bg-white text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300"
          }`}
        >
          <span className={`text-xs ${isToday ? "bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center font-bold" : ""}`}>
            {day}
          </span>
          {isPeriod && <span className="h-1.5 w-1.5 rounded-full bg-secondary" />}
          {isPredicted && <span className="text-[8px] uppercase tracking-wider text-purple-500 font-bold">Est</span>}
        </div>
      );
    }

    return cells;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Menstrual Cycle Tracker</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Log active days and view predictions. Ideal for keeping tabs on irregular cycles.
          </p>
        </div>
        <button
          onClick={() => setShowLogModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-secondary hover:bg-pink-600 text-white rounded-xl font-semibold shadow-md transition"
        >
          <Plus className="h-5 w-5" /> Log Period
        </button>
      </div>

      {/* Cycle stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Cycle Length</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {stats.averageCycleLength || 35} <span className="text-sm font-medium text-slate-400">days</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">Calculated from past logged cycles</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Duration</span>
          <p className="text-3xl font-extrabold text-slate-950 mt-1 dark:text-white">
            {stats.averagePeriodDuration || 5} <span className="text-sm font-medium text-slate-400">days</span>
          </p>
          <p className="text-xs text-slate-400 mt-2">Average days bleeding</p>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cycle Consistency</span>
          <p className={`text-lg font-bold mt-2 ${
            stats.isIrregular ? "text-amber-500" : "text-emerald-500"
          }`}>
            {stats.status || "Calculating"}
          </p>
          {stats.daysLate > 0 && (
            <p className="text-xs text-red-500 mt-1 font-semibold">Late by {stats.daysLate} days</p>
          )}
        </div>
      </div>

      {/* Main Grid: Calendar & Log History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Calendar Box */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <CalendarIcon className="h-5 w-5 text-secondary" /> Cycle Calendar
            </h2>
            <div className="flex items-center gap-3">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800 dark:text-white"
              >
                ◀
              </button>
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 min-w-28 text-center">
                {getMonthName(currentMonth)} {currentYear}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800 dark:text-white"
              >
                ▶
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 mb-2">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {renderDays()}
          </div>

          {/* Legends */}
          <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-pink-100 border border-pink-200 dark:bg-pink-900/40" />
              <span>Logged Period Day</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-purple-300 border-dashed bg-purple-50 dark:bg-purple-950/20" />
              <span>Predicted Cycle Start Date</span>
            </div>
          </div>
        </div>

        {/* Log History */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-4">Cycle Log History</h2>
            {periodLogs.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No cycle dates logged yet. Click "Log Period" to get started.</p>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {periodLogs.map(log => {
                  const start = new Date(log.startDate);
                  const end = new Date(log.endDate);
                  const duration = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

                  return (
                    <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 relative group dark:bg-slate-800/40 dark:border-slate-800 animate-scale-in">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-100">
                            {start.toLocaleDateString(undefined, {month: 'short', day: 'numeric'})} - {end.toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                          </p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Duration: {duration} days · Flow: <span className="capitalize">{log.flowIntensity}</span>
                          </p>
                          <p className="text-xs text-slate-400">
                            Pain Index: {log.painLevel} / 5
                          </p>
                          {log.notes && (
                            <p className="text-xs text-slate-500 italic mt-1.5 border-t border-slate-100/50 pt-1 dark:border-slate-800">
                              "{log.notes}"
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition shrink-0 p-1 rounded-md hover:bg-red-50 dark:hover:bg-red-950/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-xl flex gap-2 dark:bg-blue-950/15 dark:border-blue-900/30">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-700 leading-normal dark:text-blue-400">
              Menstrual logging builds statistical history. Share these records with your Gynecologist to help analyze hormone fluctuations.
            </p>
          </div>
        </div>

      </div>

      {/* Log Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-6 dark:bg-slate-900 dark:border-slate-800 animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-850 dark:text-slate-150">Log Period Cycle</h3>
              <button
                onClick={() => setShowLogModal(false)}
                className="text-slate-400 hover:text-slate-650 text-xl font-semibold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddLog} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">START DATE</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-secondary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">END DATE</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-secondary focus:border-transparent dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">FLOW INTENSITY</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['light', 'medium', 'heavy'] as const).map(f => (
                    <button
                      type="button"
                      key={f}
                      onClick={() => setFlow(f)}
                      className={`py-1.5 rounded-lg text-xs font-bold capitalize border transition ${
                        flow === f
                          ? "bg-pink-50 border-secondary text-secondary dark:bg-pink-950/20"
                          : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-750 dark:hover:bg-slate-800"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">PAIN LEVEL (1-5)</label>
                <div className="flex justify-between items-center gap-2">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button
                      type="button"
                      key={v}
                      onClick={() => setPain(v)}
                      className={`w-9 h-9 rounded-full font-bold text-xs border transition ${
                        pain === v
                          ? "bg-purple-50 border-primary text-primary dark:bg-purple-950/20"
                          : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-750 dark:hover:bg-slate-800"
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">NOTES</label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-secondary focus:border-transparent bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white text-sm"
                  rows={2}
                  placeholder="Spotting, severe bloating, breast tenderness, etc."
                />
              </div>

              <div className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight">
                *Prediction Disclaimer: Menstrual cycle estimations are calculations and may not reflect biological onset. Not for birth control or medical diagnoses.
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="w-1/3 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2 bg-secondary hover:bg-pink-650 text-white rounded-lg text-xs font-bold transition shadow-sm"
                >
                  Save Log Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
