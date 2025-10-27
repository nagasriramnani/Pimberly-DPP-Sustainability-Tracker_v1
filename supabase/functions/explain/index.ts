import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface ExplanationResult {
  text: string;
  references?: string[];
}

function heuristicExplanation(product: any): ExplanationResult {
  const recyclability = product.recyclability_score || 0;
  const carbon = product.carbon_footprint || 999;
  const durability = product.durability_index || 0;

  let text = `Product "${product.product_name}" Compliance Explanation:\n\n`;

  if (recyclability >= 70 && carbon <= 15 && durability >= 6) {
    text += `This product meets key compliance requirements with ${recyclability}% recyclability, ${carbon} kgCO2 carbon footprint, and ${durability}/10 durability. `;
    text += `To maintain compliance, ensure material composition documentation is complete and consider publishing repair guides.`;
  } else {
    text += `This product requires improvements:\n`;
    
    if (recyclability < 70) {
      text += `- Recyclability (${recyclability}%) is below the 70% threshold. Increase use of recycled materials.\n`;
    }
    if (carbon > 15) {
      text += `- Carbon footprint (${carbon} kgCO2) exceeds recommended limit. Optimize supply chain and energy usage.\n`;
    }
    if (durability < 6) {
      text += `- Durability index (${durability}/10) needs improvement. Enhance product design for longevity.\n`;
    }
    
    text += `\nFocus on the highest-impact changes first, then progressively address remaining gaps.`;
  }

  return {
    text,
    references: [
      'EU Digital Product Passport Regulation',
      'ESPR Compliance Guidelines',
      'Circular Economy Standards'
    ]
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { product_id } = await req.json();
    
    if (!product_id) {
      throw new Error('product_id is required');
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', product_id)
      .maybeSingle();

    if (error) throw error;
    if (!product) throw new Error('Product not found');

    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    let result: ExplanationResult;

    if (OPENAI_API_KEY) {
      try {
        const aiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'gpt-5-mini-2025-08-07',
            messages: [
              { 
                role: 'system', 
                content: 'You are a DPP compliance expert. Explain product compliance in clear language. Return ONLY valid JSON with this structure: {"text": "explanation text", "references": ["ref1", "ref2"]}' 
              },
              { 
                role: 'user', 
                content: `Explain the compliance status of this product:\n${JSON.stringify(product, null, 2)}\n\nReturn only JSON.` 
              }
            ],
            max_completion_tokens: 600,
          }),
        });

        if (aiResponse.ok) {
          const data = await aiResponse.json();
          const content = data.choices[0].message.content;
          result = JSON.parse(content);
          console.log('OpenAI explanation successful for', product_id);
        } else {
          console.warn('OpenAI explanation failed, using heuristic fallback');
          result = heuristicExplanation(product);
        }
      } catch (aiError) {
        console.error('OpenAI error, using heuristic fallback:', aiError);
        result = heuristicExplanation(product);
      }
    } else {
      console.log('No OPENAI_API_KEY configured, using heuristic explanation');
      result = heuristicExplanation(product);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Explanation error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
