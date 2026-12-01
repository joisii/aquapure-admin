
import { useEffect, useState } from 'react';

import {
  subscribeToAllOrders,
  updateOrderStatus,
  type AdminOrder,
  type OrderStatus,
} from '../../services/orderAdmin';

import './OrderManagement.css';

const statusOptions: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export default function OrderManagement() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToAllOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Order loading error:', err);
        setError('Unable to load orders.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    try {
      setUpdatingOrder(orderId);
      setError('');

      await updateOrderStatus(orderId, newStatus);

    } catch (err) {
      console.error('Status update error:', err);
      setError('Unable to update order status. Please try again.');
    } finally {
      setUpdatingOrder(null);
    }
  };

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: AdminOrder['createdAt']) => {
    if (!date) return 'Date unavailable';

    return date.toDate().toLocaleString('en-IN');
  };

  if (loading) {
    return <p className="orders-message">Loading customer orders...</p>;
  }

  return (
    <section className="order-management">

      <div className="orders-heading">
        <div>
          <h2>Order Management</h2>
          <p>View and manage all customer orders.</p>
        </div>

        <span className="order-count">
          {orders.length} Orders
        </span>
      </div>

      {error && (
        <p className="orders-error">{error}</p>
      )}

      {orders.length === 0 ? (
        <p className="orders-message">
          No customer orders found.
        </p>
      ) : (
        <div className="orders-list">

          {orders.map((order) => (
            <article className="order-card" key={order.id}>

              <div className="order-card-header">
                <div>
                  <h3>Order #{order.id.slice(0, 8)}</h3>
                  <p>{formatDate(order.createdAt)}</p>
                </div>

                <span className={`order-status ${order.status}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-customer">
                <h4>Customer Details</h4>

                <p><strong>Name:</strong> {order.customerName}</p>
                <p><strong>Email:</strong> {order.customerEmail}</p>
                <p><strong>Phone:</strong> {order.phone}</p>
                <p><strong>Address:</strong> {order.deliveryAddress}</p>
              </div>

              <div className="order-products">
                <h4>Ordered Products</h4>

                {order.items?.map((item, index) => (
                  <div
                    className="order-product"
                    key={`${item.productId}-${index}`}
                  >
                    <div className="product-info">
                      {item.image && (
                        <img src={item.image} alt={item.name} />
                      )}

                      <div>
                        <strong>{item.name}</strong>
                        <p>Quantity: {item.quantity}</p>
                      </div>
                    </div>

                    <strong>
                      {formatPrice(item.price * item.quantity)}
                    </strong>
                  </div>
                ))}
              </div>

              <div className="order-payment">
                <p>
                  <strong>Payment:</strong> {order.paymentMethod}
                </p>

                <p>
                  <strong>Payment Status:</strong> {order.paymentStatus}
                </p>

                <h3>
                  Total: {formatPrice(order.total)}
                </h3>
              </div>

              <div className="order-status-control">
                <label>Update Order Status</label>

                <select
                  value={order.status}
                  disabled={updatingOrder === order.id}
                  onChange={(event) =>
                    handleStatusChange(
                      order.id,
                      event.target.value as OrderStatus
                    )
                  }
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>

                {updatingOrder === order.id && (
                  <span>Saving...</span>
                )}
              </div>

            </article>
          ))}

        </div>
      )}

    </section>
  );
}
