
import { useEffect, useState } from 'react';
import type { DealerApplication } from '../../services/dealerAdmin';

import {
  getDealerApplications,
  approveDealer,
  rejectDealer,
} from '../../services/dealerAdmin';

import './DealerManagement.css';

export default function DealerManagement() {
  const [applications, setApplications] = useState<DealerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingUid, setProcessingUid] = useState('');
  const [error, setError] = useState('');

  async function loadApplications() {
    try {
      setLoading(true);
      setError('');

      const data = await getDealerApplications();
      data.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() ?? 0;
        const dateB = b.createdAt?.toMillis?.() ?? 0;
        return dateB - dateA;
      });

      setApplications(data);
    } catch (err) {
      console.error('Dealer applications error:', err);
      setError('Unable to load Dealer applications.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, []);

  async function handleApprove(uid: string) {
    const confirmed = window.confirm(
      'Are you sure you want to approve this Dealer?'
    );

    if (!confirmed) return;

    try {
      setProcessingUid(uid);

      await approveDealer(uid);
      await loadApplications();

      window.alert('Dealer approved successfully!');
    } catch (err) {
      console.error('Dealer approval error:', err);
      window.alert('Unable to approve Dealer. Check Firestore permissions.');
    } finally {
      setProcessingUid('');
    }
  }

  async function handleReject(uid: string) {
    const confirmed = window.confirm(
      'Are you sure you want to reject this application?'
    );

    if (!confirmed) return;

    try {
      setProcessingUid(uid);

      await rejectDealer(uid);
      await loadApplications();

      window.alert('Dealer application rejected.');
    } catch (err) {
      console.error('Dealer rejection error:', err);
      window.alert('Unable to reject application. Check Firestore permissions.');
    } finally {
      setProcessingUid('');
    }
  }

  const pendingApplications = applications.filter(
    (application) => application.status === 'pending'
  );

  const approvedApplications = applications.filter(
    (application) => application.status === 'approved'
  );

  const rejectedApplications = applications.filter(
    (application) => application.status === 'rejected'
  );

  return (
    <main className="dealer-management">
      <div className="dealer-heading">
        <div>
          <h2>Dealer Management</h2>
          <p>Review and manage Dealer applications.</p>
        </div>

        <button
          className="dealer-refresh"
          onClick={loadApplications}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      <section className="dealer-stats">
        <div>
          <span>Pending Applications</span>
          <h3>{pendingApplications.length}</h3>
        </div>

        <div>
          <span>Approved Dealers</span>
          <h3>{approvedApplications.length}</h3>
        </div>

        <div>
          <span>Rejected Applications</span>
          <h3>{rejectedApplications.length}</h3>
        </div>
      </section>

      {loading && <p>Loading Dealer applications...</p>}

      {error && <p className="dealer-error">{error}</p>}

      {!loading && !error && (
        <section className="dealer-table-section">
          <h3>All Applications</h3>

          {applications.length === 0 ? (
            <p>No Dealer applications found.</p>
          ) : (
            <div className="dealer-table-wrapper">
              <table className="dealer-table">
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Business</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => (
                    <tr key={application.uid}>
                      <td>{application.name}</td>
                      <td>{application.businessName}</td>
                      <td>{application.email}</td>
                      <td>{application.phone}</td>

                      <td>
                        <span className={`dealer-status ${application.status}`}>
                          {application.status}
                        </span>
                      </td>

                      <td>
                        {application.status === 'pending' ? (
                          <div className="dealer-actions">
                            <button
                              className="dealer-approve"
                              disabled={processingUid === application.uid}
                              onClick={() => handleApprove(application.uid)}
                            >
                              {processingUid === application.uid
                                ? 'Please wait...'
                                : 'Approve'}
                            </button>

                            <button
                              className="dealer-reject"
                              disabled={processingUid === application.uid}
                              onClick={() => handleReject(application.uid)}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="dealer-no-action">No action</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
