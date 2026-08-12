import { json, type ActionFunction } from '@remix-run/node';
import { initializeDatabase } from '~/utils/db.server';

/**
 * One-time route to initialize the database schema
 * Call this once after setting up your Neon database
 * 
 * Usage: POST /api/init-db
 * Headers: Authorization: Bearer <DB_INIT_SECRET>
 */
export const action: ActionFunction = async ({ request }) => {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  // Basic security: require a secret key in production
  const authHeader = request.headers.get('authorization');
  const expectedAuth = process.env.DB_INIT_SECRET || 'dev-secret-key';
  
  if (authHeader !== `Bearer ${expectedAuth}`) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await initializeDatabase();
    return json({ success: true, message: 'Database initialized successfully' });
  } catch (error) {
    console.error('Database initialization error:', error);
    return json(
      {
        error: 'Failed to initialize database',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
};
