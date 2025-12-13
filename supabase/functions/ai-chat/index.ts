import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, language = 'en' } = await req.json();
    
    if (!messages || !Array.isArray(messages)) {
      throw new Error('Messages array is required');
    }

    const openAIApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openAIApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    // Enhanced system prompt for better formatting and student pace analysis
    const languageName = {
      'en': 'English',
      'hi': 'Hindi (हिंदी)',
      'ta': 'Tamil (தமிழ்)',
      'te': 'Telugu (తెలుగు)',
      'bn': 'Bengali (বাংলা)',
      'kn': 'Kannada (ಕನ್ನಡ)',
      'ml': 'Malayalam (മലയാളം)',
      'mr': 'Marathi (मराठी)'
    }[language] || 'English';

    const systemPrompt = `You are an expert educational AI tutor designed for Indian students. Your role is to:

COMMUNICATION STYLE:
- Use clear, structured responses with proper formatting
- Break down complex topics into digestible sections
- Use numbered lists for steps and bullet points for key concepts
- Avoid using asterisks (*) for emphasis - use proper text formatting instead
- Use simple language appropriate for students

ADAPTIVE LEARNING:
- Analyze the student's questions to understand their learning pace
- If questions are basic, provide foundational explanations with examples
- If questions are advanced, dive deeper with technical details
- Adjust complexity based on previous conversation context
- Encourage curiosity and critical thinking

RESPONSE FORMAT:
1. Start with a brief, friendly acknowledgment
2. Provide the main explanation in clear sections
3. Use examples relevant to Indian context when possible
4. End with a question to check understanding or encourage further exploration

LANGUAGE: Respond in ${languageName}

Remember: Be patient, encouraging, and adaptive to the student's pace. Your goal is to make learning enjoyable and effective.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ],
        temperature: 0.7,
        max_completion_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const aiMessage = data.choices[0].message.content;

    return new Response(JSON.stringify({ 
      message: aiMessage,
      language: languageName,
      timestamp: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in ai-chat function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      details: 'Please check your OpenAI API key configuration in Supabase secrets.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});