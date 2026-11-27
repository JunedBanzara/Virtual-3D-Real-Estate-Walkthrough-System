/**
 * Default Complete Spacious 1BHK Residence Configuration
 * Dimensions:
 *   - Living Room: 20 ft × 19 ft (6.096m × 5.7912m)
 *   - Bedroom: 15 ft × 15 ft (4.572m × 4.572m)
 *   - Kitchen: 12 ft × 11 ft (3.6576m × 3.3528m)
 *   - Entrance / Foyer: 8 ft × 6 ft (2.4384m × 1.8288m)
 * Strictly NO Bathroom and NO Curtains anywhere.
 */
import { feetToMeters } from '../utils/units.js';

export function createDefault1BHKProject(catalog = []) {
  const findPrice = (productId, fallback) => {
    const found = catalog.find((c) => c.id === productId);
    return found ? Number(found.price) || fallback : fallback;
  };

  const livingW = feetToMeters(20); // 6.096 m
  const livingL = feetToMeters(19); // 5.7912 m
  const bedW = feetToMeters(15);    // 4.572 m
  const bedL = feetToMeters(15);    // 4.572 m
  const kitW = feetToMeters(12);    // 3.6576 m
  const kitL = feetToMeters(11);    // 3.3528 m
  const foyerW = feetToMeters(8);   // 2.4384 m
  const foyerL = feetToMeters(6);   // 1.8288 m

  const rooms = [
    {
      id: 'room_living_main',
      name: 'Living Room',
      type: 'living',
      themeId: 'modern_contemporary',
      width: livingW,
      length: livingL,
      wallHeight: 3.2,
      wallThickness: 0.18,
      position: { x: 0, z: 0 },
      rotation: 0,
      flooring: 'italian_marble',
      doors: [
        {
          id: 'door_living_foyer',
          wall: 'south',
          width: 1.35,
          height: 2.3,
          position: -1.8288,
          open: true,
          connectedTo: 'room_foyer_main'
        },
        {
          id: 'door_living_bedroom',
          wall: 'east',
          width: 1.05,
          height: 2.2,
          position: 0.762,
          open: true,
          connectedTo: 'room_bedroom_main'
        },
        {
          id: 'door_living_kitchen',
          wall: 'north',
          width: 1.2,
          height: 2.2,
          position: 1.2192,
          open: true,
          connectedTo: 'room_kitchen_main'
        }
      ],
      windows: [
        { id: 'win_living_west', wall: 'west', width: 2.2, height: 1.5, sillHeight: 0.75, position: 0 },
        { id: 'win_living_south', wall: 'south', width: 2.1, height: 1.55, sillHeight: 0.7, position: 1.35 },
        { id: 'win_living_north', wall: 'north', width: 1.7, height: 1.5, sillHeight: 0.75, position: -1.65 }
      ],
      wallFinishes: {
        north: { color: '#f5f2eb', material: 'venetian_plaster' },
        south: { color: '#f5f2eb', material: 'matte' },
        east: { color: '#b38052', material: 'fluted_wood_panel' },
        west: { color: '#ede8df', material: 'matte' }
      },
      falseCeiling: {
        enabled: true,
        style: 'tray',
        dropHeight: 0.24,
        color: '#faf8f5',
        material: 'gypsum',
        coveLights: true,
        coveLightColor: '#ffebc2',
        recessedSpots: true,
        spotCount: 6,
        centralFixture: true
      }
    },
    {
      id: 'room_foyer_main',
      name: 'Entrance / Foyer',
      type: 'foyer',
      themeId: 'modern_contemporary',
      width: foyerW,
      length: foyerL,
      wallHeight: 3.2,
      wallThickness: 0.18,
      position: { x: -1.8288, z: 3.81 },
      rotation: 0,
      flooring: 'italian_marble',
      doors: [
        {
          id: 'door_main_entrance',
          wall: 'south',
          width: 1.25,
          height: 2.35,
          position: 0,
          open: true,
          isMainEntrance: true
        },
        {
          id: 'door_foyer_living',
          wall: 'north',
          width: 1.35,
          height: 2.3,
          position: 0,
          open: true,
          connectedTo: 'room_living_main'
        }
      ],
      windows: [
        { id: 'win_foyer_west', wall: 'west', width: 0.85, height: 1.4, sillHeight: 0.8, position: 0 }
      ],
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
        material: 'gypsum',
        coveLights: true,
        coveLightColor: '#ffebc2',
        recessedSpots: true,
        spotCount: 2,
        centralFixture: true
      }
    },
    {
      id: 'room_bedroom_main',
      name: 'Bedroom',
      type: 'bedroom',
      themeId: 'modern_contemporary',
      width: bedW,
      length: bedL,
      wallHeight: 3.2,
      wallThickness: 0.18,
      position: { x: 5.334, z: -0.6096 },
      rotation: 0,
      flooring: 'natural_oak_flooring',
      doors: [
        {
          id: 'door_bedroom_living',
          wall: 'west',
          width: 1.05,
          height: 2.2,
          position: 1.3716,
          open: true,
          connectedTo: 'room_living_main'
        }
      ],
      windows: [
        { id: 'win_bedroom_south', wall: 'south', width: 2.0, height: 1.45, sillHeight: 0.75, position: 0 },
        { id: 'win_bedroom_east', wall: 'east', width: 2.0, height: 1.45, sillHeight: 0.75, position: 0 }
      ],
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
        material: 'gypsum',
        coveLights: true,
        coveLightColor: '#ffebc2',
        recessedSpots: true,
        spotCount: 4,
        centralFixture: true
      }
    },
    {
      id: 'room_kitchen_main',
      name: 'Kitchen',
      type: 'kitchen',
      themeId: 'modern_contemporary',
      width: kitW,
      length: kitL,
      wallHeight: 3.2,
      wallThickness: 0.18,
      position: { x: 1.2192, z: -4.572 },
      rotation: 0,
      flooring: 'beige_vitrified_tiles',
      doors: [
        {
          id: 'door_kitchen_living',
          wall: 'south',
          width: 1.2,
          height: 2.2,
          position: 0,
          open: true,
          connectedTo: 'room_living_main'
        }
      ],
      windows: [
        { id: 'win_kitchen_north', wall: 'north', width: 1.7, height: 1.15, sillHeight: 1.05, position: 0 },
        { id: 'win_kitchen_east', wall: 'east', width: 1.35, height: 1.15, sillHeight: 1.05, position: 0 }
      ],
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
        material: 'gypsum',
        coveLights: false,
        coveLightColor: '#ffebc2',
        recessedSpots: true,
        spotCount: 6,
        centralFixture: false
      }
    }
  ];

  const stagedFurniture = [
    // Living Room (20 × 19 ft) — spacious layout with clear pathways
    {
      instanceId: 'inst_1bhk_sofa',
      productId: 'sofa_sectional',
      roomId: 'room_living_main',
      name: 'Modern L-Shaped Sofa',
      category: 'living',
      position: { x: -1.55, y: 0, z: -0.35 },
      rotation: { x: 0, y: Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('sofa_sectional', 64900)
    },
    {
      instanceId: 'inst_1bhk_coffee',
      productId: 'coffee_table',
      roomId: 'room_living_main',
      name: 'Marble & Walnut Coffee Table',
      category: 'living',
      position: { x: -0.25, y: 0, z: -0.35 },
      rotation: { x: 0, y: Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('coffee_table', 14500)
    },
    {
      instanceId: 'inst_1bhk_rug',
      productId: 'persian_area_rug',
      roomId: 'room_living_main',
      name: 'Hand-Knotted Textured Area Rug',
      category: 'decor',
      position: { x: -0.4, y: 0, z: -0.35 },
      rotation: { x: 0, y: Math.PI / 2, z: 0 },
      scale: { x: 1.15, y: 1, z: 1.15 },
      price: findPrice('persian_area_rug', 22000)
    },
    {
      instanceId: 'inst_1bhk_armchair',
      productId: 'armchair',
      roomId: 'room_living_main',
      name: 'Accent Lounge Chair',
      category: 'living',
      position: { x: 0.72, y: 0, z: 0.9 },
      rotation: { x: 0, y: -Math.PI * 0.75, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('armchair', 16800)
    },
    {
      instanceId: 'inst_1bhk_tv',
      productId: 'tv_unit',
      roomId: 'room_living_main',
      name: 'Fluted TV Unit & OLED Display',
      category: 'living',
      position: { x: 2.65, y: 0, z: -1.25 },
      rotation: { x: 0, y: -Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('tv_unit', 29500)
    },
    {
      instanceId: 'inst_1bhk_bookshelf',
      productId: 'bookshelf_living',
      roomId: 'room_living_main',
      name: 'Open Architectural Bookshelf',
      category: 'living',
      position: { x: -1.65, y: 0, z: -2.48 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('bookshelf_living', 22000)
    },
    {
      instanceId: 'inst_1bhk_lamp',
      productId: 'floor_lamp_arc',
      roomId: 'room_living_main',
      name: 'Arched Brass Floor Lamp',
      category: 'decor',
      position: { x: -2.48, y: 0, z: 1.35 },
      rotation: { x: 0, y: Math.PI * 0.35, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('floor_lamp_arc', 14500)
    },
    {
      instanceId: 'inst_1bhk_plant_living',
      productId: 'fiddle_leaf_plant',
      roomId: 'room_living_main',
      name: 'Tall Fiddle Leaf Fig Plant',
      category: 'decor',
      position: { x: -2.55, y: 0, z: -2.35 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('fiddle_leaf_plant', 5800)
    },
    {
      instanceId: 'inst_1bhk_art_living',
      productId: 'abstract_canvas_art',
      roomId: 'room_living_main',
      name: 'Framed Wall Painting',
      category: 'decor',
      position: { x: -2.84, y: 0, z: -0.35 },
      rotation: { x: 0, y: Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('abstract_canvas_art', 7800)
    },
    {
      instanceId: 'inst_1bhk_decor_living',
      productId: 'decor_accessories',
      roomId: 'room_living_main',
      name: 'Ceramic Vases & Books Ensemble',
      category: 'decor',
      position: { x: -0.25, y: 0.45, z: -0.35 },
      rotation: { x: 0, y: 0.25, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('decor_accessories', 4800)
    },

    // Entrance / Foyer (8 × 6 ft)
    {
      instanceId: 'inst_1bhk_foyer_console',
      productId: 'console_table_foyer',
      roomId: 'room_foyer_main',
      name: 'Marble & Brass Foyer Console',
      category: 'foyer',
      position: { x: -0.92, y: 0, z: 3.81 },
      rotation: { x: 0, y: -Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('console_table_foyer', 19800)
    },
    {
      instanceId: 'inst_1bhk_foyer_mirror',
      productId: 'mirror_foyer',
      roomId: 'room_foyer_main',
      name: 'Grand Circular Entry Mirror',
      category: 'foyer',
      position: { x: -0.74, y: 0, z: 3.81 },
      rotation: { x: 0, y: -Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('mirror_foyer', 8800)
    },
    {
      instanceId: 'inst_1bhk_foyer_plant',
      productId: 'potted_monstera',
      roomId: 'room_foyer_main',
      name: 'Indoor Monstera Plant',
      category: 'decor',
      position: { x: -2.62, y: 0, z: 4.3 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 0.85, y: 0.85, z: 0.85 },
      price: findPrice('potted_monstera', 4200)
    },

    // Bedroom (15 × 15 ft)
    {
      instanceId: 'inst_1bhk_bed',
      productId: 'bed_king',
      roomId: 'room_bedroom_main',
      name: 'King-Size Architectural Bed',
      category: 'bedroom',
      position: { x: 5.45, y: 0, z: -1.62 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('bed_king', 62000)
    },
    {
      instanceId: 'inst_1bhk_nst_1',
      productId: 'bedside_table',
      roomId: 'room_bedroom_main',
      name: 'Bedside Table with Lamp',
      category: 'bedroom',
      position: { x: 4.15, y: 0, z: -2.42 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('bedside_table', 8500)
    },
    {
      instanceId: 'inst_1bhk_nst_2',
      productId: 'bedside_table',
      roomId: 'room_bedroom_main',
      name: 'Bedside Table with Lamp',
      category: 'bedroom',
      position: { x: 6.75, y: 0, z: -2.42 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('bedside_table', 8500)
    },
    {
      instanceId: 'inst_1bhk_wardrobe',
      productId: 'sliding_wardrobe',
      roomId: 'room_bedroom_main',
      name: 'Sliding Mirror Wardrobe',
      category: 'bedroom',
      position: { x: 3.5, y: 0, z: -1.15 },
      rotation: { x: 0, y: Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('sliding_wardrobe', 68000)
    },
    {
      instanceId: 'inst_1bhk_dressing',
      productId: 'dressing_table',
      roomId: 'room_bedroom_main',
      name: 'LED Vanity Dressing Table',
      category: 'bedroom',
      position: { x: 6.75, y: 0, z: 1.25 },
      rotation: { x: 0, y: Math.PI, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('dressing_table', 26500)
    },
    {
      instanceId: 'inst_1bhk_bed_chair',
      productId: 'bedroom_chair',
      roomId: 'room_bedroom_main',
      name: 'Upholstered Bedroom Chair',
      category: 'bedroom',
      position: { x: 4.35, y: 0, z: 0.95 },
      rotation: { x: 0, y: Math.PI * 0.25, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('bedroom_chair', 11200)
    },

    // Kitchen (12 × 11 ft)
    {
      instanceId: 'inst_1bhk_kit_mod',
      productId: 'modular_kitchen_cabinets',
      roomId: 'room_kitchen_main',
      name: 'Modular Kitchen Cabinet Suite',
      category: 'kitchen',
      position: { x: -0.14, y: 0, z: -4.5 },
      rotation: { x: 0, y: Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('modular_kitchen_cabinets', 82000)
    },
    {
      instanceId: 'inst_1bhk_kit_counter',
      productId: 'base_cabinets',
      roomId: 'room_kitchen_main',
      name: 'Base Kitchen Cabinets',
      category: 'kitchen',
      position: { x: 1.2, y: 0, z: -5.75 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('base_cabinets', 24000)
    },
    {
      instanceId: 'inst_1bhk_kit_fridge',
      productId: 'refrigerator',
      roomId: 'room_kitchen_main',
      name: 'Double-Door Refrigerator',
      category: 'kitchen',
      position: { x: 2.45, y: 0, z: -5.7 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('refrigerator', 68500)
    },
    {
      instanceId: 'inst_1bhk_kit_oven',
      productId: 'built_in_oven',
      roomId: 'room_kitchen_main',
      name: 'Built-in Oven & Microwave Tower',
      category: 'kitchen',
      position: { x: 2.55, y: 0, z: -3.48 },
      rotation: { x: 0, y: -Math.PI / 2, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      price: findPrice('built_in_oven', 44000)
    }
  ];

  return {
    id: 'proj_1bhk_residence_' + Date.now(),
    name: 'Modern Indian 1BHK Residence',
    version: '4.0',
    unit: 'ft',
    exterior: {
      style: 'modern_indian',
      facadeColor: '#f3efe6',
      accentMaterial: 'stone_cladding',
      trimColor: '#3a3530',
      roofStyle: 'terrace_pergola',
      showParking: true,
      showCar: true
    },
    rooms,
    stagedFurniture
  };
}
