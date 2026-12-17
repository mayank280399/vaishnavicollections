"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Package } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { ProductForm, type ProductEditorProduct } from "@/components/admin/products/product-dialog";

type Category = {
  id: string;
  name: string;
  parent_id: string | null;
  active: boolean;
};

type ProductEditorPageProps = {
  productId?: string;
};

export function ProductEditorPage({ productId }: ProductEditorPageProps) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [categories, setCategories] = useState<Category[]>([]);
  const [product, setProduct] = useState<ProductEditorProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError("");

    const [categoryResult, productResult] = await Promise.all([
      supabase
        .from("product_categories")
        .select("id, name, parent_id, active")
        .eq("active", true)
        .order("name", { ascending: true }),
      productId
        ? supabase.from("products").select("*").eq("id", productId).maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (categoryResult.error) {
      setError(categoryResult.error.message);
      setLoading(false);
      return;
    }

    if (productResult.error) {
      setError(productResult.error.message);
      setLoading(false);
      return;
    }

    if (productId && !productResult.data) {
      setError("The requested product could not be found.");
      setLoading(false);
      return;
    }

    setCategories((categoryResult.data ?? []) as Category[]);
    setProduct((productResult.data ?? null) as ProductEditorProduct | null);
    setLoading(false);
  }, [productId, supabase]);

  useEffect(() => {
    void loadPageData();
  }, [loadPageData]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading product editor…
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <div className="flex items-center gap-3">
          <Package className="h-6 w-6 text-destructive" />
          <h1 className="text-xl font-semibold">Unable to open product editor</h1>
        </div>
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</p>
        <button type="button" onClick={() => router.push("/admin/products")} className="text-sm font-medium text-[#0f1f3d] underline underline-offset-4">
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <ProductForm
      key={productId ?? "new-product"}
      product={product}
      categories={categories}
      onCancel={() => router.push("/admin/products")}
      onSaved={() => {
        router.push("/admin/products");
        router.refresh();
      }}
    />
  );
}
