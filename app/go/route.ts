import { NextResponse, type NextRequest } from 'next/server';
import { after } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { resolveShopUrl } from '@/lib/affiliate';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 쇼핑(제휴) 링크 리다이렉트. 클릭을 기록한 뒤 쇼핑몰로 보낸다.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = (params.get('q') ?? '').trim().slice(0, 60);
  if (!query) return NextResponse.redirect(new URL('/', request.url));

  const petId = params.get('pet');
  const source = (params.get('src') ?? '').slice(0, 20);

  if (isSupabaseConfigured) {
    const supabase = await createClient();
    // 기록은 응답을 보낸 뒤에 해서 이동을 늦추지 않는다
    after(async () => {
      await supabase
        .from('affiliate_clicks')
        .insert({ query, source, pet_id: petId && UUID.test(petId) ? petId : null });
    });
  }

  const response = NextResponse.redirect(resolveShopUrl(query), 302);
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}
