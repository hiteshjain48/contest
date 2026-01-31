import { ContestWithDetails } from '../types/contest';
import { ChevronDown, ChevronRight, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../lib/api';

interface ActiveContestsProps {
  contests?: ContestWithDetails[]; // optional: can be provided or fetched from API
}

export default function ActiveContests({ contests }: ActiveContestsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [contestsState, setContestsState] = useState<ContestWithDetails[]>(contests ?? []);
  const [loading, setLoading] = useState<boolean>(!contests);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.contests.list();
        if (mounted) setContestsState(data as ContestWithDetails[]);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load contests');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Active Contests</h2>
        <div className="flex-1 flex items-center justify-center text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Active Contests</h2>
        <div className="flex-1 flex items-center justify-center text-red-500">{error}</div>
      </div>
    );
  }

  if (contestsState.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Active Contests</h2>
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <Zap className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-gray-500 text-sm">No active contests</p>
          <p className="text-gray-400 text-xs mt-1">Create a contest to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
      <h2 className="text-lg font-bold mb-3 text-gray-900">Active Contests</h2>
      <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
        {contestsState.map((contest) => (
          <div key={contest.id} className="relative bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all duration-200">
            <div className="absolute top-0 right-0 w-24 h-24 bg-green-200 rounded-full opacity-20 blur-2xl"></div>
            <div className="relative">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-base text-gray-900 flex-1">{contest.name}</h3>
                <div className="flex items-center gap-1 bg-green-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                  LIVE
                </div>
              </div>
              <button
                onClick={() => setExpandedId(expandedId === contest.id ? null : contest.id)}
                className="flex items-center text-sm text-gray-700 hover:text-gray-900 font-medium transition-colors"
              >
                {expandedId === contest.id ? (
                  <ChevronDown className="w-4 h-4 mr-1" />
                ) : (
                  <ChevronRight className="w-4 h-4 mr-1" />
                )}
                {contest.questions?.length ?? 0} question{(contest.questions?.length ?? 0) !== 1 ? 's' : ''}
              </button>
              {expandedId === contest.id && (
                <div className="mt-2.5 space-y-1.5">
                  {contest.questions?.map((q: any, idx: number) => (
                    <a
                      key={q.id ?? idx}
                      href={q.question_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-sm text-blue-600 hover:text-blue-800 font-medium bg-white/50 px-3 py-2 rounded-lg hover:bg-white/80 transition-all"
                    >
                      {idx + 1}. {q.question_title}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}