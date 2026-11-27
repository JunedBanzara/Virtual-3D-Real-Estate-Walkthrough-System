/**
 * Room Catalogue & Admin Room Types Store
 * Bathroom is strictly excluded from all room types and presets.
 */
import { feetToMeters } from '../utils/units.js';

export const DEFAULT_ROOM_CATALOG = [
  {
    id: 'living',
    name: 'Living Room',
    icon: '🛋️',
    category: 'Social',
    defaultWidth: feetToMeters(20),
    defaultLength: feetToMeters(19),
    defaultHeight: 3.2,
    defaultFlooring: 'italian_marble',
    defaultCeilingStyle: 'tray',
    description: 'Spacious family living salon with generous circulation and seating.'
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    icon: '🛏️',
    category: 'Private',
    defaultWidth: feetToMeters(15),
    defaultLength: feetToMeters(15),
    defaultHeight: 3.2,
    defaultFlooring: 'natural_oak_flooring',
    defaultCeilingStyle: 'perimeter_drop',
    description: 'Comfortable primary or secondary bedroom suite with ample wardrobe clearance.'
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    icon: '🍳',
    category: 'Service',
    defaultWidth: feetToMeters(12),
    defaultLength: feetToMeters(11),
    defaultHeight: 3.2,
    defaultFlooring: 'beige_vitrified_tiles',
    defaultCeilingStyle: 'flat',
    description: 'Ergonomic modular kitchen with countertop workflow and appliance bay.'
  },
  {
    id: 'dining',
    name: 'Dining Room',
    icon: '🍽️',
    category: 'Social',
    defaultWidth: feetToMeters(14),
    defaultLength: feetToMeters(12),
    defaultHeight: 3.2,
    defaultFlooring: 'italian_marble',
    defaultCeilingStyle: 'tray',
    description: 'Formal dining space suited for 6-seater or 8-seater dining sets.'
  },
  {
    id: 'study',
    name: 'Study Room',
    icon: '💻',
    category: 'Work',
    defaultWidth: feetToMeters(12),
    defaultLength: feetToMeters(10),
    defaultHeight: 3.2,
    defaultFlooring: 'wooden_flooring',
    defaultCeilingStyle: 'perimeter_drop',
    description: 'Quiet home office and study retreat with natural daylight window.'
  },
  {
    id: 'guest',
    name: 'Guest Room',
    icon: '🪴',
    category: 'Private',
    defaultWidth: feetToMeters(13),
    defaultLength: feetToMeters(12),
    defaultHeight: 3.2,
    defaultFlooring: 'beige_marble',
    defaultCeilingStyle: 'tray',
    description: 'Welcoming guest bedroom suite with lounge seating and storage.'
  },
  {
    id: 'utility',
    name: 'Utility Room',
    icon: '🧺',
    category: 'Service',
    defaultWidth: feetToMeters(9),
    defaultLength: feetToMeters(8),
    defaultHeight: 3.2,
    defaultFlooring: 'grey_vitrified_tiles',
    defaultCeilingStyle: 'flat',
    description: 'Practical utility, storage, and pantry extension space.'
  },
  {
    id: 'foyer',
    name: 'Entrance / Foyer',
    icon: '🚪',
    category: 'Circulation',
    defaultWidth: feetToMeters(8),
    defaultLength: feetToMeters(6),
    defaultHeight: 3.2,
    defaultFlooring: 'italian_marble',
    defaultCeilingStyle: 'flat',
    description: 'Welcoming arrival foyer connecting the main entrance to living spaces.'
  },
  {
    id: 'custom',
    name: 'Custom Room',
    icon: '📐',
    category: 'Flexible',
    defaultWidth: feetToMeters(12),
    defaultLength: feetToMeters(12),
    defaultHeight: 3.2,
    defaultFlooring: 'beige_vitrified_tiles',
    defaultCeilingStyle: 'tray',
    description: 'Configurable multi-purpose architectural room.'
  }
];

const ROOM_TYPES_STORAGE_KEY = 'arch_studio_room_catalog_v1';

export function isDisallowedRoomType(item) {
  if (!item) return true;
  const id = String(item.id || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  return id.includes('bath') || name.includes('bath') || id.includes('toilet') || name.includes('washroom');
}

export function loadRoomCatalogFromStorage() {
  try {
    const saved = localStorage.getItem(ROOM_TYPES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((r) => !isDisallowedRoomType(r));
      }
    }
  } catch (err) {
    console.warn('Could not load room catalog:', err);
  }
  return DEFAULT_ROOM_CATALOG;
}

export function saveRoomCatalogToStorage(list) {
  try {
    const sanitized = (list || []).filter((r) => !isDisallowedRoomType(r));
    localStorage.setItem(ROOM_TYPES_STORAGE_KEY, JSON.stringify(sanitized));
    return true;
  } catch (err) {
    console.error('Failed to save room catalog:', err);
    return false;
  }
}

export function resetRoomCatalogToDefaults() {
  try {
    localStorage.removeItem(ROOM_TYPES_STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_ROOM_CATALOG;
}
