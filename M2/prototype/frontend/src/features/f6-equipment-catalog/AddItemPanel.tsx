/** R16 (Malak): add an item to the catalog. */
import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '../../api/client';
import { useToast } from '../../components/ToastContext';
import type { CatalogItem } from './types';

interface Props {
  onChanged: (item: CatalogItem) => void | Promise<void>;
}

export default function AddItemPanel({ onChanged }: Props) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [canLeaveMakerspace, setCanLeaveMakerspace] = useState(true);
  const [requiresSafetyBriefing, setRequiresSafetyBriefing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      const { data: item } = await api.post<CatalogItem>('/catalog', {
        name: name.trim(),
        category: category.trim(),
        canLeaveMakerspace,
        requiresSafetyBriefing,
      });
      showToast('Item added.');
      setName('');
      setCategory('');
      setCanLeaveMakerspace(true);
      setRequiresSafetyBriefing(false);
      await onChanged(item);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="f6-card" id="catalog-add" data-req="R16">
      <h2>Add equipment</h2>
      {error && <p className="f6-error" role="alert">{error}</p>}
      <form className="f6-form" onSubmit={handleSubmit}>
        <label className="f6-label" htmlFor="f6-add-name">Name</label>
        <input id="f6-add-name" className="f6-control" value={name} onChange={(e) => setName(e.target.value)} required disabled={saving} />

        <label className="f6-label" htmlFor="f6-add-category">Category</label>
        <input id="f6-add-category" className="f6-control" value={category} onChange={(e) => setCategory(e.target.value)} required disabled={saving} />

        <label className="f6-label" htmlFor="f6-add-leave">Can it leave the makerspace?</label>
        <select id="f6-add-leave" className="f6-control" value={canLeaveMakerspace ? 'yes' : 'no'} onChange={(e) => setCanLeaveMakerspace(e.target.value === 'yes')} disabled={saving}>
          <option value="yes">Take-home</option>
          <option value="no">In-house use only</option>
        </select>

        <label className="f6-check">
          <input type="checkbox" checked={requiresSafetyBriefing} onChange={(e) => setRequiresSafetyBriefing(e.target.checked)} disabled={saving} />
          Requires a safety briefing
        </label>

        <button className="f6-submit" type="submit" disabled={saving}>
          {saving ? 'Adding…' : 'Add item'}
        </button>
      </form>
    </section>
  );
}