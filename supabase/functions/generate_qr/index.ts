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

    // Point to TXT edge function (Option B - dynamic generation)
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? 'https://ligxnopytthzfvcphurk.supabase.co';
    const targetUrl = `${SUPABASE_URL}/functions/v1/dpp_txt?product_id=${product_id}`;
    
    // Use QR code generation API
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(targetUrl)}`;
    
    const qrResponse = await fetch(qrApiUrl);
    if (!qrResponse.ok) {
      throw new Error('QR code generation failed');
    }

    const qrBlob = await qrResponse.blob();

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from('qrcodes')
      .upload(`${product_id}.png`, qrBlob, { 
        contentType: 'image/png',
        upsert: true 
      });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from('qrcodes')
      .getPublicUrl(`${product_id}.png`);

    console.log('QR code generated for', product_id, 'pointing to', targetUrl);

    return new Response(
      JSON.stringify({ 
        url: publicUrlData.publicUrl,
        targetUrl: targetUrl 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Generate QR error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
