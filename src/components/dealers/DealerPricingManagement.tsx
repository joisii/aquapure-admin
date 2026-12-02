
import { useEffect, useState } from 'react';

import {
  getProductsForDealerPricing,
  getSavedDealerPrices,
  saveDealerPrice,
} from '../../services/dealerPricingAdmin';

import type {
  PricingProduct,
} from '../../services/dealerPricingAdmin';

import './DealerPricingManagement.css';

export default function DealerPricingManagement() {
  const [products, setProducts] = useState<PricingProduct[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadPricing() {
    try {
      setLoading(true);
      setError('');
      setMessage('');

      const [productData, savedPrices] = await Promise.all([
        getProductsForDealerPricing(),
        getSavedDealerPrices(),
      ]);

      setProducts(productData);

      const priceInputs: Record<string, string> = {};

      productData.forEach((product) => {
        priceInputs[product.id] =
          savedPrices[product.id] !== undefined
            ? String(savedPrices[product.id])
            : '';
      });

      setPrices(priceInputs);
    } catch (err) {
      console.error('Dealer pricing load error:', err);
      setError('Unable to load products and dealer prices.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPricing();
  }, []);

  function handlePriceChange(productId: string, value: string) {
    setPrices((previous) => ({
      ...previous,
      [productId]: value,
    }));
  }

  async function handleSave(product: PricingProduct) {
    const value = prices[product.id]?.trim();

    if (!value || !Number.isFinite(Number(value))) {
      window.alert('Please enter a valid dealer price.');
      return;
    }

    const dealerPrice = Number(value);

    if (dealerPrice <= 0) {
      window.alert('Dealer price must be greater than zero.');
      return;
    }

    if (dealerPrice >= product.price) {
      window.alert(
        'Dealer price must be lower than the retail price.'
      );
      return;
    }

    try {
      setSavingId(product.id);
      setMessage('');

      await saveDealerPrice(product.id, dealerPrice);

      setMessage(`Dealer price saved for ${product.name}.`);
    } catch (err) {
      console.error('Dealer price save error:', err);
      window.alert('Unable to save dealer price. Check Firestore permissions.');
    } finally {
      setSavingId('');
    }
  }

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  return (
    <main className="dealer-pricing">
      <div className="dealer-pricing-heading">
        <div>
          <h2>Dealer Pricing Management</h2>
          <p>Configure wholesale prices for your products.</p>
        </div>

        <button
          className="dealer-pricing-refresh"
          onClick={loadPricing}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && <p className="dealer-pricing-error">{error}</p>}

      {message && <p className="dealer-pricing-success">{message}</p>}

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found. Add products first.</p>
      ) : (
        <div className="dealer-pricing-table-wrapper">
          <table className="dealer-pricing-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Retail Price</th>
                <th>Dealer Price</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>{formatPrice(product.price)}</td>

                  <td>
                    <input
                      type="number"
                      min="1"
                      max={product.price - 1}
                      placeholder="Enter price"
                      value={prices[product.id] ?? ''}
                      onChange={(event) =>
                        handlePriceChange(product.id, event.target.value)
                      }
                    />
                  </td>

                  <td>
                    <button
                      className="dealer-pricing-save"
                      disabled={savingId === product.id}
                      onClick={() => handleSave(product)}
                    >
                      {savingId === product.id ? 'Saving...' : 'Save Price'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="dealer-pricing-note">
        Dealer prices must be lower than the retail price.
      </p>
    </main>
  );
}