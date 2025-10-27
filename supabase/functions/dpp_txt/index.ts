import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

function toTxt(product: any, dpp: any) {
  const materials = Object.entries(product?.material_composition || {})
    .map(([material, percentage]) => `- ${material}: ${percentage}%`)
    .join('\n');
  
  const lines = [
    `Digital Product Passport — ${product?.product_name} (${product?.product_id})`,
    `Category: ${product?.category}`,
    `Origin: ${product?.origin_country || 'Unknown'}`,
    `Energy Class: ${product?.energy_class || 'N/A'}`,
    ``,
    `Materials:`,
    materials,
    ``,
    `Sustainability:`,
    `- Recyclability Score: ${product?.recyclability_score || 0}/100`,
    `- Carbon Footprint: ${product?.carbon_footprint || 0} kgCO2/unit`,
    `- Durability Index: ${product?.durability_index || 0}/10`,
    `- Lifecycle Stage: ${product?.lifecycle_stage || 'Unknown'}`,
    ``,
    `Validation:`,
    `- Status: ${dpp?.validation?.status ?? product?.compliance_status ?? 'Pending'}`,
    `- Checked At: ${dpp?.validation?.checkedAt ?? ''}`,
    `- Confidence: ${dpp?.validation?.confidence ?? ''}`,
    ``,
    `JSON-LD: exports/${product?.product_id}.json`,
  ];
  
  return lines.join('\n');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const product_id = url.searchParams.get('product_id');
    
    if (!product_id) {
      return new Response('product_id required', { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'text/plain' } 
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch product
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', product_id)
      .maybeSingle();

    if (productError || !product) {
      return new Response('Product not found', { 
        status: 404, 
        headers: { ...corsHeaders, 'Content-Type': 'text/plain' } 
      });
    }

    // Fetch latest DPP record
    const { data: dppRecord } = await supabase
      .from('dpp_records')
      .select('dpp_json')
      .eq('product_id', product_id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    const dpp = dppRecord?.dpp_json ?? null;
    const txtContent = toTxt(product, dpp);

    const headers = {
      ...corsHeaders,
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `inline; filename="${product_id}.txt"`,
    };

    console.log('TXT generated for product:', product_id);

    return new Response(txtContent, { headers });
  } catch (error) {
    console.error('DPP TXT error:', error);
    return new Response('Server error', { 
      status: 500, 
      headers: { ...corsHeaders, 'Content-Type': 'text/plain' } 
    });
  }
});
