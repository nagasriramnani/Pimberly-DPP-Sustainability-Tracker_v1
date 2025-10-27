import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

interface ValidationResult {
  status: 'Valid' | 'Invalid' | 'Pending';
  missing_fields: string[];
  confidence: number;
  notes: string;
}

function heuristicValidation(product: any): ValidationResult {
  const missing_fields: string[] = [];
  
  // Check for missing or poor data
  if (!product.material_composition || Object.keys(product.material_composition).length === 0) {
    missing_fields.push('material_composition');
  }
  if (!product.recyclability_score) missing_fields.push('recyclability_score');
  if (!product.carbon_footprint) missing_fields.push('carbon_footprint');
  if (!product.durability_index) missing_fields.push('durability_index');
  if (!product.energy_class) missing_fields.push('energy_class');
  if (!product.origin_country) missing_fields.push('origin_country');
  
  // Heuristic rules
  const recyclability = product.recyclability_score || 0;
  const carbon = product.carbon_footprint || 999;
  const durability = product.durability_index || 0;
  
  if (recyclability >= 70 && carbon <= 15 && durability >= 6 && missing_fields.length === 0) {
    return {
      status: 'Valid',
      missing_fields: [],
      confidence: 0.85,
      notes: 'Product meets all compliance thresholds. Recyclability ≥70%, carbon footprint ≤15 kgCO2, durability ≥6.'
    };
  } else if (recyclability <= 35 || carbon >= 40 || missing_fields.length > 3) {
    return {
      status: 'Invalid',
      missing_fields,
      confidence: 0.80,
      notes: 'Product fails key compliance criteria. Recyclability too low or carbon footprint too high.'
    };
  } else {
    return {
      status: 'Pending',
      missing_fields: missing_fields.concat(['repairability_instructions']),
      confidence: 0.70,
      notes: 'Product requires additional data or improvements to meet full compliance.'
    };
  }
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

    // Fetch product
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', product_id)
      .maybeSingle();

    if (error) throw error;
    if (!product) throw new Error('Product not found');

    // Try OpenAI validation if configured
    const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY');
    let result: ValidationResult;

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
                content: 'You are a DPP compliance validation expert. Analyze products and return ONLY valid JSON with this structure: {"status": "Valid"|"Invalid"|"Pending", "missing_fields": ["field1"], "confidence": 0.85, "notes": "explanation"}' 
              },
              { 
                role: 'user', 
                content: `Validate this product for DPP compliance:\n${JSON.stringify(product, null, 2)}\n\nReturn only JSON.` 
              }
            ],
            max_completion_tokens: 500,
          }),
        });

        if (aiResponse.ok) {
          const data = await aiResponse.json();
          const content = data.choices[0].message.content;
          result = JSON.parse(content);
          console.log('OpenAI validation successful for', product_id);
        } else {
          console.warn('OpenAI validation failed, using heuristic fallback');
          result = heuristicValidation(product);
        }
      } catch (aiError) {
        console.error('OpenAI error, using heuristic fallback:', aiError);
        result = heuristicValidation(product);
      }
    } else {
      console.log('No OPENAI_API_KEY configured, using heuristic validation');
      result = heuristicValidation(product);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Validation error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
