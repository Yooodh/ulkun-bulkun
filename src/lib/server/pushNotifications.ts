import type { User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { PushSubscription } from 'web-push';
import webpush from 'web-push';

import { supabaseAdmin } from '@/lib/server/supabaseAdmin';

webpush.setVapidDetails(
  'mailto:eogus2604@gmail.com',
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type ApiResult<T> =
  | { ok: true; value: T }
  | { ok: false; response: NextResponse };

function errorResponse(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function authenticatePushRequest(
  request: NextRequest,
): Promise<ApiResult<User>> {
  const token = request.headers
    .get('Authorization')
    ?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return {
      ok: false,
      response: errorResponse('Unauthorized', 401),
    };
  }

  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);
  if (error || !user) {
    return {
      ok: false,
      response: errorResponse('Invalid token', 401),
    };
  }

  return { ok: true, value: user };
}

export async function readUuidField(
  request: NextRequest,
  field: 'record_id' | 'target_id',
): Promise<ApiResult<string>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: errorResponse('Invalid request body', 400),
    };
  }

  if (body === null || body === undefined) {
    return {
      ok: false,
      response: errorResponse('Invalid request body', 400),
    };
  }

  const value =
    typeof body === 'object'
      ? (body as Record<string, unknown>)[field]
      : undefined;
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    return {
      ok: false,
      response: errorResponse(`Invalid ${field}`, 400),
    };
  }

  return { ok: true, value };
}

export async function claimNotificationEvent(
  eventKey: string,
): Promise<boolean> {
  const { error } = await supabaseAdmin
    .from('notification_events')
    .insert({ event_key: eventKey });

  if (error?.code === '23505') return false;
  if (error) throw error;
  return true;
}

export type PushNotificationPayload = {
  title: string;
  body: string;
  url: string;
};

export function sendPushNotification(
  subscription: PushSubscription,
  payload: PushNotificationPayload,
) {
  return webpush.sendNotification(subscription, JSON.stringify(payload));
}
