'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteMemorial } from '@/lib/actions';

export function MemorialDeleteButton({ id, name }: { id: string; name: string }) {
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`${name}의 추모 스토리 등록을 삭제할까요? 더 이상 이메일이 발송되지 않아요.`)) return;
    setBusy(true);
    await deleteMemorial(id);
    setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={busy}
      aria-label={`${name} 추모 스토리 삭제`}
      className="p-2 rounded-lg text-[#A69385] hover:text-rose-600 hover:bg-rose-50 disabled:opacity-60"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}