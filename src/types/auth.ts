export interface User {
  id: string;
  email: string;
  username: string;
}

export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  full_name: string;
  cpf: string | null;
  phone: string | null;
  avatar_url: string | null;
  birth_date: string | null;
  city: string | null;
  state: string | null;
  is_mesario: boolean;
  is_jurado: boolean;
  is_military: boolean;
  pcd: boolean;
  raca_cor: string | null;
  raca_cor_display?: string | null;
  education_level: string | null;
  education_level_display?: string | null;
}

export type UserRole = 'admin' | 'creator' | 'participant';

export interface AuthState {
  user: User | null;
  profile: Profile | null;
  roles: UserRole[];
  isLoading: boolean;
}

export interface MeResponse {
  id: string;
  email: string;
  profile: Profile;
  roles: UserRole[];
  signup_plan?: string;
  can_access_simulados?: boolean;
  has_platform_access?: boolean;
  has_active_subscription?: boolean;
  trial_is_active?: boolean;
  trial_days_remaining?: number;
}
