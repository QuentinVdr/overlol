import { type NewOverlayEntity, type OverlayEntity, overlays } from '@/db/schema';
import { db } from '@/lib/db';
import { TOverlay } from '@/types/OverlayType';
import { logger } from '@/utils/logger';
import { and, count, eq, gt, lt } from 'drizzle-orm';

const log = logger.child('db:overlay');

const EXPIRY_MS = 2 * 60 * 60 * 1000;

export const OverlayService = {
  // Get overlay by ID (only if not expired)
  getOverlay(id: string): OverlayEntity | null {
    try {
      const now = new Date();
      return (
        db
          .select()
          .from(overlays)
          .where(and(eq(overlays.id, id), gt(overlays.expiresAt, now)))
          .limit(1)
          .get() ?? null
      );
    } catch (error) {
      log.error('Error getting overlay:', error);
      return null;
    }
  },

  // Create a new overlay
  createOverlay(data: TOverlay): string {
    try {
      // ponytail: expired rows are swept on create instead of on a cron; reads already filter them.
      this.cleanupExpired();

      const id = crypto.randomUUID();
      const now = new Date();

      const newOverlay: NewOverlayEntity = {
        id,
        data,
        createdAt: now,
        expiresAt: new Date(now.getTime() + EXPIRY_MS),
        updatedAt: now,
      };

      db.insert(overlays).values(newOverlay).run();
      log.debug(`Created overlay with ID: ${id}`);
      return id;
    } catch (error) {
      log.error('Error creating overlay:', error);
      throw error;
    }
  },

  // Update existing overlay
  updateOverlay(id: string, data: TOverlay): boolean {
    try {
      const now = new Date();

      const res = db
        .update(overlays)
        .set({ data, updatedAt: now, expiresAt: new Date(now.getTime() + EXPIRY_MS) })
        .where(and(eq(overlays.id, id), gt(overlays.expiresAt, now)))
        .run();

      if (res.changes > 0) {
        log.debug(`Updated overlay with ID: ${id}`);
      }
      return res.changes > 0;
    } catch (error) {
      log.error('Error updating overlay:', error);
      return false;
    }
  },

  // Clean up expired overlays
  cleanupExpired(): number {
    try {
      const res = db.delete(overlays).where(lt(overlays.expiresAt, new Date())).run();
      if (res.changes > 0) {
        log.info(`Cleaned up ${res.changes} expired overlays`);
      }
      return res.changes;
    } catch (error) {
      log.error('Error during cleanup:', error);
      return 0;
    }
  },

  // Active overlay count — throws so /api/health can actually report unhealthy
  getStats(): { active: number } {
    const row = db
      .select({ active: count() })
      .from(overlays)
      .where(gt(overlays.expiresAt, new Date()))
      .get();
    return { active: row?.active ?? 0 };
  },
};
