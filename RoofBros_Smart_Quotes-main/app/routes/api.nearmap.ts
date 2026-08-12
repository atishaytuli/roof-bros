import { json, type ActionFunctionArgs } from '@remix-run/node';
import { nearmapSDK } from '../../nearmap-sdk';

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const formData = await request.formData();
    const intent = formData.get('intent') as string;
    const address = formData.get('address') as string;

    if (!address) {
      return json({ error: 'Address is required' }, { status: 400 });
    }

    switch (intent) {
      case 'getRoofData':
        const roofData = await nearmapSDK.getRoofData(address);
        return json(roofData);

      default:
        return json({ error: 'Invalid intent' }, { status: 400 });
    }
  } catch (error) {
    console.error('Nearmap API error:', error);
    return json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}
