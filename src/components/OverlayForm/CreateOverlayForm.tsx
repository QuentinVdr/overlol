'use client';

import { createOverlay } from '@/lib/overlayActions';
import type { TOverlay } from '@/types/OverlayType';
import { useRouter } from 'next/navigation';
import type { SubmitHandler } from 'react-hook-form';
import { OverlayForm } from './OverlayForm';

export function CreateOverlayForm() {
  const router = useRouter();

  const handleSubmit: SubmitHandler<TOverlay> = async (data) => {
    try {
      router.push(`/${await createOverlay(data)}`);
    } catch (error) {
      console.error('Error creating overlay:', error);
    }
  };

  return <OverlayForm onSubmit={handleSubmit} />;
}
