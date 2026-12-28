export type ProfileData = {
  id: string;
  nickname: string;
  avatar_url: string;
  status_message: string;
  is_public: boolean;
  weight: number | null;
  gender: 'male' | 'female' | null;
  birth_date: string | null;
  background_color: string;
};
