import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { GENRES, CONDITIONS } from '../utils/helpers';
import Icon from '../components/Icon';

const LISTING_TYPES = [
  { value: 'sale', label: 'For Sale', icon: 'tag', desc: 'Sell your book' },
  { value: 'rent', label: 'For Rent', icon: 'calendar', desc: 'Lend and earn weekly' },
  { value: 'both', label: 'Sale & Rent', icon: 'dollarSign', desc: 'Both options' },
  { value: 'swap', label: 'For Swap', icon: 'refreshCw', desc: 'Trade for another book' }
];

const CreateListing = ({ addToast }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  const [form, setForm] = useState({
    title: '', author: '', genre: '', description: '',
    condition: '', listingType: '', sellPrice: '', rentPricePerWeek: '',
    city: user?.city || '', pincode: user?.pincode || ''
  });
  const [photos, setPhotos] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (editId) {
      setLoadingEdit(true);
      api.get(`/books/${editId}`)
        .then(res => {
          const b = res.data.book;
          setForm({
            title: b.title, author: b.author, genre: b.genre,
            description: b.description, condition: b.condition,
            listingType: b.listingType, sellPrice: b.sellPrice || '',
            rentPricePerWeek: b.rentPricePerWeek || '',
            city: b.location?.city || '', pincode: b.location?.pincode || ''
          });
          if (b.photos?.length) setPreviews(b.photos);
        })
        .finally(() => setLoadingEdit(false));
    }
  }, [user, editId]);

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handlePhotos = (e) => {
    const files = Array.from(e.target.files).slice(0, 3);
    setPhotos(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.listingType) { addToast?.('Select a listing type', 'warning'); return; }
    if (!form.condition) { addToast?.('Select book condition', 'warning'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') formData.append(k, v); });
      photos.forEach(f => formData.append('photos', f));
      if (editId) {
        await api.put(`/books/${editId}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        addToast?.('Listing updated successfully!', 'success');
        navigate(`/listings/${editId}`);
      } else {
        const res = await api.post('/books', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        addToast?.('Book listed successfully!', 'success');
        navigate(`/listings/${res.data.book._id}`);
      }
    } catch (err) {
      addToast?.(err.response?.data?.message || 'Error saving listing', 'error');
    } finally { setLoading(false); }
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px', border: '2px solid #e2e8f0',
    borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: 'Inter, sans-serif', transition: 'border-color 0.2s'
  };
  const labelStyle = { fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 };
  const inputFocus = e => e.target.style.borderColor = '#1e3a5f';
  const inputBlur = e => e.target.style.borderColor = '#e2e8f0';

  if (loadingEdit) return <div style={{ textAlign: 'center', padding: 60 }}>Loading...</div>;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', padding: '32px 20px 60px' }}>
      <div className="max-w-2xl mx-auto">
        <div style={{
          background: 'linear-gradient(135deg, #1e3a5f, #2d5282)',
          borderRadius: 20, padding: '28px 32px', marginBottom: 24, color: 'white'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'rgba(255,255,255,0.1)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={editId ? 'edit' : 'book'} size={22} color="white" />
            </div>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 900 }}>{editId ? 'Edit Listing' : 'List Your Book'}</h1>
              <p style={{ opacity: 0.75, fontSize: 13 }}>{editId ? 'Update your book details' : "Share your book — it's free!"}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Book Information */}
          <div style={{ background: 'white', borderRadius: 16, padding: 24, marginBottom: 16, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
              <Icon name="bookOpen" size={18} color="#1e3a5f" />
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Book Information</h2>
            </div>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={labelStyle}>Book Title *</label>
                <input name="title" required value={form.title} onChange={handleChange}
                  placeholder="e.g. The Alchemist" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
              <div>
                <label style={labelStyle}>Author *</label>
                <input name="author" required value={form.author} onChange={handleChange}
                  placeholder="e.g. Paulo Coelho" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={labelStyle}>Genre *</label>
                  <select name="genre" required value={form.genre} onChange={handleChange}
                    style={{ ...inputStyle, background: 'white' }}>
                    <option value="">Select genre...</option>
                    {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Condition *</label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {CONDITIONS.map(c => (
                      <button key={c} type="button" onClick={() => setForm(prev => ({ ...prev, condition: c }))}
                        style={{
                          padding: '8px 10px', border: '2px solid',
                          borderColor: form.condition === c ? '#1e3a5f' : '#e2e8f0',
                          borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                          background: form.condition === c ? '#1e3a5f' : 'white',
                          color: form.condition === c ? 'white' : '#64748b'
                        }}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Description</label>
                <textarea name="description" value={form.description} onChange={handleChange}
                  placeholder="Tell buyers about the book — edition, notes, why you're selling..."
                  rows={4} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }}
                  onFocus={inputFocus} onBlur={inputBlur} />
              </div>
            </div>
          </div>

          {/* Listing Type & Pricing */}
          <div style={{ background: 'white', borderRadius: 16, padding: 24, marginBottom: 16, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Icon name="tag" size={18} color="#1e3a5f" />
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Listing Type & Pricing</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
              {LISTING_TYPES.map(lt => (
                <button key={lt.value} type="button"
                  onClick={() => setForm(prev => ({ ...prev, listingType: lt.value }))}
                  style={{
                    padding: '14px 12px', border: '2px solid',
                    borderColor: form.listingType === lt.value ? '#1e3a5f' : '#e2e8f0',
                    borderRadius: 12, cursor: 'pointer', textAlign: 'left',
                    background: form.listingType === lt.value ? 'linear-gradient(135deg, #1e3a5f, #2d5282)' : 'white',
                    color: form.listingType === lt.value ? 'white' : '#374151'
                  }}>
                  <div style={{ marginBottom: 4 }}>
                    <Icon name={lt.icon} size={20} color={form.listingType === lt.value ? 'white' : '#1e3a5f'} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{lt.label}</div>
                  <div style={{ fontSize: 11, opacity: 0.7 }}>{lt.desc}</div>
                </button>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {(form.listingType === 'sale' || form.listingType === 'both') && (
                <div>
                  <label style={labelStyle}>Sell Price (₹) *</label>
                  <input name="sellPrice" type="number" min="0" value={form.sellPrice}
                    onChange={handleChange} placeholder="e.g. 150" style={inputStyle}
                    onFocus={inputFocus} onBlur={inputBlur} />
                </div>
              )}
              {(form.listingType === 'rent' || form.listingType === 'both') && (
                <div>
                  <label style={labelStyle}>Rent per Week (₹) *</label>
                  <input name="rentPricePerWeek" type="number" min="0" value={form.rentPricePerWeek}
                    onChange={handleChange} placeholder="e.g. 40" style={inputStyle}
                    onFocus={inputFocus} onBlur={inputBlur} />
                </div>
              )}
            </div>
          </div>

          {/* Location */}
          <div style={{ background: 'white', borderRadius: 16, padding: 24, marginBottom: 16, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <Icon name="mapPin" size={18} color="#1e3a5f" />
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Location</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={labelStyle}>City</label>
                <input name="city" value={form.city} onChange={handleChange}
                  placeholder="e.g. Mumbai" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
              <div>
                <label style={labelStyle}>Pincode</label>
                <input name="pincode" value={form.pincode} onChange={handleChange}
                  placeholder="e.g. 400001" style={inputStyle} onFocus={inputFocus} onBlur={inputBlur} />
              </div>
            </div>
          </div>

          {/* Photos */}
          <div style={{ background: 'white', borderRadius: 16, padding: 24, marginBottom: 24, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Icon name="camera" size={18} color="#1e3a5f" />
              <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Photos (up to 3)</h2>
            </div>
            <p style={{ fontSize: 13, color: '#94a3b8', marginBottom: 16 }}>Good photos increase chances of selling!</p>
            <label htmlFor="book-photos" style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              border: '2px dashed #cbd5e1', borderRadius: 12, padding: 24, cursor: 'pointer',
              background: '#f8fafc', gap: 8
            }}>
              <Icon name="upload" size={32} color="#94a3b8" />
              <span style={{ fontWeight: 600, color: '#374151', fontSize: 14 }}>Click to upload photos</span>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>JPEG, PNG up to 5MB each</span>
              <input id="book-photos" type="file" multiple accept="image/*" onChange={handlePhotos} style={{ display: 'none' }} />
            </label>
            {previews.length > 0 && (
              <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                {previews.map((src, i) => (
                  <div key={i} style={{ width: 100, height: 100, borderRadius: 10, overflow: 'hidden', border: '2px solid #e2e8f0' }}>
                    <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} style={{
            width: '100%', background: loading ? '#94a3b8' : 'linear-gradient(135deg, #1e3a5f, #2d5282)',
            color: 'white', border: 'none', padding: '16px', borderRadius: 12,
            fontSize: 16, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'Inter, sans-serif', boxShadow: '0 4px 20px rgba(30,58,95,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10
          }}>
            {loading ? (
              <><div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Saving...</>
            ) : editId ? (
              <><Icon name="check" size={18} color="white" /> Update Listing</>
            ) : (
              <><Icon name="arrowRight" size={18} color="white" /> List My Book</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateListing;
