
import { useEffect, useState } from 'react';

import {
  addProduct,
  editProduct,
  removeProduct,
  subscribeToProducts,
  bulkImportProducts,
  type AdminProduct,
  type ProductInput,
} from '../../services/productAdmin';


import { uploadImageToCloudinary } from '../../services/cloudinary';

import './ProductManagement.css';

const emptyProduct: ProductInput = {
  name: '',
  description: '',
  price: 0,
  category: 'Purifiers',
  stock: 0,
  image: '',
  active: true,
};

export default function ProductManagement() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [form, setForm] = useState<ProductInput>(emptyProduct);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [importing, setImporting] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Subscribe to Firestore products
  useEffect(() => {
    const unsubscribe = subscribeToProducts(
      (data) => {
        setProducts(data);
        setLoading(false);
      },
      (err) => {
        console.error('Product loading error:', err);
        setError('Unable to load products.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Handle normal form changes
  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === 'price' || name === 'stock'
          ? Number(value)
          : name === 'active'
            ? value === 'true'
            : value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm({ ...emptyProduct });
    setEditingId(null);
    setError('');
  };

  // Upload product image to Cloudinary
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError('');
    setMessage('');

    try {
      setUploadingImage(true);

      const uploadedImageUrl =
        await uploadImageToCloudinary(file);

      // Store the returned Cloudinary URL in the product form
      setForm((previous) => ({
        ...previous,
        image: uploadedImageUrl,
      }));

      setMessage('Image uploaded successfully.');
    } catch (err) {
      console.error('Image upload error:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Image upload failed.'
      );
    } finally {
      setUploadingImage(false);
      event.target.value = '';
    }
  };

  const handleBulkImport = async () => {
  const confirmed = window.confirm(
    'Import 50 sample products into your AquaPure catalogue? Existing seeded products will be skipped.'
  );

  if (!confirmed) return;

  try {
    setImporting(true);
    setError('');
    setMessage('');

    const result = await bulkImportProducts();

    setMessage(
      `Import completed! ${result.imported} products added and ${result.skipped} existing products skipped.`
    );
  } catch (err) {
    console.error('Bulk import error:', err);

    setError(
      err instanceof Error
        ? err.message
        : 'Unable to import products. Please try again.'
    );
  } finally {
    setImporting(false);
  }
};

  // Add or update product
  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError('');
    setMessage('');

    if (uploadingImage) {
      setError('Please wait until the image upload is complete.');
      return;
    }

    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.category.trim() ||
      !form.image.trim() ||
      form.price <= 0 ||
      form.stock < 0
    ) {
      setError('Please enter valid product details and upload an image.');
      return;
    }

    try {
      setSaving(true);

      const productData: ProductInput = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        image: form.image.trim(),
      };

      if (editingId) {
        await editProduct(editingId, productData);
        setMessage('Product updated successfully.');
      } else {
        await addProduct(productData);
        setMessage('Product added successfully.');
      }

      setForm({ ...emptyProduct });
      setEditingId(null);
    } catch (err) {
      console.error('Product save error:', err);
      setError('Unable to save product. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Edit product
  const handleEdit = (product: AdminProduct) => {
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
      image: product.image,
      active: product.active,
    });

    setEditingId(product.id);
    setMessage('');
    setError('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Delete product
  const handleDelete = async (product: AdminProduct) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${product.name}?`
    );

    if (!confirmed) return;

    try {
      setError('');
      setMessage('');

      await removeProduct(product.id);

      setMessage('Product deleted successfully.');

      if (editingId === product.id) {
        resetForm();
      }
    } catch (err) {
      console.error('Product delete error:', err);
      setError('Unable to delete product.');
    }
  };

  // Format price in Indian Rupees
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);

  if (loading) {
    return (
      <p className="products-message">
        Loading products...
      </p>
    );
  }

  return (
    <section className="product-management">

     <div className="products-heading">
  <div>
    <h2>Product Management</h2>
    <p>Add, edit and manage your AquaPure catalogue.</p>
  </div>

  <div className="products-heading-actions">
    <span>{products.length} Products</span>

    <button
      type="button"
      className="bulk-import-button"
      onClick={handleBulkImport}
      disabled={importing || saving || uploadingImage}
    >
      {importing ? 'Importing Products...' : 'Import 50 Products'}
    </button>
  </div>
</div>

      <form className="product-form" onSubmit={handleSubmit}>

        <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>

        <div className="product-form-grid">

          <div className="product-field">
            <label>Product Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />
          </div>

          <div className="product-field">
            <label>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="Purifiers">Purifiers</option>
              <option value="Dispensers">Dispensers</option>
              <option value="Pumps">Pumps</option>
              <option value="Filters">Filters</option>
              <option value="Spares">Spares</option>
            </select>
          </div>

          <div className="product-field">
            <label>Price (₹)</label>
            <input
              type="number"
              name="price"
              min="1"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="product-field">
            <label>Stock Quantity</label>
            <input
              type="number"
              name="stock"
              min="0"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </div>

          {/* Cloudinary image upload */}
          <div className="image-upload-section">
            <label>Product Image</label>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageUpload}
              disabled={uploadingImage || saving}
            />

            {uploadingImage && (
              <p className="uploading-message">
                Uploading image to Cloudinary...
              </p>
            )}

            {form.image && (
              <div className="image-preview">
                <img
                  src={form.image}
                  alt="Product preview"
                />
              </div>
            )}
          </div>

          <div className="product-field full-width">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter product description"
              rows={3}
              required
            />
          </div>

          <div className="product-field">
            <label>Product Visibility</label>
            <select
              name="active"
              value={String(form.active)}
              onChange={handleChange}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>

        </div>

        {/* Form messages */}
        {error && (
          <p className="product-error">{error}</p>
        )}

        {message && (
          <p className="product-success">{message}</p>
        )}

        <div className="product-form-actions">
          <button
            type="submit"
            disabled={saving || uploadingImage}
          >
            {uploadingImage
              ? 'Uploading Image...'
              : saving
                ? 'Saving...'
                : editingId
                  ? 'Update Product'
                  : 'Add Product'}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
              disabled={saving || uploadingImage}
            >
              Cancel Edit
            </button>
          )}
        </div>

      </form>

      {/* Existing product list */}
      <div className="product-list-heading">
        <h3>All Products</h3>
      </div>

      {products.length === 0 ? (
        <p className="products-message">
          No products found.
        </p>
      ) : (
        <div className="product-grid">

          {products.map((product) => (
            <article
              className="admin-product-card"
              key={product.id}
            >

              <img
                className="admin-product-image"
                src={product.image}
                alt={product.name}
              />

              <div className="admin-product-info">

                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <p>{product.description}</p>

                <strong>{formatPrice(product.price)}</strong>

                <p>Stock: {product.stock}</p>

                <span
                  className={
                    product.active
                      ? 'product-active'
                      : 'product-inactive'
                  }
                >
                  {product.active ? 'Active' : 'Inactive'}
                </span>

                <div className="product-actions">
                  <button
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(product)}
                  >
                    Delete
                  </button>
                </div>

              </div>
            </article>
          ))}

        </div>
      )}

    </section>
  );
}
