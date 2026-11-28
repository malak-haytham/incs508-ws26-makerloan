/**
 * F3 Item Status & Tracking — requirements R07–R09
 * Owner: Member 3
 */
import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

interface EquipmentItem {
  _id: string;
  name: string;
  category: string;
  status: string;
  location: string;
}

export default function F3Page() {
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [currentItem, setCurrentItem] = useState<EquipmentItem | null>(null);
  
  const [newStatus, setNewStatus] = useState<string>('AVAILABLE');
  const [newLocation, setNewLocation] = useState<string>('');
  
  const [message, setMessage] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    // FIXED: Now fetching from our newly created /tracking/all route
    axios.get<EquipmentItem[]>(`${API_BASE}/tracking/all`, { withCredentials: true })
      .then(res => setEquipmentList(res.data))
      .catch(err => {
        console.error("Equipment fetch error:", err);
        setError(`Failed to load equipment list. Status: ${err.response?.status || 'Network Error'}`);
      });
  }, []);

  const handleSelectItem = async (e: ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedId(id);
    setMessage('');
    setError('');
    
    if (!id) {
      setCurrentItem(null);
      return;
    }

    try {
      const res = await axios.get<EquipmentItem>(`${API_BASE}/tracking/${id}`, { withCredentials: true });
      setCurrentItem(res.data);
      setNewStatus(res.data.status);
      setNewLocation(res.data.location);
    } catch (err) {
      setError("Failed to fetch item status.");
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      const res = await axios.patch<EquipmentItem>(
        `${API_BASE}/tracking/${selectedId}`,
        { status: newStatus, location: newLocation },
        { withCredentials: true }
      );
      setMessage('Status updated successfully!');
      setCurrentItem(res.data); 
      
      // Refresh the list
      const listRes = await axios.get<EquipmentItem[]>(`${API_BASE}/tracking/all`, { withCredentials: true });
      setEquipmentList(listRes.data);

    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update status. Check your role.");
    }
  };

  // --- STYLING OBJECTS USING YOUR PALETTE ---
  const styles = {
    container: { backgroundColor: '#E5C9D7', minHeight: '100vh', padding: '40px', fontFamily: 'sans-serif' },
    card: { backgroundColor: '#FFFFFF', padding: '30px', borderRadius: '15px', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 15px rgba(11, 27, 50, 0.1)' },
    title: { color: '#0D1E4C', marginBottom: '10px' },
    text: { color: '#26415E', marginBottom: '20px' },
    label: { display: 'block', color: '#0B1B32', fontWeight: 'bold', marginBottom: '8px' },
    select: { width: '100%', padding: '10px', borderRadius: '8px', border: '2px solid #83A6CE', backgroundColor: '#FFFFFF', color: '#0B1B32', marginBottom: '20px' },
    infoBox: { backgroundColor: '#E5C9D7', padding: '20px', borderRadius: '10px', marginBottom: '20px', borderLeft: '5px solid #C48CB3' },
    infoTitle: { color: '#0D1E4C', marginTop: 0 },
    infoText: { color: '#26415E', margin: '5px 0' },
    statusBadge: { backgroundColor: '#C48CB3', color: '#FFFFFF', padding: '3px 8px', borderRadius: '5px', fontWeight: 'bold' },
    input: { width: '100%', padding: '10px', borderRadius: '8px', border: '2px solid #83A6CE', marginBottom: '20px', boxSizing: 'border-box' as const },
    button: { backgroundColor: '#0D1E4C', color: '#FFFFFF', padding: '12px 20px', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', width: '100%' },
    successMsg: { color: '#0D1E4C', backgroundColor: '#83A6CE', padding: '10px', borderRadius: '5px', marginTop: '15px' },
    errorMsg: { color: '#FFFFFF', backgroundColor: '#C41E3A', padding: '10px', borderRadius: '5px', marginTop: '15px' }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>F3: Item Status & Tracking</h2>
        <p style={styles.text}>View and update the physical location and status of equipment.</p>

        <div>
          <label style={styles.label}>Select Equipment:</label>
          <select style={styles.select} value={selectedId} onChange={handleSelectItem}>
            <option value="">-- Choose an item --</option>
            {equipmentList.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} ({item.category})
              </option>
            ))}
          </select>
        </div>

        {currentItem && (
          <div style={styles.infoBox} data-req="R07">
            <h3 style={styles.infoTitle}>{currentItem.name}</h3>
            <p style={styles.infoText}>
              <strong>Current Status:</strong> <span style={styles.statusBadge}>{currentItem.status}</span>
            </p>
            <p style={styles.infoText}>
              <strong>Current Location:</strong> {currentItem.location}
            </p>
          </div>
        )}

        {currentItem && (
          <form onSubmit={handleUpdate}>
            <h3 style={{ color: '#0D1E4C' }}>Update Item</h3>
            
            <div>
              <label style={styles.label}>New Status:</label>
              <select style={styles.select} value={newStatus} onChange={(e) => setNewStatus(e.target.value)} data-req="R08">
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="RESERVED">RESERVED</option>
                <option value="ON_LOAN">ON_LOAN</option>
                <option value="RETIRED">RETIRED</option>
              </select>
            </div>

            <div>
              <label style={styles.label}>New Location:</label>
              <input 
                type="text" 
                style={styles.input}
                value={newLocation} 
                onChange={(e) => setNewLocation(e.target.value)} 
                required
                data-req="R08"
              />
            </div>

            <button type="submit" style={styles.button} data-req="R08 R09">
              Update Status
            </button>
          </form>
        )}

        {message && <p style={styles.successMsg}>{message}</p>}
        {error && <p style={styles.errorMsg}>{error}</p>}
      </div>
    </div>
  );
}