import Ably from 'ably';

export async function GET(request) {
  try {
    const apiKey = process.env.ABLY_API_KEY || process.env.NEXT_PUBLIC_ABLY_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'Missing ABLY_API_KEY. Add ABLY_API_KEY to .env.local.' }),
        { status: 500 }
      );
    }

    const client = new Ably.Rest(apiKey);

    // Optionally pass a clientId from the caller via ?clientId=
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId') || undefined;

    const tokenParams = clientId ? { clientId } : undefined;
    const tokenRequest = await client.auth.createTokenRequest(tokenParams);

    return new Response(JSON.stringify(tokenRequest), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Ably token error', err);
    return new Response(
      JSON.stringify({ error: 'Failed to create token. Check ABLY_API_KEY in .env.local.' }),
      { status: 500 }
    );
  }
}
