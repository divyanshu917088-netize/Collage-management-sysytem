import { useState } from 'react';
import { attendanceSubjects } from '../Data/mockData';

export default function Attendance() {
  const [records, setRecords] = useState(attendanceSubjects);

  const markPresent = (code) => {
    setRecords((prev) =>
      prev.map((item) =>
        item.code === code
          ? { ...item, present: item.present + 1, total: item.total + 1 }
          : item
      )
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-white">Subject-Wise Attendance</h2>
        <p className="text-sm text-slate-400">
          75% se kam attendance par low-attendance warning dikhti hai.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {records.map((item) => {
          const pct = ((item.present / item.total) * 100).toFixed(1);
          const isLow = parseFloat(pct) < 75;

          return (
            <div
              key={item.code}
              className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/80 p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-blue-400">{item.code}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      isLow
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">
                  {item.subject}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Classes Attended: {item.present} / {item.total}
                </p>
              </div>

              <button
                onClick={() => markPresent(item.code)}
                className="mt-4 w-full rounded-lg bg-blue-600/20 py-2 text-xs font-semibold text-blue-300 transition hover:bg-blue-600 hover:text-white"
              >
                + Mark 1 Class Present
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}