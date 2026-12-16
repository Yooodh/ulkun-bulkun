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

  const targetIdResult = await readUuidField(req, 'target_id');
  if (!targetIdResult.ok) return targetIdResult.response;
  const targetId = targetIdResult.value;
  if (targetId === user.id) {
    return NextResponse.json(
      { error: 'Cannot follow yourself' },
      { status: 400 },
    );
  }

  try {
    const { data: subscription, error: subscriptionError } = await supabaseAdmin
      .from('subscriptions')
      .select('id')
      .eq('subscriber_id', user.id)
      .eq('target_id', targetId)
      .maybeSingle();

    if (subscriptionError) throw subscriptionError;
    if (!subscription) {
      return NextResponse.json(
        { error: 'Follow relationship not found' },
        { status: 404 },
      );
    }

    const claimed = await claimNotificationEvent(
      `new-follower:${subscription.id}`,
    );
    if (!claimed) {
      return NextResponse.json({ ok: true, notified: 0, duplicate: true });
    }

    const [
      { data: subscriberProfile, error: profileError },
      { data: pushSub, error: pushError },
    ] = await Promise.all([
      supabaseAdmin
        .from('profiles')
        .select('nickname')
        .eq('id', user.id)
        .maybeSingle(),
      supabaseAdmin
        .from('push_subscriptions')
        .select('subscription')
        .eq('user_id', targetId)
        .eq('is_active', true)
        .maybeSingle(),
    ]);

    if (profileError) throw profileError;
    if (pushError) throw pushError;
    if (!pushSub) return NextResponse.json({ ok: true, notified: 0 });

    await sendPushNotification(pushSub.subscription as PushSubscription, {
      title: '새로운 팔로워!',
      body: `${subscriberProfile?.nickname ?? '울끈불끈이'}님이 나를 팔로우했어요 🔔`,
      url: `/members/${encodeURIComponent(subscriberProfile?.nickname ?? user.id)}`,
    });

    return NextResponse.json({ ok: true, notified: 1 });
  } catch (error) {
    console.error('Notify new subscriber error:', error);
    return NextResponse.json({ error: 'Failed to notify' }, { status: 500 });
  }
}
