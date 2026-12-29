import { Router } from 'express';
import { isSupabaseAdminConfigured, isSupabasePublicConfigured } from '../config/env.js';
import { supabaseAdmin, supabaseAuth } from '../config/supabase.js';
import {
  checkNotificationsTableReady,
  recordServiceHealthAlerts,
} from '../services/notificationService.js';

const router = Router();

router.get('/', async (_req, res) => {
  let supabaseAuthReachable = false;
  let usersTableReady = false;
  let notificationsTableReady = false;
  let usersStatusMessage = 'Supabase client not configured';

  const client = supabaseAdmin || supabaseAuth;
  if (client) {
    try {
      const [sessionRes, usersRes, notifReady] = await Promise.all([
        supabaseAuth ? supabaseAuth.auth.getSession() : Promise.resolve({ error: null }),
        client.from('users').select('id').limit(1),
        checkNotificationsTableReady(),
      ]);

      supabaseAuthReachable = !sessionRes.error;
      notificationsTableReady = notifReady;
      if (!usersRes.error) {
        usersTableReady = true;
        usersStatusMessage = 'Connected';
      } else if (usersRes.error.code === 'PGRST205') {
        usersStatusMessage = 'users table missing (run supabase/schema.sql)';
      } else if (
        usersRes.error.code === '42501' ||
        String(usersRes.error.message || '').toLowerCase().includes('permission denied')
      ) {
        usersTableReady = true;
        usersStatusMessage = 'Connected (RLS active)';
      } else {
        usersStatusMessage = usersRes.error.message;
      }
    } catch (err) {
      usersStatusMessage = err?.message || 'Unable to reach Supabase';
    }
  }

  await recordServiceHealthAlerts({
    supabaseAuthReachable,
    usersTableReady,
    statusMessage: usersStatusMessage,
  });

  res.status(200).json({
    status: 'ok',
    service: 'forenix-backend',
    timestamp: new Date().toISOString(),
    supabase: {
      publicConfigured: isSupabasePublicConfigured,
      adminConfigured: isSupabaseAdminConfigured,
      authReachable: supabaseAuthReachable,
      usersTableReady,
      notificationsTableReady,
      message: usersStatusMessage,
    },
  });
});

export default router;
