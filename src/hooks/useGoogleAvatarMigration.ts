import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';

import { useProfile } from '@/hooks/useProfile';
import { migrateGoogleAvatar } from '@/lib/migrateGoogleAvatar';

export function useGoogleAvatarMigration(user: Pick<User, 'id'> | null) {
  const queryClient = useQueryClient();
  const migratedAvatarRef = useRef<string | null>(null);
  const { data: profile } = useProfile(user?.id);

  useEffect(() => {
    const avatarUrl = profile?.avatar_url;
    const nickname = profile?.nickname;
    if (
      !user ||
      !avatarUrl ||
      !/https:\/\/[^/]*googleusercontent\.com\//i.test(avatarUrl) ||
      migratedAvatarRef.current === `${user.id}:${avatarUrl}`
    ) {
      return;
    }

    migratedAvatarRef.current = `${user.id}:${avatarUrl}`;
    void migrateGoogleAvatar().then(async (migrated) => {
      if (!migrated) return;

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['profile', user.id] }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
        queryClient.invalidateQueries({
          queryKey: ['profile-by-nickname', nickname],
        }),
      ]);
    });
  }, [profile, queryClient, user]);
}
