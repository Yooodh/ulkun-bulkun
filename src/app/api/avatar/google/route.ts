import { NextRequest, NextResponse } from 'next/server';

import { supabaseAdmin } from '@/lib/server/supabaseAdmin';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export async function POST(req: NextRequest) {
  const token = req.headers
    .get('Authorization')
    ?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const {
      data: { user },
      error: authError,
    } = await supabaseAdmin.auth.getUser(token);
    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const googleAvatar =
      user.user_metadata?.avatar_url || user.user_metadata?.picture;
    if (typeof googleAvatar !== 'string') {
      return NextResponse.json({ migrated: false });
    }

    const source = new URL(googleAvatar);
    if (
      source.protocol !== 'https:' ||
      !(
        source.hostname === 'googleusercontent.com' ||
        source.hostname.endsWith('.googleusercontent.com')
      )
    ) {
      return NextResponse.json({ migrated: false });
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from('profiles')
      .select('avatar_url')
      .eq('id', user.id)
      .maybeSingle();
    if (profileError) throw profileError;

    if (profile?.avatar_url !== googleAvatar) {
      return NextResponse.json({ migrated: false });
    }

    const imageResponse = await fetch(source, {
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      headers: { Accept: 'image/*' },
    });
    if (!imageResponse.ok) {
      return NextResponse.json(
        { error: 'Google avatar could not be fetched' },
        { status: 502 },
      );
    }

    const contentType = imageResponse.headers
      .get('content-type')
      ?.split(';')[0]
      .trim()
      .toLowerCase();
    const contentLength = Number(imageResponse.headers.get('content-length'));
    if (
      !contentType ||
      !ALLOWED_IMAGE_TYPES.has(contentType) ||
      (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_SIZE)
    ) {
      return NextResponse.json({ error: 'Unsupported image' }, { status: 415 });
    }

    if (!imageResponse.body) {
      return NextResponse.json(
        { error: 'Image has no content' },
        { status: 415 },
      );
    }

    const reader = imageResponse.body.getReader();
    const chunks: Uint8Array[] = [];
    let imageSize = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      imageSize += value.byteLength;
      if (imageSize > MAX_IMAGE_SIZE) {
        await reader.cancel();
        return NextResponse.json(
          { error: 'Image is too large' },
          { status: 413 },
        );
      }
      chunks.push(value);
    }
    if (!imageSize) {
      return NextResponse.json(
        { error: 'Image is too large' },
        { status: 413 },
      );
    }
    const image = new Blob(
      chunks.map((chunk) => new Uint8Array(chunk).buffer),
      { type: contentType },
    );

    const extension = contentType.split('/')[1].replace('jpeg', 'jpg');
    const filePath = `${user.id}/google-${Date.now()}.${extension}`;
    const { error: uploadError } = await supabaseAdmin.storage
      .from('avatar')
      .upload(filePath, image, {
        contentType,
        cacheControl: '31536000',
        upsert: false,
      });
    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabaseAdmin.storage
      .from('avatar')
      .getPublicUrl(filePath);
    const { error: updateError } = await supabaseAdmin
      .from('profiles')
      .update({ avatar_url: publicUrlData.publicUrl })
      .eq('id', user.id)
      .eq('avatar_url', googleAvatar);
    if (updateError) throw updateError;

    return NextResponse.json({ migrated: true });
  } catch (error) {
    console.error('Google avatar migration error:', error);
    return NextResponse.json(
      { error: 'Google avatar migration failed' },
      { status: 500 },
    );
  }
}
