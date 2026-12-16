import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/client/supabase';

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

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: async (): Promise<ProfileData | null> => {
      if (!userId) return null;

      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, nickname, avatar_url, status_message, is_public, weight, gender, birth_date, background_color',
        )
        .eq('id', userId)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      return {
        id: data.id,
        nickname: data.nickname ?? '',
        avatar_url:
          data.avatar_url && data.avatar_url.trim() !== ''
            ? data.avatar_url
            : undefined,
        status_message: data.status_message || '울끈불끈!',
        is_public: data.is_public ?? true,
        weight: data.weight ?? null,
        gender: data.gender ?? null,
        birth_date: data.birth_date ?? null,
        background_color: data.background_color || '#e3f2fd',
      };
    },
    enabled: !!userId,
  });
}

export function useProfileByNickname(nickname: string | undefined) {
  return useQuery({
    queryKey: ['profile-by-nickname', nickname],
    queryFn: async (): Promise<ProfileData | null> => {
      if (!nickname) return null;

      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, nickname, avatar_url, status_message, is_public, weight, gender, birth_date, background_color',
        )
        .eq('nickname', nickname)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;

      return {
        id: data.id,
        nickname: data.nickname || '울끈불끈이',
        avatar_url:
          data.avatar_url && data.avatar_url.trim() !== ''
            ? data.avatar_url
            : undefined,
        status_message: data.status_message || '울끈불끈!',
        is_public: data.is_public ?? true,
        weight: data.weight ?? null,
        gender: data.gender ?? null,
        birth_date: data.birth_date ?? null,
        background_color: data.background_color || '#e3f2fd',
      };
    },
    enabled: !!nickname,
  });
}
