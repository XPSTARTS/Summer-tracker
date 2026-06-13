import React, { useState, useEffect } from 'react';
import { useTracker, getTodayDateString } from '../context/TrackerContext';
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  Save, 
  List, 
  FileText,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Eye
} from 'lucide-react';

export const Journal: React.FC = () => {
  const { state, dispatch, getWorkoutDayNumber } = useTracker();
  const [selectedDateStr, setSelectedDateStr] = useState(getTodayDateString());
  const [accomplished, setAccomplished] = useState('');
  const [missed, setMissed] = useState('');
  const [isTimelineView, setIsTimelineView] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  // Load existing entries when date changes
  useEffect(() => {
    const entry = state.dayEntries[selectedDateStr];
    setAccomplished(entry?.journalWhat || '');
    setMissed(entry?.journalMissed || '');
    setSaveStatus('idle');
    setStatusMessage('');
  }, [selectedDateStr, state.dayEntries]);

  const handlePrevDay = () => {
    const d = new Date(selectedDateStr);
    d.setDate(d.getDate() - 1);
    setSelectedDateStr(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDateStr);
    d.setDate(d.getDate() + 1);
    setSelectedDateStr(d.toISOString().split('T')[0]);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accomplished.trim() && !missed.trim()) {
      setSaveStatus('error');
      setStatusMessage('Please fill out at least one section before saving.');
      return;
    }

    dispatch({
      type: 'SAVE_JOURNAL',
      payload: {
        date: selectedDateStr,
        journalWhat: accomplished.trim(),
        journalMissed: missed.trim()
      }
    });

    setSaveStatus('success');
    setStatusMessage('Journal entry saved successfully.');
    setTimeout(() => {
      setSaveStatus('idle');
      setStatusMessage('');
    }, 3000);
  };

  // Get all days that contain notes, sorted newest first
  const journalEntries = Object.values(state.dayEntries)
    .filter(entry => entry.journalWhat.trim() !== '' || entry.journalMissed.trim() !== '')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleEditFromTimeline = (dateStr: string) => {
    setSelectedDateStr(dateStr);
    setIsTimelineView(false);
  };

  const dayNum = getWorkoutDayNumber(selectedDateStr);
  const formattedDate = new Date(selectedDateStr).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="space-y-8">
      {/* Header & Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-zinc-900 dark:text-white tracking-tight flex items-center gap-3">
            <BookOpen className="text-emerald-500" />
            Summer Logbook
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Reflect on daily achievements, note obstacles, and browse your personal summer history.
          </p>
        </div>

        {/* View Switcher Button */}
        <button
          onClick={() => setIsTimelineView(!isTimelineView)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-650 hover:text-zinc-850 dark:text-zinc-300 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm font-semibold cursor-pointer shadow-sm transition-colors self-start md:self-auto"
        >
          {isTimelineView ? (
            <>
              <FileText size={16} className="text-emerald-500" />
              Write Entry
            </>
          ) : (
            <>
              <List size={16} className="text-emerald-500" />
              All Notes Timeline
            </>
          )}
        </button>
      </div>

      {!isTimelineView ? (
        /* Journal Editor Mode */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Form - 8 columns */}
          <form onSubmit={handleSave} className="lg:col-span-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            {/* Date Navigator Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrevDay}
                  className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="text-left">
                  <h2 className="font-heading font-extrabold text-base text-zinc-900 dark:text-white leading-tight">
                    {formattedDate}
                  </h2>
                  <span className="text-[10px] font-bold text-emerald-500 uppercase">Day {dayNum} of 90</span>
                </div>
                <button
                  type="button"
                  onClick={handleNextDay}
                  className="p-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Date Input Selector */}
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-zinc-400" />
                <input
                  type="date"
                  value={selectedDateStr}
                  onChange={(e) => setSelectedDateStr(e.target.value)}
                  className="bg-transparent text-xs font-bold text-zinc-500 dark:text-zinc-400 focus:outline-none border-b border-zinc-200 dark:border-zinc-800 py-1"
                />
              </div>
            </div>

            {/* Notification Bar */}
            {saveStatus !== 'idle' && (
              <div className={`p-4 rounded-2xl flex items-start gap-2.5 text-xs font-semibold border ${
                saveStatus === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                  : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
              }`}>
                {saveStatus === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                <span>{statusMessage}</span>
              </div>
            )}

            {/* accomplishments */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                What did I accomplish?
              </label>
              <textarea
                value={accomplished}
                onChange={(e) => setAccomplished(e.target.value)}
                placeholder="Write down what went well today, tasks completed, problems solved, and details of your growth..."
                rows={5}
                className="w-full px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 leading-relaxed resize-y"
              />
            </div>

            {/* misses */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                What did I miss / obstacles?
              </label>
              <textarea
                value={missed}
                onChange={(e) => setMissed(e.target.value)}
                placeholder="What did you miss today? What obstacles popped up and how will you correct course tomorrow?"
                rows={4}
                className="w-full px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 leading-relaxed resize-y"
              />
            </div>

            {/* Save Action */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-400 dark:hover:bg-emerald-505 dark:text-zinc-950 text-white font-semibold text-sm transition-all cursor-pointer shadow-md shadow-emerald-500/10"
            >
              <Save size={16} />
              Save Journal Entry
            </button>
          </form>

          {/* Quick tips panel - 4 columns */}
          <div className="lg:col-span-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-heading font-extrabold text-sm text-zinc-850 dark:text-white uppercase tracking-wider">
              Reflection Prompts
            </h3>
            <div className="space-y-3.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              <p>Journaling at the end of each day builds mindfulness. Here are key reflections to think about:</p>
              <ul className="space-y-2 list-disc list-inside">
                <li>What did you learn during your learning sessions?</li>
                <li>How was your workout execution? Did you apply overload?</li>
                <li>Were you able to resist junk foods and drink enough water?</li>
                <li>If you missed a goal, was it due to lack of time or lack of focus?</li>
              </ul>
            </div>
          </div>
        </div>
      ) : (
        /* Notes Timeline View Mode */
        <div className="max-w-3xl mx-auto space-y-6">
          {journalEntries.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-16 text-center text-zinc-450 dark:text-zinc-500">
              <FileText size={48} className="mx-auto mb-3 opacity-45 text-emerald-500" />
              <h3 className="font-heading font-extrabold text-lg text-zinc-700 dark:text-zinc-300">Your logbook is empty</h3>
              <p className="text-sm mt-1">Reflect on your accomplishments by creating your first entry.</p>
              <button
                onClick={() => setIsTimelineView(false)}
                className="mt-6 px-4 py-2 text-xs font-bold rounded-xl bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 cursor-pointer"
              >
                Start Writing
              </button>
            </div>
          ) : (
            <div className="relative border-l border-zinc-200 dark:border-zinc-800 ml-4 pl-6 md:pl-8 space-y-8 py-2">
              {journalEntries.map(entry => {
                const entryDayNum = getWorkoutDayNumber(entry.date);
                const entryFormattedDate = new Date(entry.date).toLocaleDateString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                });

                return (
                  <div key={entry.date} className="relative group">
                    {/* Circle Indicator on vertical line */}
                    <div className="absolute -left-[31px] md:-left-[39px] top-1.5 w-4 h-4 rounded-full border-2 border-emerald-500 bg-white dark:bg-zinc-950 group-hover:scale-110 transition-all shadow-sm shadow-emerald-500/10" />

                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-850 rounded-3xl p-6 shadow-sm hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col gap-4">
                      {/* Entry Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
                        <div className="flex items-baseline gap-2">
                          <span className="font-heading font-extrabold text-base text-zinc-850 dark:text-white">
                            {entryFormattedDate}
                          </span>
                          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase">
                            Day {entryDayNum}
                          </span>
                        </div>

                        {/* Read/Edit Button */}
                        <button
                          onClick={() => handleEditFromTimeline(entry.date)}
                          className="flex items-center gap-1 text-[11px] font-bold text-emerald-500 hover:text-emerald-600 transition-colors cursor-pointer"
                        >
                          <Eye size={12} />
                          Read / Edit
                        </button>
                      </div>

                      {/* Snippet Accomplished */}
                      {entry.journalWhat.trim() && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500 uppercase block">Accomplishments:</span>
                          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed truncate-2-lines">
                            {entry.journalWhat.length > 200 
                              ? `${entry.journalWhat.slice(0, 200)}...` 
                              : entry.journalWhat
                            }
                          </p>
                        </div>
                      )}

                      {/* Snippet Missed */}
                      {entry.journalMissed.trim() && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-extrabold tracking-widest text-rose-450 dark:text-rose-500 uppercase block">Misses / Obstacles:</span>
                          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 leading-relaxed truncate-2-lines">
                            {entry.journalMissed.length > 200 
                              ? `${entry.journalMissed.slice(0, 200)}...` 
                              : entry.journalMissed
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
