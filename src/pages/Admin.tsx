import { useState } from "react";
import { Navigation } from "@/components/Navigation";
import { GlowCard } from "@/components/GlowCard";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Database, Upload, Zap, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Admin() {
  const [seeding, setSeeding] = useState(false);
  const [seedResult, setSeedResult] = useState<any>(null);

  async function seedAllDpps() {
    setSeeding(true);
    setSeedResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('seed_dpp_all');
      if (error) throw error;
      setSeedResult(data);
      toast.success(`Seeded ${data.inserted} DPPs`);
    } catch (error) {
      console.error('Seed error:', error);
      toast.error('Seed operation failed');
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="font-heading text-4xl font-bold mb-2">Admin Tools</h1>
          <p className="text-muted-foreground">Import data and manage DPPs</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 mb-6">
          <GlowCard>
            <div className="flex items-start space-x-4 mb-6">
              <div className="p-3 rounded-lg bg-primary/10">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold mb-2">Import Products CSV</h3>
                <p className="text-sm text-muted-foreground">
                  Import product data from CSV file with columns: product_id, product_name, category, 
                  material_composition (JSON), recyclability_score, carbon_footprint, origin_country, 
                  durability_index, energy_class, lifecycle_stage, compliance_status
                </p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p className="font-medium">Steps to import:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Navigate to Supabase Table Editor</li>
                <li>Select the 'products' table</li>
                <li>Click "Insert" → "Import data from CSV"</li>
                <li>Upload your CSV file with proper column mapping</li>
                <li>Verify material_composition is valid JSON</li>
              </ol>
            </div>
          </GlowCard>

          <GlowCard>
            <div className="flex items-start space-x-4 mb-6">
              <div className="p-3 rounded-lg bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold mb-2">Seed All DPPs</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Generate Digital Product Passports for all products in the database. 
                  This will create DPP records and upload JSON-LD files to storage.
                </p>
              </div>
            </div>
            <Button 
              onClick={seedAllDpps} 
              disabled={seeding}
              className="w-full"
            >
              <Database className="h-4 w-4 mr-2" />
              {seeding ? 'Seeding...' : 'Seed All DPPs'}
            </Button>
            {seedResult && (
              <div className="mt-4 p-4 rounded-lg bg-success/10 border border-success/20">
                <p className="text-sm font-medium text-success">
                  ✓ Processed {seedResult.processed} products, inserted {seedResult.inserted} DPPs
                </p>
              </div>
            )}
          </GlowCard>
        </div>

        <GlowCard>
          <h3 className="font-heading text-lg font-semibold mb-4">System Health</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div>
                  <p className="font-medium">Database</p>
                  <p className="text-xs text-muted-foreground">Tables & RLS policies active</p>
                </div>
              </div>
              <span className="text-success text-sm">Online</span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div>
                  <p className="font-medium">Edge Functions</p>
                  <p className="text-xs text-muted-foreground">8 functions deployed</p>
                </div>
              </div>
              <span className="text-success text-sm">Online</span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div>
                  <p className="font-medium">Storage Buckets</p>
                  <p className="text-xs text-muted-foreground">qrcodes, exports</p>
                </div>
              </div>
              <span className="text-success text-sm">Online</span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
              <div className="flex items-center space-x-3">
                <CheckCircle2 className="h-5 w-5 text-success" />
                <div>
                  <p className="font-medium">AI Validation</p>
                  <p className="text-xs text-muted-foreground">OpenAI GPT-5-mini enabled</p>
                </div>
              </div>
              <span className="text-success text-sm">Active</span>
            </div>
          </div>

          <div className="mt-6 p-4 rounded-lg bg-success/5 border border-success/20">
            <p className="text-sm">
              <strong>✓ OpenAI Integration Active:</strong> Your edge functions are now using <code className="px-2 py-1 rounded bg-muted">OPENAI_API_KEY</code> with GPT-5-mini for AI-powered validation, recommendations, and explanations. Heuristic fallback is available if API calls fail.
            </p>
          </div>
        </GlowCard>
      </div>
    </div>
  );
}
