import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { GlowCard } from "@/components/GlowCard";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FileDown, FileText } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

export default function Viewer() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [dpp, setDpp] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  async function loadData() {
    try {
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('product_id', id)
        .maybeSingle();

      if (productError) throw productError;
      setProduct(productData);

      const { data: dppData } = await supabase
        .from('dpp_records')
        .select('*')
        .eq('product_id', id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      setDpp(dppData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function downloadJsonLd() {
    if (dpp?.dpp_json) {
      const blob = new Blob([JSON.stringify(dpp.dpp_json, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${id}.json`;
      a.click();
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading product passport...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <GlowCard className="max-w-md">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="font-heading text-xl font-bold mb-2">Product Not Found</h2>
            <p className="text-muted-foreground">The requested product passport could not be found.</p>
          </div>
        </GlowCard>
      </div>
    );
  }

  const materialData = Object.entries(product.material_composition || {}).map(([name, value]) => ({
    name,
    value: Number(value)
  }));

  const COLORS = ['#00C8FF', '#0099CC', '#006699', '#003366'];

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-6 max-w-4xl">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <FileText className="h-8 w-8 text-primary" />
            <h1 className="font-heading text-3xl font-bold gradient-text">Digital Product Passport</h1>
          </div>
          <p className="text-muted-foreground text-sm">Public View • Read-Only</p>
        </div>

        <GlowCard className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading text-2xl font-bold mb-1">{product.product_name}</h2>
              <p className="text-sm text-muted-foreground">{product.product_id} • {product.category}</p>
            </div>
            <StatusBadge status={product.compliance_status} />
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
            <div>
              <p className="text-sm text-muted-foreground">Origin</p>
              <p className="font-medium">{product.origin_country}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Lifecycle Stage</p>
              <p className="font-medium">{product.lifecycle_stage || 'N/A'}</p>
            </div>
          </div>
        </GlowCard>

        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Material Composition</h3>
            {materialData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={materialData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {materialData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">No data</p>
            )}
          </GlowCard>

          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Sustainability Metrics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Recyclability</span>
                  <span className="text-sm font-semibold">{product.recyclability_score}%</span>
                </div>
                <Progress value={product.recyclability_score} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Carbon Footprint</p>
                  <p className="text-lg font-heading font-bold">{product.carbon_footprint} kgCO2</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Durability</p>
                  <p className="text-lg font-heading font-bold">{product.durability_index}/10</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Energy Class</p>
                <Badge>{product.energy_class}</Badge>
              </div>
            </div>
          </GlowCard>
        </div>

        {dpp && (
          <GlowCard className="mb-6">
            <h3 className="font-heading text-lg font-semibold mb-4">How to Improve</h3>
            <p className="text-sm text-muted-foreground">
              This product can be improved by increasing recycled material content, 
              optimizing the supply chain to reduce carbon emissions, and providing 
              comprehensive repair documentation for extended product lifecycle.
            </p>
          </GlowCard>
        )}

        <div className="flex justify-center">
          <Button onClick={downloadJsonLd} disabled={!dpp}>
            <FileDown className="h-4 w-4 mr-2" />
            Download JSON-LD
          </Button>
        </div>
      </div>
    </div>
  );
}
