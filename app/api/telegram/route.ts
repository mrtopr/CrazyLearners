import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const channel = searchParams.get('channel') || 'xCrazyLearners';

  try {
    // We scrape the public preview page of the Telegram channel
    const response = await fetch(`https://t.me/s/${channel}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      },
      next: { revalidate: 3600 } // Cache for 1 hour to prevent rate limits
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Telegram page');
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Telegram usually stores the sub count in a div with class 'tgme_page_extra'
    // Example format: "123,456 subscribers"
    let subscribers = '0';
    const extraInfo = $('.tgme_page_extra').text();
    
    if (extraInfo && extraInfo.includes('subscribers')) {
       // Extract the number part
       const match = extraInfo.match(/([0-9.,KkMm]+)\s+subscribers/);
       if (match && match[1]) {
           subscribers = match[1];
       } else {
           subscribers = extraInfo.split(' ')[0];
       }
    } else {
      // Fallback or handle cases where it's not found
      subscribers = 'Unknown';
    }

    return NextResponse.json({
      channel,
      subscribers: subscribers,
      success: true
    });
  } catch (error: any) {
    console.error('Error fetching Telegram count:', error);
    return NextResponse.json({ 
      channel, 
      subscribers: 'N/A', 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}
