import { NextRequest, NextResponse } from 'next/server';
import type { PushSubscription } from 'web-push';

import { supabaseAdmin } from '@/lib/server/supabaseAdmin';
import {
  authenticatePushRequest,
  claimNotificationEvent,
  readUuidField,
  sendPushNotification,
} from '@/lib/server/pushNotifications';

export async function POST(req: NextRequest) {
  const authResult = await authenticatePushRequest(req);
  if (!authResult.ok) return authResult.response;
  const user = authResult.value;

  const recordIdResult = await readUuidField(req, 'record_id');
  if (!recordIdResult.ok) return recordIdResult.response;
  const recordId = recordIdResult.value;

  try {
    const { data: record, error: recordError } = await supabaseAdmin
      .from('records')
      .select('id')
      .eq('id', recordId)
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .maybeSingle();

    if (recordError) throw recordError;
    if (!record) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    const claimed = await claimNotificationEvent(
      `record-completed:${record.id}`,
    );
    if (!claimed) {
      return NextResponse.json({ ok: true, notified: 0, duplicate: true });
    }

    const { data: authorProfile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('nickname, is_public')
      .eq('id', user.id)
      .maybeSingle();

    if (profileError) throw profileError;
    if (!authorProfile?.is_public) {
      return NextResponse.json({ ok: true, notified: 0 });
    }

    const { data: subs, error: subsError } = await supabaseAdmin
      .from('subscriptions')
      .select('subscriber_id')
      .eq('target_id', user.id);

    if (subsError) throw subsError;
    const subscriberIds = [
      ...new Set((subs ?? []).map((s) => s.subscriber_id)),
    ];
    if (subscriberIds.length === 0) {
      return NextResponse.json({ ok: true, notified: 0 });
    }

    const { data: pushSubs, error: pushError } = await supabaseAdmin
      .from('push_subscriptions')
      .select('subscription')
      .in('user_id', subscriberIds)
      .eq('is_active', true);

    if (pushError) throw pushError;

    const results = await Promise.allSettled(
      (pushSubs ?? []).map((row) =>
        sendPushNotification(row.subscription as PushSubscription, {
          title: '새로운 운동 기록!',
          body: `${authorProfile.nickname ?? '울끈불끈이'}님이 새 기록을 올렸어요 💪`,
          url: `/members/${encodeURIComponent(authorProfile.nickname ?? user.id)}`,
        }),
      ),
    );
    return NextResponse.json({
      ok: true,
      notified: results.filter((result) => result.status === 'fulfilled')
        .length,
    });
  } catch (error) {
    console.error('Notify followers error:', error);
    return NextResponse.json(
      { error: 'Failed to notify followers' },
      { status: 500 },
    );
  }
}
