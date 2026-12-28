import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { User } from '@supabase/supabase-js';

import { useProfile } from '@/shared/hooks/useProfile';
import { migrateGoogleAvatar } from '@/lib/client/migrateGoogleAvatar';

const MAX_RETRIES = 5;

export function useGoogleAvatarMigration(user: Pick<User, 'id'> | null) {
  const queryClient = useQueryClient();
  const lastAttemptedAvatarRef = useRef<string | null>(null);
  const retryStateRef = useRef({ key: '', attempts: 0 });
  const nicknameRef = useRef<string | undefined>(undefined);
  const [retrySequence, setRetrySequence] = useState(0);
  const { data: profile } = useProfile(user?.id);
  const userId = user?.id;
  const avatarUrl = profile?.avatar_url;
  nicknameRef.current = profile?.nickname;

  useEffect(() => {
    if (
      !userId ||
      !avatarUrl ||
      !/https:\/\/[^/]*googleusercontent\.com\//i.test(avatarUrl) ||
      lastAttemptedAvatarRef.current === `${userId}:${avatarUrl}`
    ) {
      return;
    }

    const key = `${userId}:${avatarUrl}`;
    if (retryStateRef.current.key !== key) {
      retryStateRef.current = { key, attempts: 0 };
    }
    lastAttemptedAvatarRef.current = key;
    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    void migrateGoogleAvatar().then(async (migrated) => {
      if (!active) return;

      if (migrated) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['profile', userId] }),
          queryClient.invalidateQueries({ queryKey: ['users'] }),
          queryClient.invalidateQueries({
            queryKey: ['profile-by-nickname', nicknameRef.current],
          }),
        ]);
        retryStateRef.current.attempts = 0;
        return;
      }

      if (lastAttemptedAvatarRef.current !== key) return;
      if (retryStateRef.current.attempts >= MAX_RETRIES) return;

      const delay = 1000 * 2 ** retryStateRef.current.attempts;
      retryStateRef.current.attempts += 1;
      retryTimer = setTimeout(() => {
        if (lastAttemptedAvatarRef.current === key) {
          lastAttemptedAvatarRef.current = null;
          setRetrySequence((sequence) => sequence + 1);
        }
      }, delay);
    });

    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [avatarUrl, queryClient, retrySequence, userId]);
}
