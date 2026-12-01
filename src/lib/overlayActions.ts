'use server';

import { OverlayService } from '@/lib/overlayService';
import { TOverlay } from '@/types/OverlayType';
import { logger } from '@/utils/logger';
import { revalidatePath } from 'next/cache';

const log = logger.child('server-actions:overlay');

/**
 * Server action to create a new overlay
 * @returns the new overlay id; throws if the insert fails
 */
export async function createOverlay(overlayData: TOverlay): Promise<string> {
  const id = OverlayService.createOverlay(overlayData);
  log.info(`Created overlay ${id}`);

  // Revalidate the home page to update any overlay lists
  revalidatePath('/');

  return id;
}

/**
 * Server action to update an overlay
 * @returns false when the overlay does not exist or has expired
 */
export async function updateOverlay(id: string, overlayData: TOverlay): Promise<boolean> {
  if (!OverlayService.updateOverlay(id, overlayData)) {
    return false;
  }

  // Revalidate the overlay page and the update page
  revalidatePath(`/overlay/${id}`);
  revalidatePath(`/${id}`);

  return true;
}
