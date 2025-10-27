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
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch all products
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*');

    if (productsError) throw productsError;

    // Generate products CSV
    const productsCsv = generateProductsCsv(products || []);
    const productsBlob = new Blob([productsCsv], { type: 'text/csv' });
    
    const { error: csvError } = await supabase.storage
      .from('exports')
      .upload('products.csv', productsBlob, { upsert: true });

    if (csvError) console.error('Products CSV upload error:', csvError);

    // Fetch all DPP records
    const { data: dppRecords, error: dppError } = await supabase
      .from('dpp_records')
      .select('*');

    if (dppError) throw dppError;

    // Generate DPP CSV
    const dppCsv = generateDppCsv(dppRecords || []);
    const dppBlob = new Blob([dppCsv], { type: 'text/csv' });
    
    const { error: dppCsvError } = await supabase.storage
      .from('exports')
      .upload('dpp_records.csv', dppBlob, { upsert: true });

    if (dppCsvError) console.error('DPP CSV upload error:', dppCsvError);

    const { data: productsCsvUrl } = supabase.storage
      .from('exports')
      .getPublicUrl('products.csv');

    const { data: dppCsvUrl } = supabase.storage
      .from('exports')
      .getPublicUrl('dpp_records.csv');

    console.log('Export all completed');

    return new Response(
      JSON.stringify({
        productsCsvUrl: productsCsvUrl.publicUrl,
        dppCsvUrl: dppCsvUrl.publicUrl
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Export all error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateProductsCsv(products: any[]): string {
  if (products.length === 0) return '';
  
  const headers = [
    'product_id', 'product_name', 'category', 'material_composition',
    'recyclability_score', 'carbon_footprint', 'origin_country',
    'durability_index', 'energy_class', 'lifecycle_stage', 'compliance_status'
  ];
  
  const rows = products.map(p => [
    p.product_id,
    p.product_name,
    p.category,
    JSON.stringify(p.material_composition),
    p.recyclability_score,
    p.carbon_footprint,
    p.origin_country,
    p.durability_index,
    p.energy_class,
    p.lifecycle_stage,
    p.compliance_status
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  
  return [headers.join(','), ...rows].join('\n');
}

function generateDppCsv(records: any[]): string {
  if (records.length === 0) return '';
  
  const headers = ['id', 'product_id', 'validation_status', 'created_at'];
  
  const rows = records.map(r => [
    r.id,
    r.product_id,
    r.validation_status,
    r.created_at
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  
  return [headers.join(','), ...rows].join('\n');
}
