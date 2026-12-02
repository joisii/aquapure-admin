
import { useEffect, useState } from 'react';
import {
  collection,
  getDocs,
  Timestamp,
} from 'firebase/firestore';

import { db } from '../../lib/firebase';
import './Dashboard.css';

import OrderManagement from '../orders/OrderManagement';
import ProductManagement from '../products/ProductManagement';
import ServiceManagement from '../services/ServiceManagement';
import DealerManagement from '../dealers/DealerManagement';
import DealerPricingManagement from '../dealers/DealerPricingManagement';

type AdminOrder = {
  id: string;
  customerName: string;
  total: number;
  status: string;
  createdAt?: Timestamp | null;
};

type DashboardProps = {
  adminEmail: string;
  onLogout: () => void;
};

export default function Dashboard({
  adminEmail,
  onLogout,
}: DashboardProps) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeView, setActiveView] = useState<
    | 'dashboard'
    | 'orders'
    | 'products'
    | 'services'
    | 'dealers'
    | 'dealer-pricing'
  >('dashboard');

  useEffect(() => {
    async function fetchOrders() {
      try {
        const snapshot = await getDocs(collection(db, 'orders'));

        const orderData = snapshot.docs.map((orderDoc) => ({
          ...orderDoc.data(),
          id: orderDoc.id,
        })) as AdminOrder[];

        orderData.sort((a, b) => {
          const dateA = a.createdAt?.toMillis() ?? 0;
          const dateB = b.createdAt?.toMillis() ?? 0;
          return dateB - dateA;
        });

        setOrders(orderData);
      } catch (err) {
        console.error('Dashboard error:', err);
        setError('Unable to load orders. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status === 'pending'
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status === 'delivered'
  ).length;

  const totalSales = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const formatDate = (date?: Timestamp | null) => {
    if (!date) return 'Date unavailable';
    return date.toDate().toLocaleDateString('en-IN');
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>AquaPure Admin</h1>
          <p>Welcome back, Administrator</p>
        </div>

        <div className="admin-account">
          <button
            className={activeView === 'dashboard' ? 'active' : ''}
            onClick={() => setActiveView('dashboard')}
          >
            Dashboard
          </button>

          <button
            className={activeView === 'orders' ? 'active' : ''}
            onClick={() => setActiveView('orders')}
          >
            Manage Orders
          </button>

          <button
            className={activeView === 'products' ? 'active' : ''}
            onClick={() => setActiveView('products')}
          >
            Manage Products
          </button>

          <button
            className={activeView === 'services' ? 'active' : ''}
            onClick={() => setActiveView('services')}
          >
            Manage Services
          </button>

          <button
            className={activeView === 'dealers' ? 'active' : ''}
            onClick={() => setActiveView('dealers')}
          >
            Manage Dealers
          </button>

          <button
            className={activeView === 'dealer-pricing' ? 'active' : ''}
            onClick={() => setActiveView('dealer-pricing')}
          >
            Manage Dealer Prices
          </button>

          <span>{adminEmail}</span>

          <button onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {activeView === 'dashboard' ? (
        <main className="dashboard-content">
          <h2>Dashboard Overview</h2>

          <p className="dashboard-description">
            Monitor your AquaPure business activities.
          </p>

          {loading && <p>Loading dashboard data...</p>}

          {error && <p className="dashboard-error">{error}</p>}

          {!loading && !error && (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <span>Total Orders</span>
                  <h2>{totalOrders}</h2>
                </div>

                <div className="stat-card">
                  <span>Pending Orders</span>
                  <h2>{pendingOrders}</h2>
                </div>

                <div className="stat-card">
                  <span>Delivered Orders</span>
                  <h2>{deliveredOrders}</h2>
                </div>

                <div className="stat-card">
                  <span>Total Order Value</span>
                  <h2>{formatPrice(totalSales)}</h2>
                </div>
              </section>

              <section className="recent-orders">
                <h2>Recent Orders</h2>

                {orders.length === 0 ? (
                  <p>No orders have been placed yet.</p>
                ) : (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>

                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr key={order.id}>
                            <td>{order.id.slice(0, 8)}</td>
                            <td>{order.customerName}</td>
                            <td>{formatDate(order.createdAt)}</td>
                            <td>{formatPrice(order.total)}</td>
                            <td>
                              <span className={`status ${order.status}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      ) : activeView === 'orders' ? (
        <OrderManagement />
      ) : activeView === 'products' ? (
        <ProductManagement />
      ) : activeView === 'services' ? (
        <ServiceManagement />
      ) : activeView === 'dealers' ? (
        <DealerManagement />
      ) : (
        <DealerPricingManagement />
      )}
    </div>
  );
}
