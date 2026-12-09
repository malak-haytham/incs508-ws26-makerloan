/** R17 (Renad): edit an existing catalog item's category, take-home flag and safety flag. */
import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '../../api/client';
import { useToast } from '../../components/ToastContext';
import type { CatalogItem } from './types';

interface Props {
  items: CatalogItem[];
  onChanged: (item: CatalogItem) => void | Promise<void>;
}

export default function EditItemPanel({ items, onChanged }: Props) {
  const { showToast } = useToast();
  const [selectedId, setSelectedId] = useState('');
  const [category, setCategory] = useState('');
  const [canLeaveMakerspace, setCanLeaveMakerspace] = useState(true);
  const [requiresSafetyBriefing, setRequiresSafetyBriefing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setError('');
    const item = items.find((candidate) => candidate._id === id);
    if (item) {
      setCategory(item.category);
      setCanLeaveMakerspace(item.canLeaveMakerspace);
      setRequiresSafetyBriefing(item.requiresSafetyBriefing);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || !selectedId) return;
    setSaving(true);
    setError('');
    try {
      const { data: item } = await api.patch<CatalogItem>(`/catalog/${selectedId}`, {
        category: category.trim(),
        canLeaveMakerspace,
        requiresSafetyBriefing,
      });
      showToast('Item updated.');
      await onChanged(item);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="f6-card" data-req="R17">
      <h2>Edit an item (R17)</h2>
      {error && <p className="f6-error" role="alert">{error}</p>}
      <form className="f6-form" onSubmit={handleSubmit}>
        <label className="f6-label" htmlFor="f6-edit-item">Item</label>
        <select id="f6-edit-item" className="f6-control" value={selectedId} onChange={(e) => handleSelect(e.target.value)} disabled={saving}>
          <option value="">Select an item</option>
          {items.map((item) => (
            <option key={item._id} value={item._id}>{item.name}</option>
          ))}
        </select>

        <label className="f6-label" htmlFor="f6-edit-category">Category</label>
        <input id="f6-edit-category" className="f6-control" value={category} onChange={(e) => setCategory(e.target.value)} required disabled={saving || !selectedId} />

        <label className="f6-label" htmlFor="f6-edit-leave">Can it leave the makerspace?</label>
        <select id="f6-edit-leave" className="f6-control" value={canLeaveMakerspace ? 'yes' : 'no'} onChange={(e) => setCanLeaveMakerspace(e.target.value === 'yes')} disabled={saving || !selectedId}>
          <option value="yes">Take-home</option>
          <option value="no">In-house use only</option>
        </select>

        <label className="f6-check">
          <input type="checkbox" checked={requiresSafetyBriefing} onChange={(e) => setRequiresSafetyBriefing(e.target.checked)} disabled={saving || !selectedId} />
          Requires a safety briefing
        </label>

        <button className="f6-submit" type="submit" disabled={saving || !selectedId}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </form>
    </section>
  );
}