/** F6 Equipment Catalog: R16 (Malak). Other members add their own panels later. */
import { useCallback, useEffect, useState } from 'react';
import { api, errorMessage } from '../../api/client';
import AddItemPanel from './AddItemPanel';
import type { CatalogItem } from './types';
import './f6.css';

export default function F6Page() {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      setItems((await api.get<CatalogItem[]>('/catalog')).data);
      setError('');
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  return (
    <main className="f6-page">
      <section className="f6-card">
        <p className="f6-eyebrow">F6 · R16</p>
        <h1>Equipment catalog</h1>
        {error && <p className="f6-error" role="alert">{error}</p>}
        {loading ? (
          <p className="f6-muted" role="status">Loading items…</p>
        ) : (
          <table className="f6-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Take-home</th>
                <th>Safety briefing</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item._id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.canLeaveMakerspace ? 'Yes' : 'In-house only'}</td>
                  <td>{item.requiresSafetyBriefing ? 'Required' : 'No'}</td>
                  <td>{item.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <AddItemPanel onChanged={loadItems} />
    </main>
  );
}