import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { GlowCard } from "@/components/GlowCard";
import { supabase } from "@/lib/supabase";
import { Package, CheckCircle2, AlertCircle, Clock, TrendingUp, Leaf } from "lucide-react";

interface ComplianceSummary {
  total_products: number;
  valid: number;
  invalid: number;
  pending: number;
  avg_recyclability: number;
  avg_carbon_footprint: number;
}

export default function Home() {
  const [summary, setSummary] = useState<ComplianceSummary | null>(null);
  const [loading, setLoading] = useState(true);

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
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-6 py-12">
          <div className="grid gap-6 md:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <GlowCard key={i}>
                <div className="h-24 animate-pulse bg-muted rounded" />
              </GlowCard>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    {
      icon: Package,
      label: "Total Products",
      value: summary?.total_products || 0,
      color: "text-primary"
    },
    {
      icon: CheckCircle2,
      label: "Valid",
      value: summary?.valid || 0,
      color: "text-success"
    },
    {
      icon: AlertCircle,
      label: "Invalid",
      value: summary?.invalid || 0,
      color: "text-destructive"
    },
    {
      icon: Clock,
      label: "Pending",
      value: summary?.pending || 0,
      color: "text-warning"
    },
    {
      icon: TrendingUp,
      label: "Avg Recyclability",
      value: `${summary?.avg_recyclability || 0}%`,
      color: "text-success"
    },
    {
      icon: Leaf,
      label: "Avg Carbon Footprint",
      value: `${summary?.avg_carbon_footprint || 0} kgCO2`,
      color: "text-primary"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-6 py-12">
        <div className="mb-12">
          <h1 className="font-heading text-4xl font-bold mb-2">
            Digital Product Passport
          </h1>
          <p className="text-muted-foreground">
            Monitor compliance, generate DPPs, and track product sustainability metrics
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((stat, index) => (
            <GlowCard key={index}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <p className="text-3xl font-heading font-bold">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
              </div>
            </GlowCard>
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">Quick Links</h3>
            <div className="space-y-2">
              <a href="/products" className="block p-3 rounded-lg hover:bg-muted transition-colors">
                <p className="font-medium">Product Catalog</p>
                <p className="text-sm text-muted-foreground">Browse and manage all products</p>
              </a>
              <a href="/reports" className="block p-3 rounded-lg hover:bg-muted transition-colors">
                <p className="font-medium">Analytics & Reports</p>
                <p className="text-sm text-muted-foreground">View KPIs and export data</p>
              </a>
              <a href="/admin" className="block p-3 rounded-lg hover:bg-muted transition-colors">
                <p className="font-medium">Admin Tools</p>
                <p className="text-sm text-muted-foreground">Import data and manage DPPs</p>
              </a>
            </div>
          </GlowCard>

          <GlowCard>
            <h3 className="font-heading text-lg font-semibold mb-4">System Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Database</span>
                <span className="text-success text-sm">● Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Edge Functions</span>
                <span className="text-success text-sm">● Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Storage</span>
                <span className="text-success text-sm">● Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">AI Validation</span>
                <span className="text-success text-sm">● OpenAI Enabled</span>
              </div>
            </div>
          </GlowCard>
        </div>
      </div>
    </div>
  );
}
