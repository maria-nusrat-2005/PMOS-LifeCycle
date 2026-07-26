'use client';

import React, { useState, useEffect } from 'react';
import { db, MedicalReport } from '../lib/db';
import { FileText, Plus, Trash2, Eye, Info, ShieldAlert, CheckCircle } from 'lucide-react';

export default function MedicalReports() {
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [activeReport, setActiveReport] = useState<MedicalReport | null>(null);

  // Form State
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState<MedicalReport['fileType']>('blood');
  const [doctorName, setDoctorName] = useState('');
  const [notes, setNotes] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = () => {
    setReports(db.getReports());
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (fileName.trim()) {
      db.addReport({
        date,
        fileName: fileName.trim().endsWith('.pdf') ? fileName.trim() : `${fileName.trim()}.pdf`,
        fileType,
        fileSize: "128 KB", // mock size
        doctorName: doctorName.trim() || undefined,
        notes: notes.trim() || undefined,
        contentSimulated: content.trim() || "Laboratory content verification scanned. Standard profiles within margin."
      });

      // Reset Form
      setFileName('');
      setDoctorName('');
      setNotes('');
      setContent('');
      setShowUploadModal(false);
      setUploadSuccess(true);
      setTimeout(() => setUploadSuccess(false), 2000);
      loadReports();
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this health report?")) {
      db.deleteReport(id);
      loadReports();
    }
  };

  const getReportIconColor = (type: MedicalReport['fileType']) => {
    switch (type) {
      case 'hormone': return 'text-purple-500 bg-purple-50';
      case 'ultrasound': return 'text-pink-500 bg-pink-50';
      case 'blood': return 'text-red-500 bg-red-50';
      default: return 'text-slate-500 bg-slate-50';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-slate-50">Medical Records Vault</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Securely catalog blood panels, endocrine sheets, and ultrasound records locally.
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-purple-700 text-white rounded-xl font-bold transition shadow-sm text-sm"
        >
          <Plus className="h-4.5 w-4.5" /> Upload Document
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Reports Directory (Left 2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h2 className="font-bold text-lg text-slate-850 dark:text-slate-100 mb-4">Document Catalog</h2>
            
            {reports.length === 0 ? (
              <p className="text-sm text-slate-400 italic">No health records saved yet. Use the upload trigger to register logs.</p>
            ) : (
              <div className="space-y-3">
                {reports.map(rep => (
                  <div
                    key={rep.id}
                    className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800 hover:border-slate-200 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-xl shrink-0 ${getReportIconColor(rep.fileType)}`}>
                        <FileText className="h-6 w-6" />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-850 dark:text-white capitalize">
                          {rep.fileName.replace('.pdf', '')}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Date: {new Date(rep.date).toLocaleDateString()} · Category: <span className="capitalize font-semibold">{rep.fileType}</span> · Size: {rep.fileSize}
                        </p>
                        {rep.doctorName && <p className="text-[10px] text-slate-450 mt-1">Prescribed: {rep.doctorName}</p>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setActiveReport(rep)}
                        className="p-2 border border-slate-200 hover:bg-slate-150 text-slate-550 rounded-xl transition dark:border-slate-700"
                        title="View Report Content"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rep.id)}
                        className="p-2 border border-slate-200 hover:bg-red-50 hover:text-red-500 text-slate-400 rounded-xl transition dark:border-slate-700"
                        title="Delete Record"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Security / Privacy details */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col gap-3">
            <ShieldAlert className="h-8 w-8 text-primary shrink-0" />
            <h3 className="font-bold text-slate-850 dark:text-slate-100">Local Sandbox Security</h3>
            <p className="text-xs text-slate-500 leading-relaxed dark:text-slate-400">
              PMOS platform values health record confidentiality. All document catalog headers and scan contents are stored locally in your browser's private sandbox storage (`localStorage`). No files are synced to external cloud databases without active RLS configurations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex gap-2.5 items-start">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-700 leading-normal dark:text-blue-400">
              Scanned blood work reports display testosterone and endocrine thresholds. Make sure details match clinical reference indexes for your lab.
            </p>
          </div>
        </div>

      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-6 dark:bg-slate-900 dark:border-slate-800 animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-850 dark:text-slate-150">Upload Medical Document</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-650 text-xl font-semibold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">DATE OF TEST</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">REPORT CATEGORY</label>
                  <select
                    value={fileType}
                    onChange={e => setFileType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                  >
                    <option value="blood">Blood Count</option>
                    <option value="hormone">Endocrine Panel</option>
                    <option value="ultrasound">Pelvic Ultrasound</option>
                    <option value="prescription">Prescription Card</option>
                    <option value="notes">Clinical Notes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">DOCUMENT TITLE</label>
                <input
                  type="text"
                  required
                  value={fileName}
                  onChange={e => setFileName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                  placeholder="e.g., fast_insulin_june_2026"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">DOCTOR / CLINIC NAME</label>
                <input
                  type="text"
                  value={doctorName}
                  onChange={e => setDoctorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                  placeholder="e.g., Dr. Catherine Bennett"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">SUMMARY / DOCTOR NOTES</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs"
                  placeholder="e.g., Follow up check in 3 months"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">SCAN CONTENTS / TEST DATA (SIMULATED)</label>
                <textarea
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-primary dark:bg-slate-800 dark:border-slate-700 dark:text-white text-xs font-mono"
                  placeholder="Paste lab text here: Fasting Glucose: 90 mg/dL, Insulin: 12 mIU/L"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="w-1/3 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-2 bg-primary hover:bg-purple-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {activeReport && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-md w-full p-6 dark:bg-slate-900 dark:border-slate-800 animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-850 dark:text-slate-150 capitalize">
                {activeReport.fileName.replace('.pdf', '')}
              </h3>
              <button
                onClick={() => setActiveReport(null)}
                className="text-slate-400 hover:text-slate-650 text-xl font-semibold"
              >
                ×
              </button>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-xs border-b border-slate-100 pb-2 dark:border-slate-800">
                <div>
                  <span className="text-slate-455 font-bold">Category:</span> <span className="capitalize dark:text-slate-300">{activeReport.fileType}</span>
                </div>
                <div>
                  <span className="text-slate-455 font-bold">Date Logged:</span> <span className="dark:text-slate-300">{new Date(activeReport.date).toLocaleDateString()}</span>
                </div>
              </div>

              {activeReport.doctorName && (
                <p className="text-xs text-slate-700 dark:text-slate-350">
                  <strong>Consulting Doctor:</strong> {activeReport.doctorName}
                </p>
              )}

              {activeReport.notes && (
                <p className="text-xs text-slate-700 dark:text-slate-350">
                  <strong>Clinical Summary:</strong> {activeReport.notes}
                </p>
              )}

              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 dark:bg-slate-950 dark:border-slate-800">
                <span className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Test Scans Details</span>
                <p className="text-[11px] font-mono leading-normal text-slate-750 dark:text-slate-300 whitespace-pre-wrap">
                  {activeReport.contentSimulated || "No scanner contents cataloged."}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setActiveReport(null)}
                className="px-5 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-purple-700 transition"
              >
                Close Report
              </button>
            </div>
          </div>
        </div>
      )}

      {uploadSuccess && (
        <div className="fixed bottom-4 right-4 bg-emerald-500 text-white px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-1.5 font-semibold text-xs animate-scale-in">
          <CheckCircle className="h-4 w-4" /> Report registered to secure storage vaults!
        </div>
      )}

    </div>
  );
}
