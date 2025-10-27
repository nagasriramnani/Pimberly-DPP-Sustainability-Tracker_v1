import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { GlowCard } from "@/components/GlowCard";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FileDown, Sparkles, Info, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend } from "recharts";

export default function DppEditor() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [dpp, setDpp] = useState<any>(null);
  const [validation, setValidation] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [explanation, setExplanation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  async function loadData() {
    setLoading(true);
    try {
      // Load product
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('product_id', id)
        .maybeSingle();

      if (productError) throw productError;
      if (!productData) {
        toast.error('Product not found');
        return;
      }
      setProduct(productData);

      // Load latest DPP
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
      toast.error('Failed to load product');
    } finally {
      setLoading(false);
    }
  }

  async function validateProduct() {
    try {
      const { data, error } = await supabase.functions.invoke('validate_product', {
        body: { product_id: id }
      });
      if (error) throw error;
      setValidation(data);
      toast.success('Validation complete');
    } catch (error) {
      console.error('Validation error:', error);
      toast.error('Validation failed');
    }
  }

  async function getRecommendations() {
    try {
      const { data, error } = await supabase.functions.invoke('recommendations', {
        body: { product_id: id }
      });
      if (error) throw error;
      setRecommendations(data);
    } catch (error) {
      console.error('Recommendations error:', error);
      toast.error('Failed to get recommendations');
    }
  }

  async function getExplanation() {
    try {
      const { data, error } = await supabase.functions.invoke('explain', {
        body: { product_id: id }
      });
      if (error) throw error;
      setExplanation(data);
    } catch (error) {
      console.error('Explanation error:', error);
      toast.error('Failed to get explanation');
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

  if (loading || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-6 py-12">
          <div className="grid gap-6">
            <GlowCard><div className="h-40 animate-pulse bg-muted rounded" /></GlowCard>
          </div>
        </div>
      </div>
    );
  }

  const materialData = Object.entries(product.material_composition || {}).map(([name, value]) => ({
    name,
    value: Number(value)
  }));

  const COLORS = ['#00C8FF', '#0099CC', '#006699', '#003366'];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">{product.product_name}</h1>
            <p className="text-muted-foreground">{product.product_id} • {product.category}</p>
          </div>
          <StatusBadge status={product.compliance_status} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Material Composition</h3>
            {materialData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={materialData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {materialData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-muted-foreground text-center py-8">No material data</p>
            )}
          </GlowCard>

          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Key Metrics</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm">Recyclability</span>
                  <span className="text-sm font-semibold">{product.recyclability_score}%</span>
                </div>
                <Progress value={product.recyclability_score} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <p className="text-sm text-muted-foreground">Carbon Footprint</p>
                  <p className="text-xl font-heading font-bold">{product.carbon_footprint} kgCO2</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Durability Index</p>
                  <p className="text-xl font-heading font-bold">{product.durability_index}/10</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Energy Class</p>
                  <Badge>{product.energy_class}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Origin</p>
                  <p className="font-medium">{product.origin_country}</p>
                </div>
              </div>
            </div>
          </GlowCard>
        </div>

        {validation && (
          <GlowCard className="mb-6">
            <h3 className="font-heading text-lg font-semibold mb-4">Validation Results</h3>
            <div className="flex items-start space-x-4">
              {validation.status === 'Valid' ? (
                <CheckCircle2 className="h-6 w-6 text-success" />
              ) : (
                <AlertCircle className="h-6 w-6 text-warning" />
              )}
              <div className="flex-1">
                <p className="font-medium mb-2">{validation.notes}</p>
                <p className="text-sm text-muted-foreground mb-2">
                  Confidence: {(validation.confidence * 100).toFixed(0)}%
                </p>
                {validation.missing_fields?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Missing Fields:</p>
                    <div className="flex flex-wrap gap-2">
                      {validation.missing_fields.map((field: string) => (
                        <Badge key={field} variant="outline">{field}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </GlowCard>
        )}

        {recommendations && (
          <GlowCard className="mb-6">
            <h3 className="font-heading text-lg font-semibold mb-4">AI Recommendations</h3>
            <p className="text-sm text-muted-foreground mb-4">{recommendations.summary}</p>
            <div className="space-y-3">
              {recommendations.prioritized_actions?.map((action: any, idx: number) => (
                <div key={idx} className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium">{action.action}</p>
                    <div className="flex space-x-2">
                      <Badge variant={action.impact === 'high' ? 'default' : 'secondary'}>
                        {action.impact} impact
                      </Badge>
                      <Badge variant="outline">{action.effort} effort</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{action.rationale}</p>
                </div>
              ))}
            </div>
          </GlowCard>
        )}

        {explanation && (
          <GlowCard className="mb-6">
            <h3 className="font-heading text-lg font-semibold mb-4">Compliance Explanation</h3>
            <p className="whitespace-pre-line text-sm">{explanation.text}</p>
          </GlowCard>
        )}

        <div className="flex flex-wrap gap-4">
          <Button onClick={validateProduct}>
            <CheckCircle2 className="h-4 w-4 mr-2" />
            Validate & Save
          </Button>
          <Button variant="outline" onClick={getRecommendations}>
            <Sparkles className="h-4 w-4 mr-2" />
            AI Recommendations
          </Button>
          <Button variant="outline" onClick={getExplanation}>
            <Info className="h-4 w-4 mr-2" />
            Explain
          </Button>
          <Button variant="outline" onClick={downloadJsonLd} disabled={!dpp}>
            <FileDown className="h-4 w-4 mr-2" />
            Download JSON-LD
          </Button>
        </div>
      </div>
    </div>
  );
}
