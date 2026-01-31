import { ContestWithDetails, getContestState } from '../types/contest';
import { X, Calendar, Clock, Users, Link as LinkIcon } from 'lucide-react';

interface ContestDetailModalProps {
  contest: ContestWithDetails;
  onClose: () => void;
}

export default function ContestDetailModal({ contest, onClose }: ContestDetailModalProps) {
  const state = getContestState(contest);
  const startDate = new Date(contest.start_time);
  const endDate = new Date(startDate.getTime() + contest.duration_minutes * 60000);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="sticky top-0 bg-gradient-to-r from-gray-50 to-white border-b border-gray-200 p-6 flex items-start justify-between">
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{contest.name}</h2>
            <div className="mt-3">
              {state === 'active' && (
                <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                  LIVE NOW
                </span>
              )}
              {state === 'upcoming' && (
                <span className="bg-blue-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
                  UPCOMING
                </span>
              )}
              {state === 'past' && (
                <span className="bg-gray-500 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
                  COMPLETED
                </span>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <Calendar className="w-4 h-4" />
                Start Time
              </div>
              <div className="font-semibold text-gray-900">
                {startDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              <div className="text-sm text-gray-600 mt-0.5">
                {startDate.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mb-1">
                <Clock className="w-4 h-4" />
                Duration
              </div>
              <div className="font-semibold text-gray-900">{contest.duration_minutes} min</div>
              <div className="text-sm text-gray-600 mt-0.5">
                {Math.floor(contest.duration_minutes / 60)}h {contest.duration_minutes % 60}m
              </div>
            </div>
          </div>

          {contest.participants.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="font-bold text-gray-900">
                  Participants
                </h3>
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                  {contest.participants.length}
                </span>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <div className="flex flex-wrap gap-2">
                  {contest.participants.map((participant) => (
                    <div
                      key={participant.id}
                      className="bg-white px-4 py-2 rounded-full text-sm font-medium border border-gray-200 shadow-sm"
                    >
                      {participant.participant_name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <LinkIcon className="w-4 h-4 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900">
                Questions
              </h3>
              <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                {contest.questions.length}
              </span>
            </div>
            <div className="space-y-2">
              {contest.questions.map((question, idx) => (
                <a
                  key={question.id}
                  href={question.question_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 border border-gray-200 rounded-xl hover:bg-blue-50 hover:border-blue-300 transition-all duration-200 group shadow-sm hover:shadow"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-bold text-gray-400 group-hover:text-blue-600 min-w-[28px] transition-colors">
                      #{idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {question.question_title}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        {question.question_url}
                      </p>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
