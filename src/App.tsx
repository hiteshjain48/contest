import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Contest, ContestWithDetails, ContestQuestion, ContestParticipant, getContestState } from './types/contest';
import ActiveContests from './components_bkp/ActiveContests';
import CreateContest from './components_bkp/CreateContest';
import PastContests from './components_bkp/PastContests';
import UpcomingContests from './components_bkp/UpcomingContests';
import ContestDetailModal from './components_bkp/ContestDetailModal';
import { Trophy } from 'lucide-react';

export default function App() {
  const [activeContests, setActiveContests] = useState<ContestWithDetails[]>([]);
  const [upcomingContests, setUpcomingContests] = useState<ContestWithDetails[]>([]);
  const [pastContests, setPastContests] = useState<ContestWithDetails[]>([]);
  const [selectedContest, setSelectedContest] = useState<ContestWithDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchContests = async () => {
    try {
      const { data: contests, error: contestsError } = await supabase
        .from('contests')
        .select('*')
        .order('start_time', { ascending: false });

      if (contestsError) throw contestsError;

      const { data: questions, error: questionsError } = await supabase
        .from('contest_questions')
        .select('*')
        .order('order_index');

      if (questionsError) throw questionsError;

      const { data: participants, error: participantsError } = await supabase
        .from('contest_participants')
        .select('*');

      if (participantsError) throw participantsError;

      const contestsWithDetails: ContestWithDetails[] = (contests || []).map((contest: Contest) => ({
        ...contest,
        questions: (questions || []).filter((q: ContestQuestion) => q.contest_id === contest.id),
        participants: (participants || []).filter((p: ContestParticipant) => p.contest_id === contest.id),
      }));

      const active: ContestWithDetails[] = [];
      const upcoming: ContestWithDetails[] = [];
      const past: ContestWithDetails[] = [];

      contestsWithDetails.forEach((contest) => {
        const state = getContestState(contest);
        if (state === 'active') active.push(contest);
        else if (state === 'upcoming') upcoming.push(contest);
        else past.push(contest);
      });

      setActiveContests(active);
      setUpcomingContests(upcoming.sort((a, b) =>
        new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
      ));
      setPastContests(past);
    } catch (error) {
      console.error('Error fetching contests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContests();

    const interval = setInterval(fetchContests, 30000);

    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 py-5 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
            <Trophy className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
            Contest Dashboard
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 h-[calc(100vh-100px)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 h-full">
          <div className="flex flex-col min-h-0">
            <ActiveContests contests={activeContests} />
          </div>

          <div className="flex flex-col min-h-0">
            <CreateContest onContestCreated={fetchContests} />
          </div>

          <div className="flex flex-col min-h-0">
            <PastContests
              contests={pastContests}
              onSelectContest={setSelectedContest}
            />
          </div>

          <div className="flex flex-col min-h-0">
            <UpcomingContests
              contests={upcomingContests}
              onSelectContest={setSelectedContest}
            />
          </div>
        </div>
      </main>

      {selectedContest && (
        <ContestDetailModal
          contest={selectedContest}
          onClose={() => setSelectedContest(null)}
        />
      )}
    </div>
  );
}
