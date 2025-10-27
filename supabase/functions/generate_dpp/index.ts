import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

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
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', product_id)
      .maybeSingle();

    if (productError) throw productError;
    if (!product) throw new Error('Product not found');

    // Call validation function
    const validationResponse = await fetch(`${Deno.env.get('SUPABASE_URL')}/functions/v1/validate_product`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${Deno.env.get('SUPABASE_ANON_KEY')}`
      },
      body: JSON.stringify({ product_id })
    });

    const validation = validationResponse.ok 
      ? await validationResponse.json()
      : { status: 'Pending', missing_fields: [], confidence: 0, notes: 'Validation unavailable' };

    // Build JSON-LD DPP
    const dppJson = {
      "@context": "https://europa.eu/espr/dpp-schema.json",
      "@type": "ProductPassport",
      "productID": product.product_id,
      "productName": product.product_name,
      "attributes": {
        "category": product.category,
        "materialComposition": product.material_composition,
        "carbonFootprint": `${product.carbon_footprint} kgCO2/unit`,
        "recyclability": product.recyclability_score,
        "durabilityIndex": product.durability_index,
        "originCountry": product.origin_country,
        "energyClass": product.energy_class,
        "lifecycleStage": product.lifecycle_stage
      },
      "validation": {
        "status": validation.status,
        "checkedAt": new Date().toISOString(),
        "confidence": validation.confidence,
        "notes": validation.notes
      }
    };

    // Insert DPP record
    const { error: insertError } = await supabase
      .from('dpp_records')
      .insert({
        product_id,
        dpp_json: dppJson,
        validation_status: validation.status
      });

    if (insertError) throw insertError;

    // Build TXT summary
    const materials = Object.entries(product.material_composition || {})
      .map(([material, percentage]) => `- ${material}: ${percentage}%`)
      .join('\n');
    
    const txtContent = `Digital Product Passport — ${product.product_name} (${product.product_id})
Category: ${product.category}
Origin: ${product.origin_country || 'Unknown'}
Energy Class: ${product.energy_class || 'N/A'}

Materials:
${materials}

Sustainability:
- Recyclability Score: ${product.recyclability_score || 0}/100
- Carbon Footprint: ${product.carbon_footprint || 0} kgCO2/unit
- Durability Index: ${product.durability_index || 0}/10
- Lifecycle Stage: ${product.lifecycle_stage || 'Unknown'}

Validation:
- Status: ${validation.status}
- Checked At: ${new Date().toISOString()}
- Confidence: ${validation.confidence}

JSON-LD: exports/${product_id}.json`;

    // Upload JSON-LD to storage
    const jsonBlob = new Blob([JSON.stringify(dppJson, null, 2)], { type: 'application/json' });
    const { error: uploadError } = await supabase.storage
      .from('exports')
      .upload(`${product_id}.json`, jsonBlob, { upsert: true });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
    }

    // Upload TXT to storage (Option A)
    const txtBlob = new Blob([txtContent], { type: 'text/plain; charset=utf-8' });
    const { error: txtUploadError } = await supabase.storage
      .from('exports')
      .upload(`${product_id}.txt`, txtBlob, { 
        contentType: 'text/plain; charset=utf-8',
        upsert: true 
      });

    if (txtUploadError) {
      console.error('TXT upload error:', txtUploadError);
    }

    const { data: publicUrlData } = supabase.storage
      .from('exports')
      .getPublicUrl(`${product_id}.json`);

    console.log('DPP generated successfully for', product_id);

    return new Response(
      JSON.stringify({ 
        dpp: dppJson, 
        jsonUrl: publicUrlData.publicUrl 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Generate DPP error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
