/**
 * Room Themes & Styles Engine + Admin Theme Store
 * Three signature interior design themes:
 *   A. Modern Contemporary
 *   B. Indo-Classic
 *   C. Traditional
 *
 * Each theme defines reusable room-type presets (flooring, wall finishes, ceiling,
 * lighting, colour palette, and parametric furniture arrangements) so every room
 * can be transformed independently with one click while keeping every object editable.
 */

export const DEFAULT_THEMES = [
  {
    id: 'modern_contemporary',
    name: 'Modern Contemporary',
    badge: 'Minimalist & Clean',
    tagline: 'Neutral ivory & greige palette, sleek silhouettes, fluted oak & Italian marble',
    palette: ['#F5F2EB', '#E4E0D8', '#B38052', '#2C323B', '#D4AF5A'],
    materials: {
      wood: 'natural_oak',
      fabric: 'beige_linen',
      countertop: 'calacatta_marble',
      metal: 'brushed_gold'
    },
    roomPresets: {
      living: {
        flooring: 'italian_marble',
        wallFinishes: {
          north: { color: '#f5f2eb', material: 'venetian_plaster' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#b38052', material: 'fluted_wood_panel' },
          west: { color: '#e4e0d8', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.24,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: true
        },
        furniture: [
          { productId: 'sofa_sectional', rx: -0.26, rz: -0.06, rotY: Math.PI / 2 },
          { productId: 'coffee_table', rx: -0.05, rz: -0.06, rotY: Math.PI / 2 },
          { productId: 'persian_area_rug', rx: -0.08, rz: -0.06, rotY: Math.PI / 2 },
          { productId: 'armchair', rx: 0.1, rz: 0.14, rotY: -Math.PI * 0.75 },
          { productId: 'tv_unit', rx: 0.42, rz: -0.2, rotY: -Math.PI / 2 },
          { productId: 'bookshelf_living', rx: -0.28, rz: -0.43, rotY: 0 },
          { productId: 'floor_lamp_arc', rx: -0.4, rz: 0.22, rotY: Math.PI * 0.35 },
          { productId: 'fiddle_leaf_plant', rx: -0.42, rz: -0.4, rotY: 0 },
          { productId: 'abstract_canvas_art', rx: -0.47, rz: -0.05, rotY: Math.PI / 2 },
          { productId: 'ceiling_light', rx: 0, rz: 0, rotY: 0 }
        ]
      },
      bedroom: {
        flooring: 'natural_oak_flooring',
        wallFinishes: {
          north: { color: '#b38052', material: 'fluted_wood_panel' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#ede8df', material: 'matte' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'perimeter_drop',
          dropHeight: 0.22,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'bed_king', rx: 0, rz: -0.25, rotY: 0 },
          { productId: 'bedside_table', rx: -0.28, rz: -0.39, rotY: 0 },
          { productId: 'bedside_table', rx: 0.28, rz: -0.39, rotY: 0 },
          { productId: 'sliding_wardrobe', rx: -0.4, rz: -0.1, rotY: Math.PI / 2 },
          { productId: 'dressing_table', rx: 0.3, rz: 0.38, rotY: Math.PI },
          { productId: 'bedroom_chair', rx: -0.25, rz: 0.32, rotY: Math.PI * 0.25 }
        ]
      },
      kitchen: {
        flooring: 'beige_vitrified_tiles',
        wallFinishes: {
          north: { color: '#f5f2eb', material: 'matte' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#e4e0d8', material: 'textured' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'flat',
          dropHeight: 0.18,
          color: '#ffffff',
          coveLights: false,
          recessedSpots: true,
          spotCount: 6,
          centralFixture: false
        },
        furniture: [
          { productId: 'modular_kitchen_cabinets', rx: -0.38, rz: 0.02, rotY: Math.PI / 2 },
          { productId: 'base_cabinets', rx: 0.02, rz: -0.38, rotY: 0 },
          { productId: 'kitchen_chimney', rx: 0.02, rz: -0.39, rotY: 0 },
          { productId: 'refrigerator', rx: 0.36, rz: -0.35, rotY: 0 },
          { productId: 'built_in_oven', rx: 0.36, rz: 0.34, rotY: -Math.PI / 2 }
        ]
      },
      dining: {
        flooring: 'statuario_marble',
        wallFinishes: {
          north: { color: '#f5f2eb', material: 'venetian_plaster' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#b38052', material: 'fluted_wood_panel' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.22,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'dining_table_6', rx: 0, rz: 0, rotY: 0 },
          { productId: 'dining_chair', rx: -0.14, rz: 0.2, rotY: Math.PI },
          { productId: 'dining_chair', rx: 0.14, rz: 0.2, rotY: Math.PI },
          { productId: 'dining_chair', rx: -0.14, rz: -0.2, rotY: 0 },
          { productId: 'dining_chair', rx: 0.14, rz: -0.2, rotY: 0 },
          { productId: 'crockery_cabinet', rx: 0.38, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'pendant_light_cluster', rx: 0, rz: 0, rotY: 0, y: 1.55 }
        ]
      },
      study: {
        flooring: 'natural_oak_flooring',
        wallFinishes: {
          north: { color: '#e4e0d8', material: 'matte' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#b38052', material: 'fluted_wood_panel' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'perimeter_drop',
          dropHeight: 0.2,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'study_desk', rx: 0, rz: -0.12, rotY: 0 },
          { productId: 'office_chair', rx: 0, rz: 0.14, rotY: Math.PI },
          { productId: 'bookshelf_office', rx: 0.36, rz: -0.1, rotY: -Math.PI / 2 },
          { productId: 'potted_monstera', rx: -0.36, rz: -0.34, rotY: 0 }
        ]
      },
      guest: {
        flooring: 'natural_oak_flooring',
        wallFinishes: {
          north: { color: '#ede8df', material: 'wallpaper' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#f5f2eb', material: 'matte' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.2,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'bed_queen', rx: 0, rz: -0.22, rotY: 0 },
          { productId: 'bedside_table', rx: -0.28, rz: -0.35, rotY: 0 },
          { productId: 'wardrobe_3door', rx: -0.38, rz: 0.12, rotY: Math.PI / 2 },
          { productId: 'bedroom_study_table', rx: 0.28, rz: 0.32, rotY: Math.PI },
          { productId: 'bedroom_chair', rx: 0.28, rz: 0.12, rotY: 0 }
        ]
      },
      utility: {
        flooring: 'grey_vitrified_tiles',
        wallFinishes: {
          north: { color: '#f1f5f9', material: 'matte' },
          south: { color: '#f1f5f9', material: 'matte' },
          east: { color: '#e2e8f0', material: 'matte' },
          west: { color: '#e2e8f0', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'flat',
          dropHeight: 0.16,
          color: '#ffffff',
          coveLights: false,
          recessedSpots: true,
          spotCount: 4,
          centralFixture: false
        },
        furniture: [
          { productId: 'base_cabinets', rx: -0.22, rz: -0.34, rotY: 0 },
          { productId: 'tall_storage_kitchen', rx: 0.34, rz: -0.34, rotY: 0 }
        ]
      },
      foyer: {
        flooring: 'italian_marble',
        wallFinishes: {
          north: { color: '#f5f2eb', material: 'matte' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#b38052', material: 'fluted_wood_panel' },
          west: { color: '#f5f2eb', material: 'venetian_plaster' }
        },
        falseCeiling: {
          enabled: true,
          style: 'flat',
          dropHeight: 0.18,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 2,
          centralFixture: true
        },
        furniture: [
          { productId: 'console_table_foyer', rx: 0.36, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'mirror_foyer', rx: 0.45, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'potted_monstera', rx: -0.34, rz: 0.28, rotY: 0 }
        ]
      },
      custom: {
        flooring: 'italian_marble',
        wallFinishes: {
          north: { color: '#f5f2eb', material: 'venetian_plaster' },
          south: { color: '#f5f2eb', material: 'matte' },
          east: { color: '#e4e0d8', material: 'matte' },
          west: { color: '#f5f2eb', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.22,
          color: '#faf8f5',
          coveLights: true,
          coveLightColor: '#ffebc2',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'loveseat', rx: -0.2, rz: 0, rotY: Math.PI / 2 },
          { productId: 'side_table', rx: 0.05, rz: 0.2, rotY: 0 },
          { productId: 'potted_monstera', rx: 0.32, rz: -0.32, rotY: 0 }
        ]
      }
    }
  },

  {
    id: 'indo_classic',
    name: 'Indo-Classic',
    badge: 'Heritage & Brass',
    tagline: 'Sophisticated Indian architectural influences, warm marble, teak panels & brass accents',
    palette: ['#F3E9DC', '#D6C7B2', '#9B6434', '#235954', '#D4AF5A'],
    materials: {
      wood: 'teak',
      fabric: 'velvet',
      countertop: 'calacatta_marble',
      metal: 'brushed_gold'
    },
    roomPresets: {
      living: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#ede8df', material: 'venetian_plaster' },
          south: { color: '#ede8df', material: 'wallpaper' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#d6c7b2', material: 'textured' }
        },
        falseCeiling: {
          enabled: true,
          style: 'stepped',
          dropHeight: 0.28,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 8,
          centralFixture: true
        },
        furniture: [
          { productId: 'sofa_3seater', rx: -0.24, rz: -0.06, rotY: Math.PI / 2 },
          { productId: 'loveseat', rx: -0.02, rz: -0.32, rotY: 0 },
          { productId: 'coffee_table', rx: -0.02, rz: -0.06, rotY: Math.PI / 2 },
          { productId: 'persian_area_rug', rx: -0.04, rz: -0.08, rotY: Math.PI / 2 },
          { productId: 'armchair', rx: 0.14, rz: 0.15, rotY: -Math.PI * 0.78 },
          { productId: 'tv_unit', rx: 0.42, rz: -0.18, rotY: -Math.PI / 2 },
          { productId: 'floor_lamp_arc', rx: -0.38, rz: 0.22, rotY: Math.PI * 0.35 },
          { productId: 'fiddle_leaf_plant', rx: -0.42, rz: -0.4, rotY: 0 },
          { productId: 'decor_accessories', rx: -0.02, rz: -0.06, rotY: 0, y: 0.45 },
          { productId: 'ceiling_light', rx: 0, rz: 0, rotY: 0 }
        ]
      },
      bedroom: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#6f4a30', material: 'panel' },
          south: { color: '#ede8df', material: 'wallpaper' },
          east: { color: '#f3e9dc', material: 'venetian_plaster' },
          west: { color: '#f3e9dc', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'stepped',
          dropHeight: 0.25,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: true
        },
        furniture: [
          { productId: 'modern_upholstered_bed', rx: 0, rz: -0.24, rotY: 0 },
          { productId: 'bedside_table', rx: -0.29, rz: -0.38, rotY: 0 },
          { productId: 'bedside_table', rx: 0.29, rz: -0.38, rotY: 0 },
          { productId: 'wardrobe_3door', rx: -0.39, rz: -0.1, rotY: Math.PI / 2 },
          { productId: 'dressing_table', rx: 0.3, rz: 0.36, rotY: Math.PI },
          { productId: 'persian_area_rug', rx: 0, rz: 0.14, rotY: 0 }
        ]
      },
      kitchen: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#f3e9dc', material: 'venetian_plaster' },
          south: { color: '#f3e9dc', material: 'matte' },
          east: { color: '#d6c7b2', material: 'stone_cladding' },
          west: { color: '#f3e9dc', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'perimeter_drop',
          dropHeight: 0.2,
          color: '#faf6ef',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: false
        },
        furniture: [
          { productId: 'modular_kitchen_cabinets', rx: -0.38, rz: 0.02, rotY: Math.PI / 2 },
          { productId: 'kitchen_countertop', rx: 0.04, rz: -0.36, rotY: 0 },
          { productId: 'kitchen_chimney', rx: 0.04, rz: -0.39, rotY: 0 },
          { productId: 'refrigerator', rx: 0.36, rz: -0.34, rotY: 0 },
          { productId: 'tall_storage_kitchen', rx: 0.36, rz: 0.34, rotY: -Math.PI / 2 }
        ]
      },
      dining: {
        flooring: 'italian_marble',
        wallFinishes: {
          north: { color: '#ede8df', material: 'wallpaper' },
          south: { color: '#f3e9dc', material: 'matte' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#f3e9dc', material: 'venetian_plaster' }
        },
        falseCeiling: {
          enabled: true,
          style: 'stepped',
          dropHeight: 0.25,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: true
        },
        furniture: [
          { productId: 'dining_table_6', rx: 0, rz: 0, rotY: 0 },
          { productId: 'dining_chair', rx: -0.14, rz: 0.2, rotY: Math.PI },
          { productId: 'dining_chair', rx: 0.14, rz: 0.2, rotY: Math.PI },
          { productId: 'dining_chair', rx: -0.14, rz: -0.2, rotY: 0 },
          { productId: 'dining_chair', rx: 0.14, rz: -0.2, rotY: 0 },
          { productId: 'crockery_cabinet', rx: 0.38, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'ceiling_light', rx: 0, rz: 0, rotY: 0 }
        ]
      },
      study: {
        flooring: 'wooden_flooring',
        wallFinishes: {
          north: { color: '#6f4a30', material: 'panel' },
          south: { color: '#ede8df', material: 'matte' },
          east: { color: '#ede8df', material: 'wallpaper' },
          west: { color: '#f3e9dc', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.22,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'study_desk', rx: 0, rz: -0.12, rotY: 0 },
          { productId: 'bedroom_chair', rx: 0, rz: 0.14, rotY: Math.PI },
          { productId: 'bookshelf_office', rx: 0.36, rz: -0.1, rotY: -Math.PI / 2 },
          { productId: 'fiddle_leaf_plant', rx: -0.36, rz: -0.34, rotY: 0 }
        ]
      },
      guest: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#6f4a30', material: 'panel' },
          south: { color: '#ede8df', material: 'matte' },
          east: { color: '#ede8df', material: 'wallpaper' },
          west: { color: '#f3e9dc', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'perimeter_drop',
          dropHeight: 0.22,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'bed_queen', rx: 0, rz: -0.22, rotY: 0 },
          { productId: 'bedside_table', rx: -0.28, rz: -0.35, rotY: 0 },
          { productId: 'wardrobe_3door', rx: -0.38, rz: 0.1, rotY: Math.PI / 2 },
          { productId: 'armchair', rx: 0.28, rz: 0.26, rotY: -Math.PI * 0.75 }
        ]
      },
      utility: {
        flooring: 'beige_vitrified_tiles',
        wallFinishes: {
          north: { color: '#f3e9dc', material: 'matte' },
          south: { color: '#f3e9dc', material: 'matte' },
          east: { color: '#d6c7b2', material: 'matte' },
          west: { color: '#d6c7b2', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'flat',
          dropHeight: 0.18,
          color: '#faf6ef',
          coveLights: false,
          recessedSpots: true,
          spotCount: 4,
          centralFixture: false
        },
        furniture: [
          { productId: 'base_cabinets', rx: -0.2, rz: -0.34, rotY: 0 },
          { productId: 'tall_storage_kitchen', rx: 0.34, rz: -0.34, rotY: 0 }
        ]
      },
      foyer: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#f3e9dc', material: 'venetian_plaster' },
          south: { color: '#f3e9dc', material: 'matte' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#ede8df', material: 'wallpaper' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.2,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 2,
          centralFixture: true
        },
        furniture: [
          { productId: 'console_table_foyer', rx: 0.36, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'mirror_foyer', rx: 0.45, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'potted_monstera', rx: -0.34, rz: 0.28, rotY: 0 }
        ]
      },
      custom: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#ede8df', material: 'venetian_plaster' },
          south: { color: '#f3e9dc', material: 'matte' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#f3e9dc', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.22,
          color: '#f8f2e8',
          coveLights: true,
          coveLightColor: '#ffd99e',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'armchair', rx: -0.2, rz: 0, rotY: Math.PI / 3 },
          { productId: 'side_table', rx: 0.05, rz: 0.1, rotY: 0 },
          { productId: 'fiddle_leaf_plant', rx: 0.34, rz: -0.34, rotY: 0 }
        ]
      }
    }
  },

  {
    id: 'traditional',
    name: 'Traditional',
    badge: 'Warm & Heritage',
    tagline: 'Rich dark walnut craftsmanship, warm terracotta & ochre tones, classic Indian warmth',
    palette: ['#EDE0CE', '#B85C38', '#4C3222', '#B88B32', '#D9CFBE'],
    materials: {
      wood: 'dark_walnut',
      fabric: 'textured_upholstery',
      countertop: 'black_granite',
      metal: 'brushed_gold'
    },
    roomPresets: {
      living: {
        flooring: 'walnut_wood_flooring',
        wallFinishes: {
          north: { color: '#ede8df', material: 'textured' },
          south: { color: '#d6c7b2', material: 'textured' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#b85c38', material: 'venetian_plaster' }
        },
        falseCeiling: {
          enabled: true,
          style: 'stepped',
          dropHeight: 0.28,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 8,
          centralFixture: true
        },
        furniture: [
          { productId: 'sofa_3seater', rx: -0.24, rz: -0.05, rotY: Math.PI / 2 },
          { productId: 'recliner', rx: 0.12, rz: 0.18, rotY: -Math.PI * 0.72 },
          { productId: 'coffee_table', rx: -0.03, rz: -0.05, rotY: Math.PI / 2 },
          { productId: 'persian_area_rug', rx: -0.04, rz: -0.05, rotY: Math.PI / 2 },
          { productId: 'tv_console', rx: 0.42, rz: -0.18, rotY: -Math.PI / 2 },
          { productId: 'bookshelf_living', rx: -0.28, rz: -0.42, rotY: 0 },
          { productId: 'floor_lamp_arc', rx: -0.38, rz: 0.22, rotY: Math.PI * 0.35 },
          { productId: 'potted_monstera', rx: -0.42, rz: -0.4, rotY: 0 },
          { productId: 'abstract_canvas_art', rx: -0.47, rz: -0.05, rotY: Math.PI / 2 },
          { productId: 'ceiling_light', rx: 0, rz: 0, rotY: 0 }
        ]
      },
      bedroom: {
        flooring: 'wooden_flooring',
        wallFinishes: {
          north: { color: '#6f4a30', material: 'panel' },
          south: { color: '#ede8df', material: 'textured' },
          east: { color: '#d6c7b2', material: 'wallpaper' },
          west: { color: '#ede8df', material: 'textured' }
        },
        falseCeiling: {
          enabled: true,
          style: 'stepped',
          dropHeight: 0.25,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: true
        },
        furniture: [
          { productId: 'bed_king', rx: 0, rz: -0.24, rotY: 0 },
          { productId: 'bedside_table', rx: -0.28, rz: -0.38, rotY: 0 },
          { productId: 'bedside_table', rx: 0.28, rz: -0.38, rotY: 0 },
          { productId: 'wardrobe_3door', rx: -0.39, rz: -0.1, rotY: Math.PI / 2 },
          { productId: 'chest_drawers', rx: 0.34, rz: 0.32, rotY: Math.PI },
          { productId: 'persian_area_rug', rx: 0, rz: 0.14, rotY: 0 }
        ]
      },
      kitchen: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#ede8df', material: 'textured' },
          south: { color: '#ede8df', material: 'matte' },
          east: { color: '#d6c7b2', material: 'stone_cladding' },
          west: { color: '#ede8df', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'perimeter_drop',
          dropHeight: 0.2,
          color: '#f7efe3',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: false
        },
        furniture: [
          { productId: 'modular_kitchen_cabinets', rx: -0.38, rz: 0.02, rotY: Math.PI / 2 },
          { productId: 'kitchen_countertop', rx: 0.04, rz: -0.36, rotY: 0 },
          { productId: 'kitchen_chimney', rx: 0.04, rz: -0.39, rotY: 0 },
          { productId: 'refrigerator', rx: 0.36, rz: -0.34, rotY: 0 },
          { productId: 'tall_storage_kitchen', rx: 0.36, rz: 0.34, rotY: -Math.PI / 2 }
        ]
      },
      dining: {
        flooring: 'wooden_flooring',
        wallFinishes: {
          north: { color: '#d6c7b2', material: 'wallpaper' },
          south: { color: '#ede8df', material: 'textured' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#b85c38', material: 'venetian_plaster' }
        },
        falseCeiling: {
          enabled: true,
          style: 'stepped',
          dropHeight: 0.25,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 6,
          centralFixture: true
        },
        furniture: [
          { productId: 'dining_table_6', rx: 0, rz: 0, rotY: 0 },
          { productId: 'dining_chair', rx: -0.14, rz: 0.2, rotY: Math.PI },
          { productId: 'dining_chair', rx: 0.14, rz: 0.2, rotY: Math.PI },
          { productId: 'dining_chair', rx: -0.14, rz: -0.2, rotY: 0 },
          { productId: 'dining_chair', rx: 0.14, rz: -0.2, rotY: 0 },
          { productId: 'sideboard_dining', rx: 0.36, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'ceiling_light', rx: 0, rz: 0, rotY: 0 }
        ]
      },
      study: {
        flooring: 'walnut_wood_flooring',
        wallFinishes: {
          north: { color: '#6f4a30', material: 'panel' },
          south: { color: '#ede8df', material: 'textured' },
          east: { color: '#d6c7b2', material: 'wallpaper' },
          west: { color: '#ede8df', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.22,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'study_desk', rx: 0, rz: -0.12, rotY: 0 },
          { productId: 'bedroom_chair', rx: 0, rz: 0.14, rotY: Math.PI },
          { productId: 'bookshelf_office', rx: 0.36, rz: -0.1, rotY: -Math.PI / 2 },
          { productId: 'potted_monstera', rx: -0.36, rz: -0.34, rotY: 0 }
        ]
      },
      guest: {
        flooring: 'wooden_flooring',
        wallFinishes: {
          north: { color: '#6f4a30', material: 'panel' },
          south: { color: '#ede8df', material: 'textured' },
          east: { color: '#d6c7b2', material: 'wallpaper' },
          west: { color: '#ede8df', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'perimeter_drop',
          dropHeight: 0.22,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'storage_bed', rx: 0, rz: -0.22, rotY: 0 },
          { productId: 'bedside_table', rx: -0.28, rz: -0.35, rotY: 0 },
          { productId: 'wardrobe_3door', rx: -0.38, rz: 0.1, rotY: Math.PI / 2 },
          { productId: 'chest_drawers', rx: 0.3, rz: 0.28, rotY: Math.PI }
        ]
      },
      utility: {
        flooring: 'beige_vitrified_tiles',
        wallFinishes: {
          north: { color: '#ede8df', material: 'textured' },
          south: { color: '#ede8df', material: 'matte' },
          east: { color: '#d6c7b2', material: 'matte' },
          west: { color: '#d6c7b2', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'flat',
          dropHeight: 0.18,
          color: '#f7efe3',
          coveLights: false,
          recessedSpots: true,
          spotCount: 4,
          centralFixture: false
        },
        furniture: [
          { productId: 'base_cabinets', rx: -0.2, rz: -0.34, rotY: 0 },
          { productId: 'tall_storage_kitchen', rx: 0.34, rz: -0.34, rotY: 0 }
        ]
      },
      foyer: {
        flooring: 'beige_marble',
        wallFinishes: {
          north: { color: '#ede8df', material: 'textured' },
          south: { color: '#ede8df', material: 'matte' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#d6c7b2', material: 'stone_cladding' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.2,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 2,
          centralFixture: true
        },
        furniture: [
          { productId: 'console_table_foyer', rx: 0.36, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'mirror_foyer', rx: 0.45, rz: 0, rotY: -Math.PI / 2 },
          { productId: 'potted_monstera', rx: -0.34, rz: 0.28, rotY: 0 }
        ]
      },
      custom: {
        flooring: 'wooden_flooring',
        wallFinishes: {
          north: { color: '#ede8df', material: 'textured' },
          south: { color: '#ede8df', material: 'matte' },
          east: { color: '#6f4a30', material: 'panel' },
          west: { color: '#d6c7b2', material: 'matte' }
        },
        falseCeiling: {
          enabled: true,
          style: 'tray',
          dropHeight: 0.22,
          color: '#f3eadc',
          coveLights: true,
          coveLightColor: '#ffc987',
          recessedSpots: true,
          spotCount: 4,
          centralFixture: true
        },
        furniture: [
          { productId: 'recliner', rx: -0.2, rz: 0, rotY: Math.PI / 3 },
          { productId: 'side_table', rx: 0.05, rz: 0.1, rotY: 0 },
          { productId: 'potted_monstera', rx: 0.34, rz: -0.34, rotY: 0 }
        ]
      }
    }
  }
];

const THEMES_STORAGE_KEY = 'arch_studio_themes_v1';

export function loadThemesFromStorage() {
  try {
    const saved = localStorage.getItem(THEMES_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((t) => {
          const cleanPresets = {};
          Object.entries(t.roomPresets || {}).forEach(([roomType, preset]) => {
            if (!roomType.toLowerCase().includes('bath')) {
              cleanPresets[roomType] = {
                ...preset,
                furniture: (preset.furniture || []).filter(
                  (f) => f.productId !== 'curtains' && !String(f.productId).includes('bath')
                )
              };
            }
          });
          return { ...t, roomPresets: cleanPresets };
        });
      }
    }
  } catch (err) {
    console.warn('Could not load themes from storage:', err);
  }
  return DEFAULT_THEMES;
}

export function saveThemesToStorage(themes) {
  try {
    localStorage.setItem(THEMES_STORAGE_KEY, JSON.stringify(themes));
    return true;
  } catch (err) {
    console.error('Failed to save themes:', err);
    return false;
  }
}

export function resetThemesToDefaults() {
  try {
    localStorage.removeItem(THEMES_STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_THEMES;
}
