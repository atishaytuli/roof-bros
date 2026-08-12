import { Outlet } from '@remix-run/react';
import { requireAdmin } from '~/utils/auth.server';
import type { LoaderFunctionArgs } from '@remix-run/node';
import { json } from '@remix-run/node';

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdmin(request);
  return json({});
}

export default function AdminQuotesLayout() {
  return <Outlet />;
}
