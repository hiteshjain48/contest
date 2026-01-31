import { useState, useEffect } from 'react';
import { ContestWithDetails, getContestState } from '../types/contest';
import { Calendar, Archive } from 'lucide-react';
import { api } from '../lib/api';
// ...existing code...

interface PastContestsProps {
  contests?: ContestWithDetails[]; // optional: can be provided or fetched from API
  onSelectContest: (contest: ContestWithDetails) => void;
}

export default function PastContests({ contests, onSelectContest }: PastContestsProps) {
  const [contestsState, setContestsState] = useState<ContestWithDetails[]>(contests ?? []);
  const [loading, setLoading] = useState<boolean>(!contests);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (contests) return; // already provided
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.contests.list();
        if (!mounted) return;
        const past = (data as ContestWithDetails[]).filter((c) => getContestState(c) === 'past');
        setContestsState(past);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load past contests');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [contests]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Past Contests</h2>
        <div className="flex-1 flex items-center justify-center text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Past Contests</h2>
        <div className="flex-1 flex items-center justify-center text-red-500">{error}</div>
      </div>
    );
  }

  if (contestsState.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Past Contests</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <Archive className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm">No past contests</p>
          <p className="text-gray-400 text-xs mt-1">Your history will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
      <h2 className="text-lg font-bold mb-3 text-gray-900">Past Contests</h2>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {contestsState.map((contest) => (
          <button
            key={contest.id}
            onClick={() => onSelectContest(contest)}
            className="w-full text-left p-3 border border-gray-200 rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 group hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm text-gray-900 group-hover:text-gray-700 transition-colors truncate">
                  {contest.name}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1.5">
                  <Calendar className="w-3 h-3 flex-shrink-0" />
                  <span className="font-medium">
                    {new Date(contest.start_time).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-semibold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {contest.questions.length} Q
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
// ...existing code...