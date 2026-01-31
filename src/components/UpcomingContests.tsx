// ...existing code...
import { useState, useEffect } from 'react';
import { ContestWithDetails, getContestState } from '../types/contest';
import { Calendar, Clock } from 'lucide-react';
import { api } from '../lib/api';

interface UpcomingContestsProps {
  contests?: ContestWithDetails[];
  onSelectContest: (contest: ContestWithDetails) => void;
}

export default function UpcomingContests({ contests, onSelectContest }: UpcomingContestsProps) {
  const [contestsState, setContestsState] = useState<ContestWithDetails[]>(contests ?? []);
  const [loading, setLoading] = useState<boolean>(!contests);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (contests) return;
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = (await api.contests.list()) as ContestWithDetails[];
        if (!mounted) return;
        const upcoming = data.filter((c) => getContestState(c) === 'upcoming');
        setContestsState(upcoming);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load upcoming contests');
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
        <h2 className="text-lg font-bold mb-3 text-gray-900">Upcoming Contests</h2>
        <div className="flex-1 flex items-center justify-center text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Upcoming Contests</h2>
        <div className="flex-1 flex items-center justify-center text-red-500">{error}</div>
      </div>
    );
  }

  if (contestsState.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Upcoming Contests</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-3">
            <Clock className="w-6 h-6 text-blue-400" />
          </div>
          <p className="text-gray-500 text-sm">No upcoming contests</p>
          <p className="text-gray-400 text-xs mt-1">Schedule your next challenge</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
      <h2 className="text-lg font-bold mb-3 text-gray-900">Upcoming Contests</h2>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {contestsState.map((contest, idx) => (
          <button
            key={contest.id}
            onClick={() => onSelectContest(contest)}
            className="w-full p-3 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200 group hover:shadow-sm"
          >
            <div className="flex items-start gap-2.5">
              <span className="text-sm font-bold text-gray-400 group-hover:text-blue-600 min-w-[24px] transition-colors">
                #{idx + 1}
              </span>
              <div className="flex-1 text-left min-w-0">
                <h3 className="font-semibold text-sm text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                  {contest.name}
                </h3>
                <div className="flex items-center gap-2.5 text-xs text-gray-500 mt-1.5">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span className="font-medium">
                      {new Date(contest.start_time).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span className="font-medium">
                      {new Date(contest.start_time).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
// ...existing code...