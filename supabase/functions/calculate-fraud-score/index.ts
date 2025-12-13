import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    const { submissionId, fraudMetadata } = await req.json();
    
    console.log('Calculating fraud score for submission:', submissionId);

    // Calculate fraud score based on indicators
    let fraudScore = 0;
    const indicators: Array<{
      type: string;
      severity: string;
      details: any;
    }> = [];

    // Tab switches: +10 points per switch
    const tabSwitches = fraudMetadata.tab_switches || 0;
    if (tabSwitches > 0) {
      fraudScore += tabSwitches * 10;
      indicators.push({
        type: 'TAB_SWITCH',
        severity: tabSwitches > 5 ? 'HIGH' : tabSwitches > 2 ? 'MEDIUM' : 'LOW',
        details: { count: tabSwitches }
      });
    }

    // Fast answers: +15 points per question <5 seconds
    const questionTimes = fraudMetadata.question_times || [];
    const fastAnswers = questionTimes.filter((time: number) => time < 5).length;
    if (fastAnswers > 0) {
      fraudScore += fastAnswers * 15;
      indicators.push({
        type: 'FAST_ANSWER',
        severity: fastAnswers > 3 ? 'HIGH' : fastAnswers > 1 ? 'MEDIUM' : 'LOW',
        details: { count: fastAnswers, times: questionTimes }
      });
    }

    // Copy/paste attempts: +25 points per attempt
    const copyAttempts = fraudMetadata.copy_attempts || 0;
    const pasteAttempts = fraudMetadata.paste_attempts || 0;
    if (copyAttempts > 0 || pasteAttempts > 0) {
      fraudScore += (copyAttempts + pasteAttempts) * 25;
      indicators.push({
        type: 'COPY_PASTE',
        severity: 'HIGH',
        details: { copy: copyAttempts, paste: pasteAttempts }
      });
    }

    // Fullscreen exits: +20 points per exit
    const fullscreenExits = fraudMetadata.fullscreen_exits || 0;
    if (fullscreenExits > 0) {
      fraudScore += fullscreenExits * 20;
      indicators.push({
        type: 'FULLSCREEN_EXIT',
        severity: fullscreenExits > 2 ? 'HIGH' : 'MEDIUM',
        details: { count: fullscreenExits }
      });
    }

    // Mouse idle time: +30 points if >60 seconds
    const mouseIdleTime = fraudMetadata.mouse_idle_time || 0;
    if (mouseIdleTime > 60) {
      fraudScore += 30;
      indicators.push({
        type: 'MOUSE_IDLE',
        severity: 'MEDIUM',
        details: { seconds: mouseIdleTime }
      });
    }

    // Very fast completion: +50 points if total time < expected time / 2
    const totalDuration = fraudMetadata.total_duration || 0;
    const expectedTime = fraudMetadata.expected_time || 600; // 10 minutes default
    if (totalDuration < expectedTime / 2 && totalDuration > 0) {
      fraudScore += 50;
      indicators.push({
        type: 'FAST_COMPLETION',
        severity: 'CRITICAL',
        details: { duration: totalDuration, expected: expectedTime }
      });
    }

    // Perfect score with high fraud indicators: +50 points
    const score = fraudMetadata.score || 0;
    const totalQuestions = fraudMetadata.total_questions || 1;
    const scorePercentage = (score / totalQuestions) * 100;
    if (scorePercentage === 100 && fraudScore > 50) {
      fraudScore += 50;
      indicators.push({
        type: 'PERFECT_SCORE_SUSPICIOUS',
        severity: 'CRITICAL',
        details: { score, totalQuestions }
      });
    }

    console.log('Final fraud score:', fraudScore);

    // Update quiz submission with fraud score
    const { error: updateError } = await supabaseClient
      .from('quiz_submissions')
      .update({ fraud_score: fraudScore })
      .eq('id', submissionId);

    if (updateError) {
      console.error('Error updating fraud score:', updateError);
      throw updateError;
    }

    // Insert fraud indicators
    const { data: submissionData } = await supabaseClient
      .from('quiz_submissions')
      .select('user_id')
      .eq('id', submissionId)
      .single();

    for (const indicator of indicators) {
      const { error: indicatorError } = await supabaseClient
        .from('fraud_indicators')
        .insert({
          user_id: submissionData?.user_id,
          quiz_submission_id: submissionId,
          indicator_type: indicator.type,
          severity: indicator.severity,
          details: indicator.details
        });

      if (indicatorError) {
        console.error('Error inserting fraud indicator:', indicatorError);
      }
    }

    return new Response(
      JSON.stringify({ 
        fraudScore,
        indicators: indicators.length,
        severity: fraudScore > 100 ? 'CRITICAL' : fraudScore > 70 ? 'HIGH' : fraudScore > 30 ? 'MEDIUM' : 'LOW'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in calculate-fraud-score:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
