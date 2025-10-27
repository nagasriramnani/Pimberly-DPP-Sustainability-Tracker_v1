import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { GlowCard } from "@/components/GlowCard";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Download, TrendingUp, Leaf, Package } from "lucide-react";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function Reports() {
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadSummary();
  }, []);

  async function loadSummary() {
    try {
      const { data, error } = await supabase.functions.invoke('summary_report');
      if (error) throw error;
      setSummary(data);
    } catch (error) {
      console.error('Error loading summary:', error);
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  }

  async function exportAll() {
    setExporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('export_all');
      if (error) throw error;
      
      toast.success('Exports generated');
      
      if (data.productsCsvUrl) {
        window.open(data.productsCsvUrl, '_blank');
      }
      if (data.dppCsvUrl) {
        setTimeout(() => window.open(data.dppCsvUrl, '_blank'), 500);
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-6 py-12">
          <GlowCard><div className="h-64 animate-pulse bg-muted rounded" /></GlowCard>
        </div>
      </div>
    );
  }

  const complianceData = [
    { name: 'Valid', value: summary?.valid || 0 },
    { name: 'Invalid', value: summary?.invalid || 0 },
    { name: 'Pending', value: summary?.pending || 0 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold mb-2">Analytics & Reports</h1>
            <p className="text-muted-foreground">View KPIs and export data</p>
          </div>
          <Button onClick={exportAll} disabled={exporting}>
            <Download className="h-4 w-4 mr-2" />
            {exporting ? 'Exporting...' : 'Export All'}
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-3 mb-6">
          <GlowCard>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Products</p>
                <p className="text-3xl font-heading font-bold">{summary?.total_products || 0}</p>
              </div>
              <Package className="h-8 w-8 text-primary" />
            </div>
          </GlowCard>

          <GlowCard>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Recyclability</p>
                <p className="text-3xl font-heading font-bold">{summary?.avg_recyclability || 0}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-success" />
            </div>
          </GlowCard>

          <GlowCard>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Carbon Footprint</p>
                <p className="text-3xl font-heading font-bold">{summary?.avg_carbon_footprint || 0}</p>
                <p className="text-xs text-muted-foreground">kgCO2/unit</p>
              </div>
              <Leaf className="h-8 w-8 text-primary" />
            </div>
          </GlowCard>
        </div>

        <GlowCard className="mb-6">
          <h3 className="font-heading text-lg font-semibold mb-6">Compliance Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={complianceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Bar dataKey="value" fill="#00C8FF" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlowCard>

        <div className="grid gap-6 md:grid-cols-2">
          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Compliance Breakdown</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-success/10">
                <span className="font-medium">Valid Products</span>
                <span className="text-2xl font-heading font-bold">{summary?.valid || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-destructive/10">
                <span className="font-medium">Invalid Products</span>
                <span className="text-2xl font-heading font-bold">{summary?.invalid || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-warning/10">
                <span className="font-medium">Pending Products</span>
                <span className="text-2xl font-heading font-bold">{summary?.pending || 0}</span>
              </div>
            </div>
          </GlowCard>

          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Export Options</h3>
            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="font-medium mb-1">Products CSV</p>
                <p className="text-sm text-muted-foreground">Export all product data with compliance status</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="font-medium mb-1">DPP Records CSV</p>
                <p className="text-sm text-muted-foreground">Export all digital product passport records</p>
              </div>
              <div className="p-4 rounded-lg bg-muted/50">
                <p className="font-medium mb-1">JSON-LD Files</p>
                <p className="text-sm text-muted-foreground">Individual JSON-LD files per product in storage</p>
              </div>
            </div>
          </GlowCard>
        </div>
      </div>
    </div>
  );
}
