import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePageTitle, Card, Breadcrumbs } from '../../components/ui';
import ProductForm, { ProductFormValues } from '../../components/ProductForm';
import { useStore } from '../../lib/store';
import { useI18n } from '../../lib/i18n';

export default function EditProduct() {
  usePageTitle('Edit Product');
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateProduct, toast } = useStore();
  const { t } = useI18n();
  const product = state.products.find((p) => p.id === id);

  if (!product) {
    return (
      <Card className="p-8 text-center text-sm text-gray-500">
        Product not found. <button className="text-brand-700 font-bold" onClick={() => navigate('/farmer/products')}>Go back</button>
      </Card>
    );
  }

  return (
    <div className="max-w-2xl">
      <Breadcrumbs
        items={[
          { label: t('dashboard'), to: '/farmer/dashboard' },
          { label: t('myProducts'), to: '/farmer/products' },
          { label: product.name, to: `/farmer/product/${product.id}` },
          { label: t('edit') },
        ]}
      />
      <h1 className="text-xl md:text-2xl font-extrabold mb-1">Edit — {product.name}</h1>
      <p className="text-sm text-gray-500 mb-5">Update price or quantity. Traders with this lot in cart see fresh values instantly.</p>

      <ProductForm
        initial={{
          name: product.name,
          emoji: product.emoji,
          category: product.category,
          grade: product.grade,
          qtyKg: product.qtyKg,
          pricePerKg: product.pricePerKg,
          description: product.description,
          organic: product.organic,
          harvestedAt: product.harvestedAt,
          image: product.image,
          negotiable: product.negotiable,
        }}
        submitLabel="Save Changes"
        onSubmit={(v: ProductFormValues) => {
          updateProduct(product.id, v);
          toast('Changes saved');
          navigate(`/farmer/product/${product.id}`);
        }}
      />
    </div>
  );
}
