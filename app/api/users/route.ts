import { NextResponse } from 'next/server';
import { saveUser } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { username, apiKey } = await request.json();

    if (!username || !apiKey) {
      return NextResponse.json(
        { error: 'Username and API Key are required' },
        { status: 400 }
      );
    }

    await saveUser(username, apiKey);

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
