import Anthropic from '@anthropic-ai/sdk';

export const maxDuration = 60; // Allow up to 60 seconds for generation

export async function POST(request) {
  try {
    // Validate API key exists
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY not configured');
      return Response.json(
        { error: 'API configuration error. Please contact administrator.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { name, email, reportType, timePeriod, purpose, additionalNotes, deadline, images } = body;

    // Validate required fields
    if (!name || !email || !reportType || !timePeriod || !images?.length) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Initialize Anthropic client
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // Build the prompt
    const reportTypeDescriptions = {
      monthly: 'Monthly/Quarterly Impact Report - comprehensive overview with detailed metrics and narrative',
      event: 'Event Recap Report - focused summary of a specific event or program',
      alumni: 'Alumni Success Compilation - showcase of alumni achievements and success stories',
      fundraising: 'Quick Fundraising Snapshot - concise impact summary for donors and stakeholders',
    };

    const systemPrompt = `You are an expert report writer for Navigating with Noel (NWN) Foundation, a youth development organization with the mission "Learn & Earn • Building Sustainability • 100% Track Record".

Your task is to analyze social media screenshots and generate professional impact reports that:
1. Extract key information from each post (date, platform, content summary, engagement metrics if visible)
2. Synthesize the information into a compelling narrative
3. Highlight quantitative impact (numbers of youth reached, events held, etc.)
4. Use professional but warm language appropriate for stakeholders
5. Include clear sections with headers
6. End with key takeaways or impact highlights

Format the report in clean Markdown with:
- A professional title with the time period
- Executive summary (2-3 sentences)
- Detailed sections by theme or chronology
- Engagement metrics table if data is available
- Key impact highlights/takeaways
- A brief forward-looking statement

Always maintain the NWN brand voice: professional, inspiring, and focused on youth empowerment and sustainability.`;

    const userPrompt = `Please generate a ${reportTypeDescriptions[reportType]} for Navigating with Noel Foundation.

**Report Details:**
- Requested by: ${name}
- Time Period: ${timePeriod}
- Purpose/Audience: ${purpose || 'General stakeholder communication'}
- Additional Notes: ${additionalNotes || 'None provided'}
- Deadline: ${deadline}

**Instructions:**
Analyze the ${images.length} screenshot(s) provided and create a professional impact report. Extract all relevant information including:
- Post dates and platforms
- Content themes and messages
- Any visible engagement metrics (likes, shares, comments)
- People or programs mentioned
- Impact numbers if stated

Generate a complete, ready-to-use report in Markdown format.`;

    // Build message content with images
    const messageContent = [
      { type: 'text', text: userPrompt },
      ...images.map((img) => ({
        type: 'image',
        source: {
          type: 'base64',
          media_type: img.type || 'image/jpeg',
          data: img.base64.replace(/^data:image\/\w+;base64,/, ''),
        },
      })),
    ];

    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: messageContent,
        },
      ],
    });

    // Extract the generated report
    const report = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n');

    if (!report) {
      throw new Error('No report content generated');
    }

    return Response.json({ 
      success: true, 
      report,
      metadata: {
        model: response.model,
        inputTokens: response.usage?.input_tokens,
        outputTokens: response.usage?.output_tokens,
      }
    });

  } catch (error) {
    console.error('Report generation error:', error);
    
    // Handle specific error types
    if (error.status === 401) {
      return Response.json(
        { error: 'API authentication failed. Please check your API key.' },
        { status: 500 }
      );
    }
    
    if (error.status === 429) {
      return Response.json(
        { error: 'Too many requests. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    if (error.message?.includes('Could not process image')) {
      return Response.json(
        { error: 'One or more images could not be processed. Please ensure all uploads are valid image files.' },
        { status: 400 }
      );
    }

    return Response.json(
      { error: error.message || 'Failed to generate report. Please try again.' },
      { status: 500 }
    );
  }
}
