import { NextResponse } from 'next/server';
import { getUser } from '@/lib/db';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const resolvedParams = await params;
    const { username } = resolvedParams;

    // The user will send the prompt as the raw body of the request
    // e.g. curl -d "write bubble sort code for python" https://...
    const prompt = await request.text();

    if (!prompt) {
      return new NextResponse('Please provide a prompt in the request body.', { status: 400 });
    }

    const user = await getUser(username);

    if (!user || !user.apiKey) {
      return new NextResponse(`No API key found for username: ${username}. Please register first.`, { status: 404 });
    }

    // Call OpenRouter API
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${user.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ai-curl-fetcher.vercel.app", // Optional but recommended by OpenRouter
        "X-Title": "Terminal AI Buddy" // Optional
      },
      body: JSON.stringify({
        model: "openai/gpt-5-mini", // Model specified by user
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1999
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenRouter Error:', errorText);
      return new NextResponse('Error communicating with AI service.', { status: 502 });
    }

    const data = await response.json();
    
    if (data.choices && data.choices.length > 0) {
      const content = data.choices[0].message.content;
      // Return plain text so it prints nicely in the terminal
      return new NextResponse(content + '\n', {
        headers: { 'Content-Type': 'text/plain' }
      });
    } else {
      return new NextResponse('No response from AI model.', { status: 500 });
    }

  } catch (error) {
    console.error('API Error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
