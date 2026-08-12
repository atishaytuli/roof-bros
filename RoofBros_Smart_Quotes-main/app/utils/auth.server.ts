import { createCookieSessionStorage, redirect } from '@remix-run/node';

const sessionSecret = process.env.ADMIN_SESSION_SECRET || 'dev-secret-change-in-production';
const adminPassword = process.env.ADMIN_PASSWORD || 'admin';

const storage = createCookieSessionStorage({
  cookie: {
    name: 'admin_session',
    secure: process.env.NODE_ENV === 'production',
    secrets: [sessionSecret],
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
  },
});

export async function createAdminSession(redirectTo: string) {
  const session = await storage.getSession();
  session.set('isAdmin', true);
  return redirect(redirectTo, {
    headers: {
      'Set-Cookie': await storage.commitSession(session),
    },
  });
}

export async function getAdminSession(request: Request) {
  const session = await storage.getSession(request.headers.get('Cookie'));
  return session.get('isAdmin') === true;
}

export async function requireAdmin(request: Request) {
  const isAdmin = await getAdminSession(request);
  if (!isAdmin) {
    throw redirect('/admin/login');
  }
  return true;
}

export async function logout(request: Request) {
  const session = await storage.getSession(request.headers.get('Cookie'));
  return redirect('/admin/login', {
    headers: {
      'Set-Cookie': await storage.destroySession(session),
    },
  });
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  return password === adminPassword;
}
