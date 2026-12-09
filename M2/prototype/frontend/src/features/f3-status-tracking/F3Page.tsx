/**
 * F3 Item Status & Tracking — requirements R07–R09
 * Owner: Member 3
 */
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../../api/client';
import RequestError from '../../components/RequestError';
import { useToast } from '../../components/ToastContext';
import './f3.css';

interface EquipmentItem {
  _id: string;
  name: string;
  category: string;
  status: string;
  location: string;
}

export default function F3Page() {
  const { showToast } = useToast();
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([]);
  const [includeRetired, setIncludeRetired] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [currentItem, setCurrentItem] = useState<EquipmentItem | null>(null);
  const [newStatus, setNewStatus] = useState('AVAILABLE');
  const [newLocation, setNewLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingItem, setLoadingItem] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const retryAction = useRef<(() => Promise<void>) | null>(null);
  const updateInFlight = useRef(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      setEquipmentList((await api.get<EquipmentItem[]>('/tracking/all', { params: { includeRetired } })).data);
      setError('');
      retryAction.current = null;
    } catch (requestError) {
      setError(errorMessage(requestError));
      retryAction.current = loadList;
    } finally {
      setLoading(false);
    }
  }, [includeRetired]);

  const loadItem = useCallback(async (id: string) => {
    setLoadingItem(true);
    try {
      const { data } = await api.get<EquipmentItem>(`/tracking/${id}`);
      setCurrentItem(data);
      setNewStatus(data.status);
      setNewLocation(data.location);
      setError('');
      retryAction.current = null;
    } catch (requestError) {
      setError(errorMessage(requestError));
      retryAction.current = () => loadItem(id);
    } finally {
      setLoadingItem(false);
    }
  }, []);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  const handleSelectItem = async (id: string) => {
    setSelectedId(id);
    setCurrentItem(null);
    setError('');
    if (id) await loadItem(id);
  };

  const handleUpdate = async (event?: FormEvent, request = { id: selectedId, status: newStatus, location: newLocation }) => {
    event?.preventDefault();
    if (!request.id || updateInFlight.current) return;
    updateInFlight.current = true;
    setUpdating(true);
    setError('');
    try {
      const { data } = await api.patch<EquipmentItem>(`/tracking/${request.id}`, {
        status: request.status,
        location: request.location,
      });
      setCurrentItem(data);
      showToast('Item status updated.');
      await loadList();
    } catch (requestError) {
      setError(errorMessage(requestError));
      retryAction.current = () => handleUpdate(undefined, request);
    } finally {
      updateInFlight.current = false;
      setUpdating(false);
    }
  };

  return (
    <main className="f3-page">
      <section className="f3-card">
        <h1>Item tracking</h1>
        <p className="f3-lead">View and update the physical location and status of equipment.</p>

        {error && <RequestError message={error} onRetry={() => retryAction.current?.()} retrying={loading || loadingItem || updating} />}

        <label className="f3-retired-filter">
          <input type="checkbox" checked={includeRetired} disabled={loading || loadingItem || updating} onChange={(event) => {
            setIncludeRetired(event.target.checked);
            if (!event.target.checked && currentItem?.status === 'RETIRED') {
              setSelectedId('');
              setCurrentItem(null);
            }
          }} />
          Include retired equipment
        </label>
        <label className="f3-label" htmlFor="tracking-item">Select equipment</label>
        <select id="tracking-item" className="f3-control" value={selectedId} onChange={(event) => void handleSelectItem(event.target.value)} disabled={loading || loadingItem || updating}>
          <option value="">{loading ? 'Loading equipment…' : 'Choose an item'}</option>
          {equipmentList.map((item) => <option key={item._id} value={item._id}>{item.name} ({item.category})</option>)}
        </select>

        {loadingItem && <p className="f3-muted" role="status">Loading item details…</p>}
        {currentItem && (
          <>
            <div className="f3-info" data-req="R07">
              <h2>{currentItem.name}</h2>
              <p><strong>Current status:</strong> <span className="f3-badge">{currentItem.status}</span></p>
              <p><strong>Current location:</strong> {currentItem.location}</p>
            </div>

            {currentItem.status !== 'RETIRED' && <form className="f3-form" onSubmit={handleUpdate}>
              <h2>Update item</h2>
              <label className="f3-label" htmlFor="tracking-status">New status</label>
              <select id="tracking-status" className="f3-control" value={newStatus} onChange={(event) => setNewStatus(event.target.value)} data-req="R08" disabled={updating}>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="RESERVED">RESERVED</option>
                <option value="ON_LOAN">ON_LOAN</option>
                <option value="RETIRED">RETIRED</option>
              </select>
              <label className="f3-label" htmlFor="tracking-location">New location</label>
              <input id="tracking-location" className="f3-control" type="text" value={newLocation} onChange={(event) => setNewLocation(event.target.value)} required data-req="R08" disabled={updating} />
              <button className="f3-submit" type="submit" data-req="R08 R09" disabled={updating}>
                {updating ? 'Updating…' : 'Update status'}
              </button>
            </form>}
          </>
        )}
      </section>
    </main>
  );
}
