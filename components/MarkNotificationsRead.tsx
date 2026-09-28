'use client';

import { useEffect } from 'react';
import { markNotificationsRead } from '@/lib/actions';

/** 알림 페이지를 열면 읽음 처리한다. 렌더링 중에는 데이터를 바꿀 수 없어서 화면이 뜬 뒤에 호출한다. */
export function MarkNotificationsRead({ hasUnread }: { hasUnread: boolean }) {
  useEffect(() => {
    if (hasUnread) void markNotificationsRead();
  }, [hasUnread]);
  return null;
}
