import { json, type ActionFunctionArgs, type LoaderFunctionArgs } from '@remix-run/node';
import { Form, useActionData, useNavigation } from '@remix-run/react';
import { createAdminSession, getAdminSession, verifyAdminPassword } from '~/utils/auth.server';
import { Button } from '~/components/Button';
import Input from '~/components/Input';

export async function loader({ request }: LoaderFunctionArgs) {
  const isAdmin = await getAdminSession(request);
  if (isAdmin) {
    return json({}, { status: 302, headers: { Location: '/admin/quotes' } });
  }
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const password = formData.get('password') as string;

  if (!password) {
    return json({ error: 'Password is required' }, { status: 400 });
  }

  const isValid = await verifyAdminPassword(password);
  if (!isValid) {
    return json({ error: 'Invalid password' }, { status: 401 });
  }

  return createAdminSession('/admin/quotes');
}

export default function AdminLogin() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Login</h1>
        <Form method="post" className="space-y-4">
          <Input
            type="password"
            name="password"
            label="Password"
            placeholder="Enter admin password"
            required
            autoFocus
          />
          {actionData?.error && (
            <div className="text-red-600 text-sm">{actionData.error}</div>
          )}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Logging in...' : 'Login'}
          </Button>
        </Form>
      </div>
    </div>
  );
}
