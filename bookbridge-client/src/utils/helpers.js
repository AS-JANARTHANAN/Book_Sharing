// Format currency (Indian Rupees)
export const formatPrice = (price) => {
  if (!price && price !== 0) return '—';
  return `₹${Number(price).toLocaleString('en-IN')}`;
};

// Format date
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
};

// Get image URL
export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return path; // Proxied via Vite to backend
};

// Get condition badge class
export const getConditionClass = (condition) => {
  const map = {
    'New': 'badge-new',
    'Like New': 'badge-like-new',
    'Good': 'badge-good',
    'Fair': 'badge-fair'
  };
  return map[condition] || 'badge-good';
};

// Get listing type badge class
export const getTypeClass = (type) => {
  const map = {
    'sale': 'badge-sale',
    'rent': 'badge-rent',
    'swap': 'badge-swap',
    'both': 'badge-both'
  };
  return map[type] || 'badge-sale';
};

// Get listing type label
export const getTypeLabel = (type) => {
  const map = {
    'sale': 'FOR SALE',
    'rent': 'FOR RENT',
    'swap': 'FOR SWAP',
    'both': 'RENT / SALE'
  };
  return map[type] || type?.toUpperCase();
};

// Get status badge class
export const getStatusClass = (status) => {
  const map = {
    'available': 'badge-available',
    'rented': 'badge-rented',
    'sold': 'badge-sold',
    'swapped': 'badge-swapped'
  };
  return map[status] || 'badge-available';
};

// Truncate text
export const truncate = (str, len = 80) => {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
};

// Time since
export const timeSince = (dateStr) => {
  const now = new Date();
  const past = new Date(dateStr);
  const secs = Math.floor((now - past) / 1000);
  if (secs < 60) return 'Just now';
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`;
  if (secs < 604800) return `${Math.floor(secs / 86400)}d ago`;
  return formatDate(dateStr);
};

// Star renderer
export const renderStars = (score, size = 16) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(i <= Math.round(score) ? '★' : '☆');
  }
  return stars.join('');
};

// Genres list
export const GENRES = [
  'Fiction', 'Non-Fiction', 'Science & Technology', 'Self-Help',
  'Biography', 'History', 'Romance', 'Mystery & Thriller',
  'Fantasy & Sci-Fi', 'Sci-Fi', 'Children', 'Story Book', 'Academic', 'Business',
  'Health & Wellness', 'Religion & Spirituality', 'Arts & Photography',
  'Travel', 'Comics & Graphic Novels', 'Manga', 'Other'
];

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
export const LISTING_TYPES = ['sale', 'rent', 'swap', 'both'];
