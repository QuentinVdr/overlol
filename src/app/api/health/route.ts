import { OverlayService } from '@/lib/overlayService';
import { logger } from '@/utils/logger';

const NO_STORE = { 'Cache-Control': 'no-store, must-revalidate' };

export async function GET() {
  try {
    const { active } = OverlayService.getStats();
    return Response.json({ status: 'healthy', activeOverlays: active }, { headers: NO_STORE });
  } catch (error) {
    logger.child('api:health').error('Health check failed', error);
    return Response.json({ status: 'unhealthy' }, { status: 503, headers: NO_STORE });
  }
}
