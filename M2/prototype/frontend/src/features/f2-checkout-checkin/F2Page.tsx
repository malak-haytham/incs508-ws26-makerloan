import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorMessage } from '../../api/client';
import RequestError from '../../components/RequestError';
import { useToast } from '../../components/ToastContext';
import './f2.css';

type Condition = 'GOOD' | 'DAMAGED' | 'MISSING_PARTS';
interface Borrower { _id: string; fullName: string; email: string; safetyCertified: boolean }
interface EquipmentOption { _id: string; name: string; category: string; status: string; requiresSafetyBriefing: boolean }
interface ActiveLoan {
  _id: string;
  dueDate: string;
  status: 'ACTIVE' | 'OVERDUE';
  equipment: { _id: string; name: string; category: string };
  borrower: { _id: string; fullName: string; email: string };
}
interface CheckoutRequest { equipmentId: string; borrowerId: string; dueDate: string }
interface CheckinRequest { loan: ActiveLoan; condition: Condition; notes: string }
const CONDITION_LABELS: Record<Condition, string> = {
  GOOD: 'Good',
  DAMAGED: 'Damaged',
  MISSING_PARTS: 'Missing parts',
};

const tomorrow = () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default function F2Page() {
  const { showToast } = useToast();
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [items, setItems] = useState<EquipmentOption[]>([]);
  const [loans, setLoans] = useState<ActiveLoan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const retryAction = useRef<(() => Promise<void>) | null>(null);

  const [borrowerId, setBorrowerId] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [dueDate, setDueDate] = useState(tomorrow());
  const [checkingOut, setCheckingOut] = useState(false);

  const [returning, setReturning] = useState<ActiveLoan | null>(null);
  const [condition, setCondition] = useState<Condition>('GOOD');
  const [notes, setNotes] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);
  const checkoutInFlight = useRef(false);
  const checkinInFlight = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [b, e, l] = await Promise.all([
        api.get<Borrower[]>('/loans/borrowers'),
        api.get<EquipmentOption[]>('/loans/available-equipment'),
        api.get<ActiveLoan[]>('/loans/active'),
      ]);
      setBorrowers(b.data);
      setItems(e.data);
      setLoans(l.data);
      setLoadError('');
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function submitCheckout(ev?: FormEvent, request: CheckoutRequest = { equipmentId, borrowerId, dueDate }) {
    ev?.preventDefault();
    if (checkoutInFlight.current) return;
    checkoutInFlight.current = true;
    setActionError('');
    setCheckingOut(true);
    try {
      await api.post('/loans/checkout', request);
      showToast('Item checked out. The loan is now active.');
      retryAction.current = null;
      setEquipmentId('');
      setBorrowerId('');
      setDueDate(tomorrow());
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
      retryAction.current = () => submitCheckout(undefined, request);
    } finally {
      setCheckingOut(false);
      checkoutInFlight.current = false;
    }
  }

  function startCheckin(loan: ActiveLoan) {
    setActionError('');
    setReturning(loan);
    setCondition('GOOD');
    setNotes('');
  }

  async function submitCheckin(ev?: FormEvent, request?: CheckinRequest) {
    ev?.preventDefault();
    const submittedRequest = request ?? (returning ? { loan: returning, condition, notes: notes.trim() } : null);
    if (!submittedRequest) return;
    if (checkinInFlight.current) return;
    checkinInFlight.current = true;
    setActionError('');
    setCheckingIn(true);
    try {
      await api.post(`/loans/${submittedRequest.loan._id}/checkin`, {
        condition: submittedRequest.condition,
        conditionNotes: submittedRequest.notes || undefined,
      });
      showToast(`${submittedRequest.loan.equipment.name} returned and recorded as ${CONDITION_LABELS[submittedRequest.condition].toLowerCase()}.`);
      retryAction.current = null;
      setReturning(null);
      await load();
    } catch (err) {
      setActionError(errorMessage(err));
      retryAction.current = () => submitCheckin(undefined, submittedRequest);
    } finally {
      setCheckingIn(false);
      checkinInFlight.current = false;
    }
  }

  return (
    <section className="f2">
      <header className="workspace-heading"><div><h1>Loan desk</h1><p>Issue equipment and record returns.</p></div></header>

      {loadError && (
        <RequestError message={loadError} onRetry={load} retrying={loading} />
      )}
      {actionError && <RequestError message={actionError} onRetry={() => retryAction.current?.()} retrying={checkingOut || checkingIn} />}

      <div className="f2-card" data-req="R04">
        <h3>Check out an item</h3>
        <div className="f2-body">
          <form className="f2-form" onSubmit={submitCheckout}>
            <div className="f2-field">
              <label htmlFor="checkout-borrower">Borrower</label>
              <select id="checkout-borrower" value={borrowerId} onChange={(e) => setBorrowerId(e.target.value)} required disabled={loading || checkingOut}>
                <option value="">Select a borrower</option>
                {borrowers.map((b) => (
                  <option key={b._id} value={b._id}>{b.fullName} ({b.email})</option>
                ))}
              </select>
            </div>
            <div className="f2-field">
              <label htmlFor="checkout-item">Item</label>
              <select id="checkout-item" value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)} required disabled={loading || checkingOut}>
                <option value="">Select an item</option>
                {items.map((i) => (
                  <option key={i._id} value={i._id}>
                    {i.name} ({i.category}){i.requiresSafetyBriefing ? ' - safety briefing required' : ''}{i.status === 'RESERVED' ? ' - reserved' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="f2-field">
              <label htmlFor="checkout-due">Due date</label>
              <input id="checkout-due" type="date" value={dueDate} min={tomorrow()} onChange={(e) => setDueDate(e.target.value)} required disabled={checkingOut} />
            </div>
            <div className="f2-actions">
              <button className="f2-btn" type="submit" disabled={checkingOut || loading}>
                {checkingOut ? 'Checking out...' : 'Check out'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {returning && (
        <div className="f2-card" data-req="R05">
          <h3>Check in: {returning.equipment.name}</h3>
          <div className="f2-body">
            <p className="f2-muted">Borrowed by {returning.borrower.fullName}</p>
            <form className="f2-form" onSubmit={submitCheckin}>
              <div className="f2-field">
                <label htmlFor="checkin-condition">Condition on return</label>
                <select id="checkin-condition" value={condition} onChange={(e) => setCondition(e.target.value as Condition)} disabled={checkingIn}>
                  {(Object.keys(CONDITION_LABELS) as Condition[]).map((c) => (
                    <option key={c} value={c}>{CONDITION_LABELS[c]}</option>
                  ))}
                </select>
              </div>
              <div className="f2-field">
                <label htmlFor="checkin-notes">Notes (optional)</label>
                <textarea id="checkin-notes" rows={3} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. cracked USB cable" disabled={checkingIn} />
              </div>
              <div className="f2-actions">
                <button className="f2-btn" type="submit" disabled={checkingIn}>
                  {checkingIn ? 'Saving...' : 'Confirm return'}
                </button>
                <button className="f2-btn secondary" type="button" onClick={() => setReturning(null)} disabled={checkingIn}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="f2-card" data-req="R06">
        <h3>Items currently out</h3>
        <div className="f2-body">
          {loading ? (
            <p className="f2-muted">Loading...</p>
          ) : loans.length === 0 ? (
            <p className="f2-muted">No items are out right now.</p>
          ) : (
            <div className="table-scroll" role="region" aria-label="Active loans" tabIndex={0}>
            <table className="f2-table">
              <thead>
                <tr><th>Item</th><th>Borrower</th><th>Due</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l._id}>
                    <td>{l.equipment.name}</td>
                    <td>{l.borrower.fullName}</td>
                    <td>{new Date(l.dueDate).toLocaleDateString()}</td>
                    <td><span className={`f2-badge ${l.status}`}>{l.status}</span></td>
                    <td><button className="f2-btn secondary" type="button" onClick={() => startCheckin(l)} disabled={checkingIn}>Check in</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}