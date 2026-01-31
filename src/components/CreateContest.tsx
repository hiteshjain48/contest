import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Question {
  title: string;
  url: string;
}

interface Participant {
  name: string;
  email: string;
}

interface CreateContestProps {
  onContestCreated: () => void;
}

export default function CreateContest({ onContestCreated }: CreateContestProps) {
  const [name, setName] = useState('');
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState('120');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showParticipantModal, setShowParticipantModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const canCreate = name && startTime && questions.length > 0;

  const handleCreateContest = async () => {
    if (!canCreate) return;

    setIsCreating(true);
    try {
      const { data: contest, error: contestError } = await supabase
        .from('contests')
        .insert({
          name,
          start_time: startTime,
          duration_minutes: parseInt(duration),
        })
        .select()
        .single();

      if (contestError) throw contestError;

      if (questions.length > 0) {
        const { error: questionsError } = await supabase
          .from('contest_questions')
          .insert(
            questions.map((q, idx) => ({
              contest_id: contest.id,
              question_title: q.title,
              question_url: q.url,
              order_index: idx,
            }))
          );

        if (questionsError) throw questionsError;
      }

      if (participants.length > 0) {
        const { error: participantsError } = await supabase
          .from('contest_participants')
          .insert(
            participants.map((p) => ({
              contest_id: contest.id,
              participant_name: p.name,
              participant_email: p.email,
            }))
          );

        if (participantsError) throw participantsError;
      }

      setName('');
      setStartTime('');
      setDuration('120');
      setQuestions([]);
      setParticipants([]);
      onContestCreated();
    } catch (error) {
      console.error('Error creating contest:', error);
      alert('Failed to create contest');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 h-full flex flex-col">
        <h2 className="text-lg font-bold mb-3 text-gray-900">Create Contest</h2>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <input
            type="text"
            placeholder="Contest Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
          />

          <div className="flex gap-2">
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="flex-1 px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
            />
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="px-3.5 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all font-medium text-sm"
            >
              <option value="60">1h</option>
              <option value="90">1.5h</option>
              <option value="120">2h</option>
              <option value="180">3h</option>
            </select>
          </div>

          <button
            onClick={() => setShowParticipantModal(true)}
            className="w-full px-3.5 py-2 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 flex items-center justify-center gap-2 transition-all text-gray-700 hover:text-blue-600 font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Participant
          </button>

          {participants.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {participants.map((p, idx) => (
                <span key={idx} className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full border border-blue-200">
                  {p.name}
                </span>
              ))}
            </div>
          )}

          <div className="border-2 border-gray-200 rounded-xl p-3 bg-gray-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-gray-900">Questions</span>
              <button
                onClick={() => setShowQuestionModal(true)}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 p-1 rounded-lg transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {questions.length === 0 ? (
              <p className="text-gray-400 text-xs text-center py-3">No questions added yet</p>
            ) : (
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {questions.map((q, idx) => (
                  <div key={idx} className="flex items-start gap-2 bg-white p-2.5 rounded-lg border border-gray-200 group hover:border-gray-300 transition-all">
                    <span className="text-xs font-bold text-gray-400 min-w-[18px]">{idx + 1}</span>
                    <span className="flex-1 text-xs text-gray-700">{q.title}</span>
                    <button
                      onClick={() => setQuestions(questions.filter((_, i) => i !== idx))}
                      className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleCreateContest}
          disabled={!canCreate || isCreating}
          className="w-full mt-3 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed font-semibold shadow-sm hover:shadow-md transition-all duration-200 text-sm"
        >
          {isCreating ? 'Creating...' : 'Create Contest'}
        </button>
      </div>

      {showQuestionModal && (
        <QuestionModal
          onClose={() => setShowQuestionModal(false)}
          onAdd={(q) => {
            setQuestions([...questions, q]);
            setShowQuestionModal(false);
          }}
        />
      )}

      {showParticipantModal && (
        <ParticipantModal
          onClose={() => setShowParticipantModal(false)}
          onAdd={(p) => {
            setParticipants([...participants, p]);
            setShowParticipantModal(false);
          }}
        />
      )}
    </>
  );
}

function QuestionModal({ onClose, onAdd }: { onClose: () => void; onAdd: (q: Question) => void }) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && url) {
      onAdd({ title, url });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold mb-5 text-gray-900">Add Question</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Question Title</label>
            <input
              type="text"
              placeholder="Two Sum"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">LeetCode URL</label>
            <input
              type="url"
              placeholder="https://leetcode.com/problems/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title || !url}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 transition-all font-semibold shadow-sm"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ParticipantModal({ onClose, onAdd }: { onClose: () => void; onAdd: (p: Participant) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name) {
      onAdd({ name, email });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
        <h3 className="text-xl font-bold mb-5 text-gray-900">Add Participant</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Name</label>
            <input
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email (optional)</label>
            <input
              type="email"
              placeholder="john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl hover:bg-gray-50 transition-all font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-300 transition-all font-semibold shadow-sm"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
