/**
 * F1 Availability & Reservations — requirements R01–R03 — Owner: Member 1
 * R01: search by name or category + availability status (BR-01)
 * R02: reserve an item for a future calendar day (borrowers only)
 * R03: search response time shown against the 2-second target
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import RequestError from '../../components/RequestError';
import { useToast } from '../../components/ToastContext';
import './f1.css';

type Availability = 'AVAILABLE' | 'RESERVED' | 'CHECKED_OUT';
interface Item {
  _id: string;
  name: string;
  category: string;
  canLeaveMakerspace: boolean;
  requiresSafetyBriefing: boolean;
  location: string;
  availability: Availability;
}
interface MyReservation {
  _id: string;
  equipment: { _id: string; name: string; category: string } | null;
  reservedFor: string;
  status: 'ACTIVE' | 'CANCELLED' | 'FULFILLED';
}
interface RequestFailure {
  id: string;
  message: string;
  retry: () => Promise<void>;
}

const LABEL: Record<Availability, string> = {
  AVAILABLE: 'Available',
  RESERVED: 'Reserved',
  CHECKED_OUT: 'Checked Out',
};
const BORROWERS = ['STUDENT', 'STAFF', 'LECTURER'];

/** Tomorrow (UTC) as YYYY-MM-DD: the earliest date the backend accepts (R02). */
const tomorrow = () => new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default function F1Page() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canReserve = !!user && BORROWERS.includes(user.role);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [takeHome, setTakeHome] = useState('');
  const [availability, setAvailability] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [tookMs, setTookMs] = useState<number | null>(null);
  const [roundTripMs, setRoundTripMs] = useState<number | null>(null);
  const [reservations, setReservations] = useState<MyReservation[]>([]);
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [reserving, setReserving] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [date, setDate] = useState('');
  const [requestErrors, setRequestErrors] = useState<RequestFailure[]>([]);
  const searchInFlight = useRef(false);
  const actionInFlight = useRef(false);

  const clearRequestError = useCallback((id: string) => {
    setRequestErrors((errors) => errors.filter((failure) => failure.id !== id));
  }, []);

  const reportRequestError = useCallback((id: string, message: string, retry: () => Promise<void>) => {
    setRequestErrors((errors) => [...errors.filter((failure) => failure.id !== id), { id, message, retry }]);
  }, []);

  const runSearch = useCallback(async () => {
    if (searchInFlight.current) return;
    searchInFlight.current = true;
    setSearching(true);
    clearRequestError('search');
    const params: Record<string, string> = {};
    if (search.trim()) params.search = search.trim();
    if (category.trim()) params.category = category.trim();
    if (takeHome) params.canLeaveMakerspace = takeHome;
    if (availability) params.availability = availability;
    const t0 = performance.now();
    try {
      const { data } = await api.get('/availability', { params });
      setRoundTripMs(Math.round(performance.now() - t0));
      setItems(data.items);
      setTookMs(data.tookMs);
    } catch (e) {
      reportRequestError('search', errorMessage(e), async () => { await runSearch(); });
    } finally {
      searchInFlight.current = false;
      setSearching(false);
    }
  }, [search, category, takeHome, availability, clearRequestError, reportRequestError]);

  const loadReservations = useCallback(async () => {
    if (!canReserve) return;
    setReservationsLoading(true);
    try {
      setReservations((await api.get('/reservations/mine')).data);
      clearRequestError('reservations');
    } catch (e) {
      reportRequestError('reservations', errorMessage(e), loadReservations);
    } finally {
      setReservationsLoading(false);
    }
  }, [canReserve, clearRequestError, reportRequestError]);

  useEffect(() => {
    runSearch();
    loadReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reserve = async (equipmentId: string, reservationDate = date) => {
    if (actionInFlight.current || !reservationDate) return;
    actionInFlight.current = true;
    setBusyAction(`reserve:${equipmentId}`);
    clearRequestError(`reserve:${equipmentId}`);
    try {
      await api.post('/reservations', { equipmentId, date: reservationDate });
      showToast('Reservation created.');
      setReserving(null);
      setDate('');
      await Promise.all([runSearch(), loadReservations()]);
    } catch (e) {
      reportRequestError(`reserve:${equipmentId}`, errorMessage(e), async () => { await reserve(equipmentId, reservationDate); });
    } finally {
      actionInFlight.current = false;
      setBusyAction('');
    }
  };

  const cancel = async (id: string) => {
    if (actionInFlight.current) return;
    actionInFlight.current = true;
    setBusyAction(`cancel:${id}`);
    clearRequestError(`cancel:${id}`);
    try {
      await api.patch(`/reservations/${id}/cancel`);
      showToast('Reservation cancelled.');
      await Promise.all([runSearch(), loadReservations()]);
    } catch (e) {
      reportRequestError(`cancel:${id}`, errorMessage(e), async () => { await cancel(id); });
    } finally {
      actionInFlight.current = false;
      setBusyAction('');
    }
  };

  return (
    <section className="f1">
      <header className="workspace-heading"><h1>Availability &amp; reservations</h1></header>
      <p className="f1-lead">
        Search the catalogue, see what is Available, Reserved or Checked Out, and reserve an item for a future day.
      </p>

      <div className="f1-card" data-req="R01">
        <h2 className="f1-card-title">Search equipment</h2>
        <div className="f1-body">
          <form
            className="f1-search"
            onSubmit={(e) => {
              e.preventDefault();
              runSearch();
            }}
          >
            <input placeholder="Item name" value={search} onChange={(e) => setSearch(e.target.value)} />
            <input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
            <select value={takeHome} onChange={(e) => setTakeHome(e.target.value)}>
              <option value="">Take-home and in-house</option>
              <option value="true">Take-home only</option>
              <option value="false">In-house only</option>
            </select>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)}>
              <option value="">Any status</option>
              <option value="AVAILABLE">Available</option>
              <option value="RESERVED">Reserved</option>
              <option value="CHECKED_OUT">Checked Out</option>
            </select>
            <button type="submit" className="f1-btn" disabled={searching}>{searching ? 'Searching…' : 'Search'}</button>
          </form>

          {tookMs !== null && (
            <p className="f1-timing" data-req="R03">
              {items.length} result(s) · server {tookMs} ms · round trip {roundTripMs} ms
              {roundTripMs !== null && (roundTripMs <= 2000 ? ' · within 2 s' : ' · over 2 s')}
            </p>
          )}
          {requestErrors.map((failure) => (
            <RequestError key={failure.id} message={failure.message} onRetry={failure.retry} retrying={searching || reservationsLoading || busyAction !== ''} />
          ))}

          <div className="f1-scroll" role="region" aria-label="Equipment search results" tabIndex={0}>
            <table className="f1-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Use</th>
                  <th>Safety briefing</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((it) => (
                  <tr key={it._id}>
                    <td>{it.name}</td>
                    <td>{it.category}</td>
                    <td>{it.canLeaveMakerspace ? 'Take-home' : 'In-house only'}</td>
                    <td>{it.requiresSafetyBriefing ? 'Required' : '—'}</td>
                    <td>{it.location}</td>
                    <td>
                      <span className={`f1-badge ${it.availability}`}>{LABEL[it.availability]}</span>
                    </td>
                    <td data-req="R02">
                      {canReserve &&
                        it.availability !== 'CHECKED_OUT' &&
                        (reserving === it._id ? (
                          <form className="f1-reserve" onSubmit={(event) => { event.preventDefault(); void reserve(it._id); }}>
                            <input
                              type="date"
                              aria-label="Reservation date"
                              min={tomorrow()}
                              value={date}
                              disabled={busyAction === `reserve:${it._id}`}
                              onChange={(e) => setDate(e.target.value)}
                              required
                            />
                            <button className="f1-btn" type="submit" disabled={!date || busyAction === `reserve:${it._id}`}>
                              {busyAction === `reserve:${it._id}` ? 'Reserving…' : 'Confirm'}
                            </button>
                            <button
                              className="f1-btn secondary"
                              type="button"
                              disabled={busyAction === `reserve:${it._id}`}
                              onClick={() => {
                                setReserving(null);
                                setDate('');
                                clearRequestError(`reserve:${it._id}`);
                              }}
                            >
                              Close
                            </button>
                          </form>
                        ) : (
                          <button
                            className="f1-btn"
                            type="button"
                            disabled={busyAction !== ''}
                            onClick={() => {
                              setReserving(it._id);
                              setDate('');
                            }}
                          >
                            Reserve
                          </button>
                        ))}
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={7} className="f1-muted">No equipment found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {canReserve && (
        <div className="f1-card">
          <h2 className="f1-card-title">My reservations</h2>
          <div className="f1-body">
            <div className="f1-scroll" role="region" aria-label="My reservations" tabIndex={0}>
              <table className="f1-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {reservations.map((r) => (
                    <tr key={r._id}>
                      <td>{r.equipment?.name ?? '(removed item)'}</td>
                      <td>{new Date(r.reservedFor).toISOString().slice(0, 10)}</td>
                      <td>{r.status}</td>
                      <td>
                        {r.status === 'ACTIVE' && (
                          <button className="f1-btn secondary" type="button" disabled={busyAction !== ''} onClick={() => void cancel(r._id)}>
                          {busyAction === `cancel:${r._id}` ? 'Cancelling…' : 'Cancel'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {reservations.length === 0 && (
                    <tr>
                      <td colSpan={4} className="f1-muted">No reservations yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}