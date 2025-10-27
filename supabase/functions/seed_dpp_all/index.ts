import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, accept',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Background task to process all products
    const processAllProducts = async () => {
      let processed = 0;
      let inserted = 0;
      let page = 0;
      const pageSize = 100;

      console.log('Starting DPP seed process...');

      while (true) {
        const { data: products, error } = await supabase
          .from('products')
          .select('*')
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) {
          console.error('Error fetching products:', error);
          break;
        }
        if (!products || products.length === 0) break;

        console.log(`Processing page ${page + 1}, ${products.length} products...`);

        for (const product of products) {
          try {
            // Build minimal JSON-LD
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
                "energyClass": product.energy_class
              },
              "validation": {
                "status": product.compliance_status || 'Pending',
                "checkedAt": new Date().toISOString()
              }
            };

            // Insert DPP record
            const { error: insertError } = await supabase
              .from('dpp_records')
              .insert({
                product_id: product.product_id,
                dpp_json: dppJson,
                validation_status: product.compliance_status || 'Pending'
              });

            if (!insertError) {
              inserted++;
              
              // Upload JSON-LD
              const jsonBlob = new Blob([JSON.stringify(dppJson, null, 2)], { type: 'application/json' });
              await supabase.storage
                .from('exports')
                .upload(`${product.product_id}.json`, jsonBlob, { upsert: true });
            }

            processed++;
          } catch (err) {
            console.error(`Error processing ${product.product_id}:`, err);
          }
        }

        page++;
      }

      console.log(`Seed complete: ${processed} processed, ${inserted} inserted`);
    };

    // Start background task
    // @ts-ignore - EdgeRuntime is available in Supabase Edge Functions
    EdgeRuntime.waitUntil(processAllProducts());

    // Return immediate response
    return new Response(
      JSON.stringify({ 
        status: 'processing',
        message: 'DPP seeding started in background. Check logs for progress.' 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Seed DPP error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
