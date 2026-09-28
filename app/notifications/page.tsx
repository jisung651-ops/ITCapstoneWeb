import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getNotifications, getViewer } from '@/lib/data';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { timeAgo } from '@/lib/week';
import type { Notification } from '@/lib/types';
import { MarkNotificationsRead } from '@/components/MarkNotificationsRead';
import { SetupNotice } from '@/components/SetupNotice';

export const metadata: Metadata = { title: '알림', robots: { index: false } };

function describe(n: Notification) {
  const petName = n.pet?.name ?? '우리 아이';
  if (n.type === 'treat') {
    return { emoji: '🍖', text: `랜선 집사들이 ${petName}에게 간식 ${n.count.toLocaleString()}개를 줬어요!` };
  }
  return { emoji: '💌', text: `${n.actor_name ?? '누군가'}님이 ${petName}에게 응원을 남겼어요: “${n.message ?? ''}”` };
}

export default async function NotificationsPage() {
  if (!isSupabaseConfigured) return <SetupNotice />;
  const viewer = await getViewer();
  if (!viewer) redirect('/login?next=/notifications');

  const notifications = await getNotifications(viewer.id);
  const hasUnread = notifications.some((n) => !n.read_at);

  return (
    <div className="max-w-2xl mx-auto">
      <MarkNotificationsRead hasUnread={hasUnread} />
      <h1 className="text-2xl font-extrabold text-[#38281F] mb-5">🔔 알림</h1>
      {notifications.length === 0 ? (
        <p className="text-sm text-[#A69385] py-10 text-center bg-white rounded-3xl border border-[#EBDCCF]">
          아직 알림이 없어요. 자랑 페이지를 공유하면 간식과 응원 소식이 여기에 쌓여요!
        </p>
      ) : (
        <ul className="space-y-2">
          {notifications.map((n) => {
            const { emoji, text } = describe(n);
            return (
              <li key={n.id}>
                <Link
                  href={n.pet ? `/pet/${n.pet.slug}` : '/my'}
                  className={`flex items-start gap-3 p-4 rounded-2xl border ${
                    n.read_at ? 'bg-white border-[#EBDCCF]' : 'bg-[#FFF5EC] border-[#FADCC7]'
                  }`}
                >
                  <span className="text-xl">{emoji}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm text-[#38281F] break-words">{text}</span>
                    <span className="block text-[11px] text-[#A69385] mt-0.5">{timeAgo(n.updated_at)}</span>
                  </span>
                  {!n.read_at && <span className="w-2 h-2 mt-1.5 rounded-full bg-[#E55934]" aria-label="새 알림" />}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
