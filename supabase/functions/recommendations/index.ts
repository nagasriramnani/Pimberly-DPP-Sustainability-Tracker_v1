import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface RecommendationsResult {
  confidence: number;
  summary: string;
  prioritized_actions: Array<{
    action: string;
    impact: 'high' | 'medium' | 'low';
    effort: 'high' | 'medium' | 'low';
    rationale: string;
  }>;
  missing_fields: string[];
}

function heuristicRecommendations(product: any): RecommendationsResult {
  const actions = [];
  const missing_fields = [];

  const recyclability = product.recyclability_score || 0;
  const carbon = product.carbon_footprint || 999;
  const durability = product.durability_index || 0;

  if (recyclability < 70) {
    actions.push({
      action: 'Increase recycled material percentage to at least 70%',
      impact: 'high' as const,
      effort: 'medium' as const,
      rationale: `Current recyclability is ${recyclability}%. Target ≥70% for compliance.`
    });
  }

  if (carbon > 15) {
    actions.push({
      action: 'Reduce carbon footprint through supply chain optimization',
      impact: 'high' as const,
      effort: 'high' as const,
      rationale: `Current carbon footprint is ${carbon} kgCO2. Target ≤15 for optimal compliance.`
    });
  }

  if (durability < 6) {
    actions.push({
      action: 'Improve product durability and provide repair documentation',
      impact: 'medium' as const,
      effort: 'medium' as const,
      rationale: `Durability index is ${durability}. Target ≥6 for better lifecycle performance.`
    });
  }

  if (!product.material_composition || Object.keys(product.material_composition).length === 0) {
    actions.push({
      action: 'Document detailed material composition with percentages',
      impact: 'high' as const,
      effort: 'low' as const,
      rationale: 'Material composition is required for compliance validation.'
    });
    missing_fields.push('material_composition');
  }

  missing_fields.push('repairability_instructions');

  return {
    confidence: 0.75,
    summary: `${actions.length} key improvements identified to enhance compliance.`,
    prioritized_actions: actions.slice(0, 5),
    missing_fields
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
    let result: RecommendationsResult;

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
                content: 'You are a DPP compliance expert. Analyze products and return ONLY valid JSON with this structure: {"confidence": 0.75, "summary": "text", "prioritized_actions": [{"action": "text", "impact": "high"|"medium"|"low", "effort": "high"|"medium"|"low", "rationale": "text"}], "missing_fields": ["field1"]}' 
              },
              { 
                role: 'user', 
                content: `Provide improvement recommendations for this product:\n${JSON.stringify(product, null, 2)}\n\nReturn only JSON.` 
              }
            ],
            max_completion_tokens: 800,
          }),
        });

        if (aiResponse.ok) {
          const data = await aiResponse.json();
          const content = data.choices[0].message.content;
          result = JSON.parse(content);
          console.log('OpenAI recommendations successful for', product_id);
        } else {
          console.warn('OpenAI recommendations failed, using heuristic fallback');
          result = heuristicRecommendations(product);
        }
      } catch (aiError) {
        console.error('OpenAI error, using heuristic fallback:', aiError);
        result = heuristicRecommendations(product);
      }
    } else {
      console.log('No OPENAI_API_KEY configured, using heuristic recommendations');
      result = heuristicRecommendations(product);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Recommendations error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
