
import { useEffect, useState } from 'react';
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';

import { db } from '../../lib/firebase';
import './ServiceManagement.css';

type ServiceRequest = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerId: string;
  phone: string;
  serviceType: string;
  productModel: string;
  address: string;
  preferredDate: string;
  description: string;
  status: string;
  createdAt?: Timestamp | null;
};

const statuses = [
  'pending',
  'confirmed',
  'in-progress',
  'completed',
  'rejected',
];

export default function ServiceManagement() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const requestsQuery = query(
      collection(db, 'serviceBookings'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      requestsQuery,
      (snapshot) => {
        const data = snapshot.docs.map((item) => ({
          ...item.data(),
          id: item.id,
        })) as ServiceRequest[];

        setRequests(data);
        setLoading(false);
        setError('');
      },
      (err) => {
        console.error('Service requests error:', err);
        setError('Unable to load service requests.');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const handleStatusChange = async (
    requestId: string,
    newStatus: string
  ) => {
    try {
      await updateDoc(doc(db, 'serviceBookings', requestId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Status update error:', err);
      alert('Unable to update the service request. Please try again.');
    }
  };

  const formatDate = (date?: Timestamp | null) => {
    if (!date) return 'Not available';
    return date.toDate().toLocaleDateString('en-IN');
  };

  return (
    <main className="services-page">
      <div className="services-heading">
        <div>
          <h2>Service Management</h2>
          <p>View customer requests and manage service status.</p>
        </div>

        <div className="services-count">
          Total Requests: <strong>{requests.length}</strong>
        </div>
      </div>

      {loading && <p>Loading service requests...</p>}
      {error && <p className="services-error">{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <div className="services-empty">
          No service requests have been submitted yet.
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div className="services-list">
          {requests.map((request) => (
            <article className="service-card" key={request.id}>
              <div className="service-card-heading">
                <div>
                  <h3>{request.serviceType}</h3>
                  <span className="service-id">
                    Request ID: {request.id.slice(0, 8)}
                  </span>
                </div>

                <span className={`service-status ${request.status}`}>
                  {request.status}
                </span>
              </div>

              <div className="service-details">
                <div>
                  <strong>Customer</strong>
                  <p>{request.customerName}</p>
                  <p>{request.customerEmail}</p>
                </div>

                <div>
                  <strong>Contact</strong>
                  <p>{request.phone}</p>
                </div>

                <div>
                  <strong>Product / Model</strong>
                  <p>{request.productModel}</p>
                </div>

                <div>
                  <strong>Preferred Date</strong>
                  <p>{request.preferredDate}</p>
                </div>

                <div>
                  <strong>Submitted</strong>
                  <p>{formatDate(request.createdAt)}</p>
                </div>

                <div>
                  <strong>Service Address</strong>
                  <p>{request.address}</p>
                </div>
              </div>

              <div className="service-description">
                <strong>Problem Description</strong>
                <p>{request.description}</p>
              </div>

              <div className="service-update">
                <label htmlFor={`status-${request.id}`}>
                  Update Status
                </label>

                <select
                  id={`status-${request.id}`}
                  value={request.status}
                  onChange={(event) =>
                    handleStatusChange(request.id, event.target.value)
                  }
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
