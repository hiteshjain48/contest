export interface Contest {
  id: string;
  name: string;
  start_time: string;
  duration_minutes: number;
  created_at: string;
}

export interface ContestQuestion {
  id: string;
  contest_id: string;
  question_url: string;
  question_title: string;
  order_index: number;
  created_at: string;
}

export interface ContestParticipant {
  id: string;
  contest_id: string;
  participant_name: string;
  participant_email: string;
  created_at: string;
}

export interface ContestWithDetails extends Contest {
  questions: ContestQuestion[];
  participants: ContestParticipant[];
}

export type ContestState = 'active' | 'upcoming' | 'past';

export function getContestState(contest: Contest): ContestState {
  const now = new Date();
  const startTime = new Date(contest.start_time);
  const endTime = new Date(startTime.getTime() + contest.duration_minutes * 60000);

  if (now >= startTime && now <= endTime) {
    return 'active';
  } else if (now < startTime) {
    return 'upcoming';
  } else {
    return 'past';
  }
}
