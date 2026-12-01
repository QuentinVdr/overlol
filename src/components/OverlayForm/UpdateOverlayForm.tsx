'use client';

import { updateOverlay } from '@/lib/overlayActions';
import type { TOverlay } from '@/types/OverlayType';
import { useState } from 'react';
import type { SubmitHandler } from 'react-hook-form';
import { OverlayForm } from './OverlayForm';

type UpdateStatus = { success: boolean; error?: string } | 'loading';

export function UpdateOverlayForm({ id, overlay }: Readonly<{ id: string; overlay: TOverlay }>) {
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus | null>(null);

  const onSubmit: SubmitHandler<TOverlay> = async (data) => {
    try {
      setUpdateStatus('loading');
      const updated = await updateOverlay(id, data);
      setUpdateStatus(
        updated ? { success: true } : { success: false, error: 'Overlay not found or expired' },
      );
    } catch (error) {
      console.error('Error updating overlay:', error);
      setUpdateStatus({ success: false, error: 'Failed to update overlay' });
    }
  };

  const isUpdating = updateStatus === 'loading';

  return (
    <div>
      <OverlayForm
        onSubmit={onSubmit}
        submitLabel={isUpdating ? 'Updating...' : 'Update Overlay'}
        defaultValues={overlay}
      />
      {updateStatus && !isUpdating && (
        <div
          className={`mt-4 rounded-md p-3 ${updateStatus.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}
        >
          {updateStatus.success ? 'Overlay updated successfully!' : updateStatus.error}
        </div>
      )}
    </div>
  );
}
