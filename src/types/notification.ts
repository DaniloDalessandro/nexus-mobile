export type NotificationType =
  | 'quiz_invite'
  | 'invite_accepted'
  | 'invite_declined'
  | 'quiz_finished'
  | 'quiz_status'
  | 'quiz_ending_72h'
  | 'quiz_ending_24h'
  | 'ranking_drop'
  | 'performance_agent';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  link: string | null;
  invite_id: string | null;
  invite_quiz_id: string | null;
  created_at: string;
}

export interface NotificationsResponse {
  unread_count: number;
  notifications: AppNotification[];
}
