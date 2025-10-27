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
    const url = new URL(req.url);
    const pathParts = url.pathname.split('/');
    const productId = pathParts[pathParts.length - 1];

    if (!productId) {
      return new Response('Product ID required', { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'text/plain' } 
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch product data
    const { data: product, error: productError } = await supabase
      .from('products')
      .select('*')
      .eq('product_id', productId)
      .single();

    if (productError || !product) {
      console.error('Product not found:', productId, productError);
      return new Response('Product not found', { 
        status: 404, 
        headers: { ...corsHeaders, 'Content-Type': 'text/plain' } 
      });
    }

    // Fetch latest DPP record
    const { data: dppRecords } = await supabase
      .from('dpp_records')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false })
      .limit(1);

    const latestDpp = dppRecords?.[0];

    // Construct JSON-LD
    const jsonLd = {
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
        "status": product.compliance_status,
        "checkedAt": latestDpp?.created_at || product.created_at,
        "validationStatus": latestDpp?.validation_status || "Pending"
      }
    };

    // Check Accept header for content negotiation
    const acceptHeader = req.headers.get('accept') || '';
    if (acceptHeader.includes('application/ld+json')) {
      return new Response(JSON.stringify(jsonLd, null, 2), {
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/ld+json' 
        }
      });
    }

    // Generate materials list HTML
    const materials = product.material_composition as Record<string, number>;
    const materialsHtml = Object.entries(materials)
      .map(([material, percentage]) => 
        `<div class="pill"><b>${material}</b><br>${percentage}%</div>`
      )
      .join('');

    // Determine status class
    const statusClass = 
      product.compliance_status === 'Valid' ? 'ok' :
      product.compliance_status === 'Pending' ? 'warn' : 'err';

    // JSON export URL
    const baseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const jsonUrl = `${baseUrl}/storage/v1/object/public/exports/${productId}.json`;

    // Generate HTML page
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${product.product_name} — Digital Product Passport</title>
  <meta name="description" content="Digital Product Passport for ${product.product_name} - ${product.category}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd, null, 2)}</script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      background: #0A0B0D; 
      color: white; 
      font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
      line-height: 1.6;
    }
    .wrap { 
      max-width: 960px; 
      margin: 0 auto; 
      padding: 24px; 
    }
    .card { 
      background: #11131A; 
      border: 1px solid #1B1E27; 
      border-radius: 14px; 
      padding: 24px; 
      box-shadow: 0 0 30px rgba(0, 200, 255, 0.1);
      transition: all 0.3s ease;
    }
    .card:hover {
      box-shadow: 0 0 40px rgba(0, 200, 255, 0.15);
    }
    h1 { 
      font-family: 'Space Grotesk', sans-serif; 
      font-size: 2rem; 
      margin-bottom: 8px;
      color: #00C8FF;
    }
    h1 small { 
      font-size: 1rem; 
      color: #6B7280; 
      font-weight: normal;
    }
    h3 { 
      margin: 24px 0 12px 0; 
      color: #00C8FF;
      font-family: 'Space Grotesk', sans-serif;
    }
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
      margin-left: 8px;
    }
    .ok { background: #194D33; color: #4ADE80; }
    .warn { background: #665C00; color: #FCD34D; }
    .err { background: #662222; color: #F87171; }
    .meta { 
      color: #9CA3AF; 
      margin-bottom: 16px; 
      font-size: 0.95rem;
    }
    .grid { 
      display: grid; 
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); 
      gap: 16px; 
      margin-top: 16px;
    }
    .pill { 
      background: rgba(0, 200, 255, 0.05);
      border: 1px solid #2A2E3B; 
      border-radius: 10px; 
      padding: 16px; 
      text-align: center;
      transition: all 0.2s ease;
    }
    .pill:hover {
      background: rgba(0, 200, 255, 0.1);
      border-color: #00C8FF;
    }
    .pill b { 
      display: block; 
      color: #00C8FF; 
      margin-bottom: 6px;
      font-size: 0.875rem;
    }
    a { 
      color: #00C8FF; 
      text-decoration: none; 
      font-weight: 500;
      transition: all 0.2s ease;
    }
    a:hover { 
      color: #33D4FF;
      text-decoration: underline;
    }
    .download-section {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #1B1E27;
    }
    .footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #1B1E27;
      text-align: center;
      color: #6B7280;
      font-size: 0.875rem;
    }
  </style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>
      ${product.product_name} 
      <small>${product.product_id}</small>
      <span class="status-badge ${statusClass}">${product.compliance_status}</span>
    </h1>
    <p class="meta">
      ${product.category} • Origin: ${product.origin_country} • Energy Class: ${product.energy_class || 'N/A'} • Lifecycle: ${product.lifecycle_stage || 'N/A'}
    </p>

    <h3>Sustainability Metrics</h3>
    <div class="grid">
      <div class="pill">
        <b>Recyclability</b>
        ${product.recyclability_score || 'N/A'}${product.recyclability_score ? '%' : ''}
      </div>
      <div class="pill">
        <b>CO₂ Footprint</b>
        ${product.carbon_footprint || 'N/A'}${product.carbon_footprint ? ' kg' : ''}
      </div>
      <div class="pill">
        <b>Durability Index</b>
        ${product.durability_index || 'N/A'}${product.durability_index ? '/10' : ''}
      </div>
      <div class="pill">
        <b>Energy Class</b>
        ${product.energy_class || 'N/A'}
      </div>
    </div>

    <h3>Material Composition</h3>
    <div class="grid">
      ${materialsHtml}
    </div>

    <div class="download-section">
      <p><strong>Machine-Readable Data:</strong></p>
      <p><a href="${jsonUrl}" target="_blank">📥 Download JSON-LD Export</a></p>
      <p style="margin-top: 8px; font-size: 0.875rem; color: #6B7280;">
        Use this structured data for supply chain integration and regulatory compliance
      </p>
    </div>

    <div class="footer">
      Digital Product Passport • Compliant with EU ESPR Regulations
    </div>
  </div>
</div>
</body>
</html>`;

    console.log(`Serving DPP page for product: ${productId}`);

    return new Response(html, {
      headers: { 
        ...corsHeaders, 
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300' // Cache for 5 minutes
      }
    });

  } catch (error) {
    console.error('Error serving DPP page:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
