/** F6 Equipment Catalog: R16 (Malak). Other members add their own panels later. */
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../../api/client';
import AddItemPanel from './AddItemPanel';
import EditItemPanel from './EditItemPanel'; // R17 (Renad)
import type { AvailabilitySearchSnapshot, CatalogItem } from './types';
import './f6.css';

const visibilityTargetMs = 5000;
const waitBeforeSearchRetry = (delayMs: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, delayMs));

export default function F6Page() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const visibleItems = items.filter(({ name, category }) => `${name} ${category}`.toLowerCase().includes(search));
  const [retiringId, setRetiringId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [timingEvidence, setTimingEvidence] = useState(
    'R20 target: 5 seconds from catalog save to availability search.',
  );
  const [timingState, setTimingState] = useState<'pending' | 'success' | 'failure'>('pending');

  const loadItems = useCallback(async (changedItem?: CatalogItem) => {
    setLoading(true);
    try {
      setItems((await api.get<CatalogItem[]>('/catalog')).data);
      setError('');

      if (!changedItem) return;
      if (!changedItem.updatedAt) {
        setTimingState('failure');
        setTimingEvidence('R20 could not be verified: the saved item response did not include updatedAt.');
        return;
      }

      const savedAt = Date.parse(changedItem.updatedAt);
      if (!Number.isFinite(savedAt)) {
        setTimingState('failure');
        setTimingEvidence('R20 could not be verified: the saved item has an invalid updatedAt timestamp.');
        return;
      }

      setTimingState('pending');
      setTimingEvidence('Checking the saved catalog change against availability search…');
      const localDeadline = performance.now() + visibilityTargetMs;

      while (true) {
        const { data: search } = await api.get<AvailabilitySearchSnapshot>('/availability');
        const searchItem = search.items.find((item) => item._id === changedItem._id);
        const retired = changedItem.status === 'RETIRED';
        const reflected = retired
          ? !searchItem
          : searchItem?.updatedAt === changedItem.updatedAt;
        const elapsedMs = Date.parse(search.observedAt) - savedAt;

        if (reflected && elapsedMs >= 0 && elapsedMs <= visibilityTargetMs) {
          setTimingState('success');
          setTimingEvidence(
            `R20 verified: availability search reflected this ${retired ? 'retirement' : 'catalog change'} after ${Math.round(elapsedMs)} ms (5-second target).`,
          );
          break;
        }

        if (
          elapsedMs > visibilityTargetMs ||
          performance.now() >= localDeadline
        ) {
          setTimingState('failure');
          setTimingEvidence(
            `R20 not verified: availability search did not reflect this ${retired ? 'retirement' : 'catalog change'} within 5 seconds.`,
          );
          break;
        }

        await waitBeforeSearchRetry(200);
      }
    } catch (requestError) {
      setError(errorMessage(requestError));
      if (changedItem) {
        setTimingState('failure');
        setTimingEvidence(`R20 could not be verified: ${errorMessage(requestError)}`);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  // R18 (Arwa): Retire an item
  const handleRetire = async (id: string) => {
    if (!window.confirm('Are you sure you want to retire this item? It will be hidden from borrowers.')) {
      return;
    }
    
    setRetiringId(id);
    try {
      const response = await api.patch<CatalogItem>(`/catalog/${id}/retire`);
      await loadItems(response.data);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setRetiringId('');
    }
  };

  return (
    <main className="f6-page">
      <header className="workspace-heading">
        <div><h1>Equipment catalog</h1><p>Maintain the inventory shown to borrowers and desk staff.</p></div>
        <a className="f6-submit f6-jump" href="#catalog-add">Add equipment</a>
      </header>
      <section className="f6-card" aria-labelledby="catalog-inventory">
        <div className="f6-toolbar">
          <h2 id="catalog-inventory">Inventory <span aria-live="polite">{search ? `${visibleItems.length} of ${items.length}` : items.length}</span></h2>
          <input className="f6-control" type="search" aria-label="Filter catalog" placeholder="Filter by name or category" value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        {error && <p className="f6-error" role="alert">{error}</p>}
        <p className={`f6-timing ${timingState}`} aria-live="polite" data-req="R20">
          {timingEvidence}
        </p>
        {loading ? (
          <p className="f6-muted" role="status">Loading items…</p>
        ) : (
          <div className="table-scroll" role="region" aria-label="Equipment inventory" tabIndex={0}>
            <table className="f6-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Take-home</th>
                  <th>Safety briefing</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>{item.canLeaveMakerspace ? 'Yes' : 'In-house only'}</td>
                    <td>{item.requiresSafetyBriefing ? 'Required' : 'No'}</td>
                    <td><span className={`f6-status ${item.status}`}>{item.status.toLowerCase().replaceAll('_', ' ')}</span></td>
                    <td>
                      {/* R18 (Arwa): Retire Button */}
                      {item.status === 'ON_LOAN' && <span className="f6-muted">Check in first</span>}
                      {item.status !== 'RETIRED' && item.status !== 'ON_LOAN' && (
                        <button
                          onClick={() => handleRetire(item._id)}
                          type="button"
                          className="f6-retire-btn"
                          data-req="R18"
                          disabled={retiringId !== ''}
                          aria-label={`Retire ${item.name}`}
                        >
                          {retiringId === item._id ? 'Retiring…' : 'Retire'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {visibleItems.length === 0 && <tr><td colSpan={6}>No matching equipment.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="f6-forms">
        <AddItemPanel onChanged={loadItems} />
        <EditItemPanel items={items} onChanged={loadItems} />
      </div>
    </main>
  );
}