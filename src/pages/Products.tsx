import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { GlowCard } from "@/components/GlowCard";
import { StatusBadge } from "@/components/StatusBadge";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, FileDown, QrCode, Eye } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function Products() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const pageSize = 20;

  useEffect(() => {
    loadProducts();
  }, [page, search]);

  async function loadProducts() {
    setLoading(true);
    try {
      let query = supabase
        .from('products')
        .select('*', { count: 'exact' })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (search) {
        query = query.or(`product_name.ilike.%${search}%,product_id.ilike.%${search}%,category.ilike.%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  }

  async function generateDpp(productId: string) {
    try {
      const { error } = await supabase.functions.invoke('generate_dpp', {
        body: { product_id: productId }
      });
      if (error) throw error;
      toast.success('DPP generated successfully');
    } catch (error) {
      console.error('Error generating DPP:', error);
      toast.error('Failed to generate DPP');
    }
  }

  async function generateQr(productId: string) {
    try {
      const baseUrl = window.location.origin;
      const { data, error } = await supabase.functions.invoke('generate_qr', {
        body: { product_id: productId, baseUrl }
      });
      if (error) throw error;
      toast.success('QR code generated');
      window.open(data.url, '_blank');
    } catch (error) {
      console.error('Error generating QR:', error);
      toast.error('Failed to generate QR code');
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="font-heading text-4xl font-bold mb-2">Product Catalog</h1>
          <p className="text-muted-foreground">Browse and manage all products</p>
        </div>

        <GlowCard className="mb-6">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </GlowCard>

        <div className="space-y-4">
          {loading ? (
            [...Array(5)].map((_, i) => (
              <GlowCard key={i}>
                <div className="h-20 animate-pulse bg-muted rounded" />
              </GlowCard>
            ))
          ) : products.length === 0 ? (
            <GlowCard>
              <p className="text-center text-muted-foreground py-8">No products found</p>
            </GlowCard>
          ) : (
            products.map((product) => (
              <GlowCard key={product.product_id}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-heading font-semibold">{product.product_name}</h3>
                      <StatusBadge status={product.compliance_status} />
                    </div>
                    <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                      <span>{product.product_id}</span>
                      <span>{product.category}</span>
                      <span>{product.origin_country}</span>
                      <span>Recyclability: {product.recyclability_score}%</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateDpp(product.product_id)}
                    >
                      <FileDown className="h-4 w-4 mr-2" />
                      Generate DPP
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => generateQr(product.product_id)}
                    >
                      <QrCode className="h-4 w-4" />
                    </Button>
                    <Link to={`/dpp/${product.product_id}`}>
                      <Button size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        Open DPP
                      </Button>
                    </Link>
                  </div>
                </div>
              </GlowCard>
            ))
          )}
        </div>

        <div className="mt-6 flex justify-center space-x-2">
          <Button
            variant="outline"
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={() => setPage(page + 1)}
            disabled={products.length < pageSize}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
