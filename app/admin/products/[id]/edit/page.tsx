import { ProductEditorPage } from "@/components/admin/products/product-editor-page";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductEditorPage productId={id} />;
}
