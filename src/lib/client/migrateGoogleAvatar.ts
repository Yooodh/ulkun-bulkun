import { supabase } from '@/lib/client/supabase';

export async function migrateGoogleAvatar(): Promise<boolean> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) return false;

  try {
    const response = await fetch('/api/avatar/google', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (!response.ok) return false;
    const result: { migrated?: boolean } = await response.json();
    return result.migrated === true;
  } catch (error) {
    console.error('Google avatar migration failed:', error);
    return false;
  }
}
