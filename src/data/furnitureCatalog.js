/**
 * Central Furniture Catalog Data Layer & Persistence Store
 * Separates catalog data and pricing rules from 3D rendering.
 * Preserves all existing SKUs and IDs while adding full modern residential items.
 */

export const FURNITURE_CATEGORIES = [
  { id: 'living', name: 'Living Room', icon: '🛋️' },
  { id: 'bedroom', name: 'Bedroom', icon: '🛏️' },
  { id: 'dining', name: 'Dining Room', icon: '🍽️' },
  { id: 'kitchen', name: 'Kitchen', icon: '🍳' },
  { id: 'office', name: 'Study & Home Office', icon: '💻' },
  { id: 'foyer', name: 'Entrance & Foyer', icon: '🚪' },
  { id: 'kids', name: "Kids' Room", icon: '🧸' },
  { id: 'decor', name: 'Decorative Elements', icon: '✨' }
];

export const PRICING_UNITS = [
  { id: 'piece', label: 'Per Piece' },
  { id: 'sqft', label: 'Per Sq Ft' },
  { id: 'rft', label: 'Per Running Ft' }
];

export const DEFAULT_FURNITURE_CATALOG = [
  // =========================================================================
  // 1. 🛋️ LIVING ROOM
  // =========================================================================
  {
    id: 'sofa_sectional',
    name: 'Modern L-Shaped Sofa',
    category: 'living',
    sku: 'LR-SOF-002',
    price: 64900,
    unit: 'piece',
    dim: '2.6 × 1.8 × 0.85 m',
    dimensions: { width: 2.6, depth: 1.8, height: 0.85 },
    description: 'Spacious L-shaped modular sectional sofa in textured upholstery with walnut plinth and throw pillows.',
    enabled: true,
    modelId: 'sofa_sectional'
  },
  {
    id: 'sofa_3seater',
    name: '3-Seater Architect Sofa',
    category: 'living',
    sku: 'LR-SOF-001',
    price: 38500,
    unit: 'piece',
    dim: '2.2 × 0.9 × 0.85 m',
    dimensions: { width: 2.2, depth: 0.9, height: 0.85 },
    description: 'Deep-seat contemporary 3-seater sofa with beige linen cushions, oak plinth, and brushed gold legs.',
    enabled: true,
    modelId: 'sofa_3seater'
  },
  {
    id: 'loveseat',
    name: '2-Seater Urban Sofa',
    category: 'living',
    sku: 'LR-SOF-003',
    price: 24500,
    unit: 'piece',
    dim: '1.6 × 0.85 × 0.82 m',
    dimensions: { width: 1.6, depth: 0.85, height: 0.82 },
    description: 'Compact 2-seater velvet sofa ideal for urban living rooms and lounge corners.',
    enabled: true,
    modelId: 'loveseat'
  },
  {
    id: 'armchair',
    name: 'Accent Lounge Chair',
    category: 'living',
    sku: 'LR-CHR-001',
    price: 16800,
    unit: 'piece',
    dim: '0.85 × 0.85 × 0.85 m',
    dimensions: { width: 0.85, depth: 0.85, height: 0.85 },
    description: 'Sculpted accent chair with plush bouclé upholstery and solid natural oak tapered frame.',
    enabled: true,
    modelId: 'armchair'
  },
  {
    id: 'recliner',
    name: 'Cognac Leather Recliner',
    category: 'living',
    sku: 'LR-REC-001',
    price: 32000,
    unit: 'piece',
    dim: '0.9 × 1.0 × 1.0 m',
    dimensions: { width: 0.9, depth: 1.0, height: 1.0 },
    description: 'Ergonomic lounge recliner upholstered in supple cognac full-grain leather with swivel base.',
    enabled: true,
    modelId: 'recliner'
  },
  {
    id: 'coffee_table',
    name: 'Marble & Walnut Coffee Table',
    category: 'living',
    sku: 'LR-TBL-001',
    price: 14500,
    unit: 'piece',
    dim: '1.2 × 0.6 × 0.45 m',
    dimensions: { width: 1.2, depth: 0.6, height: 0.45 },
    description: 'Low-profile living room coffee table with Calacatta marble top, walnut shelf, and brushed brass frame.',
    enabled: true,
    modelId: 'coffee_table'
  },
  {
    id: 'tv_unit',
    name: 'Fluted TV Unit & OLED Display',
    category: 'living',
    sku: 'LR-ENT-001',
    price: 29500,
    unit: 'piece',
    dim: '2.0 × 0.45 × 1.25 m',
    dimensions: { width: 2.0, depth: 0.45, height: 1.25 },
    description: 'Architectural fluted walnut entertainment unit with marble top and slim-bezel 55" OLED TV.',
    enabled: true,
    modelId: 'tv_unit'
  },
  {
    id: 'tv_console',
    name: 'Minimalist TV Console',
    category: 'living',
    sku: 'LR-ENT-002',
    price: 21500,
    unit: 'piece',
    dim: '1.8 × 0.42 × 0.52 m',
    dimensions: { width: 1.8, depth: 0.42, height: 0.52 },
    description: 'Low-slung teak & matte black laminate TV console with slatted acoustic media doors.',
    enabled: true,
    modelId: 'tv_console'
  },
  {
    id: 'side_table',
    name: 'Marble & Brass Side Table',
    category: 'living',
    sku: 'LR-TBL-002',
    price: 6800,
    unit: 'piece',
    dim: '0.5 × 0.5 × 0.55 m',
    dimensions: { width: 0.5, depth: 0.5, height: 0.55 },
    description: 'Round White Carrara marble top accent side table with sculpted black steel tripod legs.',
    enabled: true,
    modelId: 'side_table'
  },
  {
    id: 'bookshelf_living',
    name: 'Open Architectural Bookshelf',
    category: 'living',
    sku: 'LR-SHF-001',
    price: 22000,
    unit: 'piece',
    dim: '1.0 × 0.35 × 1.8 m',
    dimensions: { width: 1.0, depth: 0.35, height: 1.8 },
    description: '5-shelf modular display bookshelf with matte black metal frame, oak shelves, books, and ceramics.',
    enabled: true,
    modelId: 'bookshelf_living'
  },
  {
    id: 'nesting_tables',
    name: 'Duo Nesting Coffee Tables',
    category: 'living',
    sku: 'LR-TBL-003',
    price: 18200,
    unit: 'piece',
    dim: '0.8 × 0.8 × 0.48 m',
    dimensions: { width: 0.8, depth: 0.8, height: 0.48 },
    description: 'Pair of circular nesting tables in Italian marble and dark walnut with brass accents.',
    enabled: true,
    modelId: 'nesting_tables'
  },
  {
    id: 'ottoman',
    name: 'Round Bouclé Ottoman',
    category: 'living',
    sku: 'LR-OTT-001',
    price: 8900,
    unit: 'piece',
    dim: '0.7 × 0.7 × 0.42 m',
    dimensions: { width: 0.7, depth: 0.7, height: 0.42 },
    description: 'Plush cylindrical upholstered ottoman pouf with recessed dark oak plinth.',
    enabled: true,
    modelId: 'ottoman'
  },
  {
    id: 'floor_lamp_living',
    name: 'Arched Brass Floor Lamp',
    category: 'living',
    sku: 'LR-LMP-001',
    price: 14500,
    unit: 'piece',
    dim: '0.6 × 0.6 × 1.9 m',
    dimensions: { width: 0.6, depth: 0.6, height: 1.9 },
    description: 'Curved brushed gold overhanging floor lamp with solid marble base and warm diffuser.',
    enabled: true,
    modelId: 'floor_lamp_arc'
  },

  // =========================================================================
  // 2. 🛏️ BEDROOM
  // =========================================================================
  {
    id: 'bed_king',
    name: 'King-Size Architectural Bed',
    category: 'bedroom',
    sku: 'BR-BED-004',
    price: 62000,
    unit: 'piece',
    dim: '2.0 × 2.15 × 1.15 m',
    dimensions: { width: 2.0, depth: 2.15, height: 1.15 },
    description: 'Grand 6x6.5ft King bed with fluted walnut headboard, linen upholstery, and layered duvet.',
    enabled: true,
    modelId: 'bed_king'
  },
  {
    id: 'bed_queen',
    name: 'Queen-Size Luxury Bed',
    category: 'bedroom',
    sku: 'BR-BED-001',
    price: 52000,
    unit: 'piece',
    dim: '1.75 × 2.1 × 1.1 m',
    dimensions: { width: 1.75, depth: 2.1, height: 1.1 },
    description: 'Queen size architectural platform bed with channeled headboard, walnut base, and plush bedding.',
    enabled: true,
    modelId: 'bed_queen'
  },
  {
    id: 'modern_upholstered_bed',
    name: 'Modern Upholstered Bed',
    category: 'bedroom',
    sku: 'BR-BED-005',
    price: 56500,
    unit: 'piece',
    dim: '1.85 × 2.15 × 1.05 m',
    dimensions: { width: 1.85, depth: 2.15, height: 1.05 },
    description: 'Contemporary wrap-around bouclé upholstered bed with soft rounded rails and throw cushions.',
    enabled: true,
    modelId: 'modern_upholstered_bed'
  },
  {
    id: 'platform_bed',
    name: 'Minimalist Oak Platform Bed',
    category: 'bedroom',
    sku: 'BR-BED-002',
    price: 36000,
    unit: 'piece',
    dim: '1.9 × 2.2 × 0.85 m',
    dimensions: { width: 1.9, depth: 2.2, height: 0.85 },
    description: 'Low-slung Japanese-inspired platform bed frame in natural oak with floating side ledges.',
    enabled: true,
    modelId: 'platform_bed'
  },
  {
    id: 'storage_bed',
    name: 'Hydraulic Storage Bed',
    category: 'bedroom',
    sku: 'BR-BED-003',
    price: 58000,
    unit: 'piece',
    dim: '1.7 × 2.1 × 1.05 m',
    dimensions: { width: 1.7, depth: 2.1, height: 1.05 },
    description: 'Easy-lift under-bed storage unit with dark walnut veneer and linen headboard.',
    enabled: true,
    modelId: 'storage_bed'
  },
  {
    id: 'bedside_table',
    name: 'Bedside Table with Lamp',
    category: 'bedroom',
    sku: 'BR-NST-001',
    price: 8500,
    unit: 'piece',
    dim: '0.48 × 0.42 × 0.55 m',
    dimensions: { width: 0.48, depth: 0.42, height: 0.55 },
    description: 'Fluted walnut nightstand with brass handle, marble top, and warm linen bedside lamp.',
    enabled: true,
    modelId: 'bedside_table'
  },
  {
    id: 'wardrobe_3door',
    name: '3-Door Designer Wardrobe',
    category: 'bedroom',
    sku: 'BR-WDB-001',
    price: 48000,
    unit: 'piece',
    dim: '1.6 × 0.6 × 2.2 m',
    dimensions: { width: 1.6, depth: 0.6, height: 2.2 },
    description: 'Full-height 3-door wardrobe in white matte laminate & natural oak carcass with brass pulls.',
    enabled: true,
    modelId: 'wardrobe_3door'
  },
  {
    id: 'sliding_wardrobe',
    name: 'Sliding Mirror Wardrobe',
    category: 'bedroom',
    sku: 'BR-WDB-002',
    price: 68000,
    unit: 'piece',
    dim: '2.0 × 0.65 × 2.2 m',
    dimensions: { width: 2.0, depth: 0.65, height: 2.2 },
    description: 'Floor-to-ceiling sliding wardrobe with tinted glass mirror and fluted walnut shutter.',
    enabled: true,
    modelId: 'sliding_wardrobe'
  },
  {
    id: 'dressing_table',
    name: 'LED Vanity Dressing Table',
    category: 'bedroom',
    sku: 'BR-DRS-001',
    price: 26500,
    unit: 'piece',
    dim: '1.1 × 0.45 × 1.55 m',
    dimensions: { width: 1.1, depth: 0.45, height: 1.55 },
    description: 'Modern vanity dressing console with marble top, backlit arch mirror, and cushioned pouf.',
    enabled: true,
    modelId: 'dressing_table'
  },
  {
    id: 'bedroom_study_table',
    name: 'Bedroom Study Table',
    category: 'bedroom',
    sku: 'BR-DSK-001',
    price: 22500,
    unit: 'piece',
    dim: '1.25 × 0.6 × 0.75 m',
    dimensions: { width: 1.25, depth: 0.6, height: 0.75 },
    description: 'Sleek bedroom writing & laptop desk in natural oak with two soft-close drawers.',
    enabled: true,
    modelId: 'bedroom_study_table'
  },
  {
    id: 'bedroom_chair',
    name: 'Upholstered Bedroom Chair',
    category: 'bedroom',
    sku: 'BR-CHR-001',
    price: 11200,
    unit: 'piece',
    dim: '0.62 × 0.6 × 0.82 m',
    dimensions: { width: 0.62, depth: 0.6, height: 0.82 },
    description: 'Curved barrel-back bouclé bedroom accent & study chair with solid walnut legs.',
    enabled: true,
    modelId: 'bedroom_chair'
  },
  {
    id: 'chest_drawers',
    name: '4-Drawer Bureau Chest',
    category: 'bedroom',
    sku: 'BR-CST-001',
    price: 19500,
    unit: 'piece',
    dim: '0.9 × 0.45 × 1.05 m',
    dimensions: { width: 0.9, depth: 0.45, height: 1.05 },
    description: 'Solid walnut drawer chest with four beveled fronts and recessed brass pulls.',
    enabled: true,
    modelId: 'chest_drawers'
  },

  // =========================================================================
  // 3. 🍽️ DINING ROOM
  // =========================================================================
  {
    id: 'dining_table_4',
    name: '4-Seater Dining Table',
    category: 'dining',
    sku: 'DR-TBL-004',
    price: 28500,
    unit: 'piece',
    dim: '1.35 × 0.85 × 0.76 m',
    dimensions: { width: 1.35, depth: 0.85, height: 0.76 },
    description: 'Compact 4-seater dining table with rounded Statuario marble top and tapered oak legs.',
    enabled: true,
    modelId: 'dining_table_4'
  },
  {
    id: 'dining_table_6',
    name: '6-Seater Walnut Dining Table',
    category: 'dining',
    sku: 'DR-TBL-001',
    price: 42000,
    unit: 'piece',
    dim: '1.8 × 0.95 × 0.76 m',
    dimensions: { width: 1.8, depth: 0.95, height: 0.76 },
    description: 'Chamfered edge solid walnut 6-seater dining table with architectural black steel base.',
    enabled: true,
    modelId: 'dining_table_6'
  },
  {
    id: 'dining_table_8',
    name: '8-Seater Grand Dining Table',
    category: 'dining',
    sku: 'DR-TBL-008',
    price: 68000,
    unit: 'piece',
    dim: '2.4 × 1.05 × 0.76 m',
    dimensions: { width: 2.4, depth: 1.05, height: 0.76 },
    description: 'Grand 8-seater Italian marble & fluted walnut pedestal dining table for luxury residences.',
    enabled: true,
    modelId: 'dining_table_8'
  },
  {
    id: 'dining_chair',
    name: 'Modern Velvet Dining Chair',
    category: 'dining',
    sku: 'DR-CHR-001',
    price: 6500,
    unit: 'piece',
    dim: '0.5 × 0.52 × 0.84 m',
    dimensions: { width: 0.5, depth: 0.52, height: 0.84 },
    description: 'Curved wrap-around shell dining chair upholstered in velvet with matte black tapered legs.',
    enabled: true,
    modelId: 'dining_chair'
  },
  {
    id: 'crockery_cabinet',
    name: 'Illuminated Crockery Unit',
    category: 'dining',
    sku: 'DR-CAB-001',
    price: 39000,
    unit: 'piece',
    dim: '1.05 × 0.44 × 1.9 m',
    dimensions: { width: 1.05, depth: 0.44, height: 1.9 },
    description: 'Tempered clear glass upper crockery showcase with internal dinnerware and fluted walnut base.',
    enabled: true,
    modelId: 'crockery_cabinet'
  },
  {
    id: 'bench_dining',
    name: 'Architectural Dining Bench',
    category: 'dining',
    sku: 'DR-BNC-001',
    price: 12500,
    unit: 'piece',
    dim: '1.4 × 0.4 × 0.46 m',
    dimensions: { width: 1.4, depth: 0.4, height: 0.46 },
    description: 'Solid oak & linen upholstered dining bench pairing cleanly with 6-seater tables.',
    enabled: true,
    modelId: 'bench_dining'
  },
  {
    id: 'sideboard_dining',
    name: 'Dining Sideboard Credenza',
    category: 'dining',
    sku: 'DR-SBD-001',
    price: 34000,
    unit: 'piece',
    dim: '1.6 × 0.45 × 0.8 m',
    dimensions: { width: 1.6, depth: 0.45, height: 0.8 },
    description: 'Buffet credenza with fluted wood doors, marble top, and brushed brass legs.',
    enabled: true,
    modelId: 'sideboard_dining'
  },
  {
    id: 'bar_stool',
    name: 'Swivel Kitchen Island Stool',
    category: 'dining',
    sku: 'DR-STL-001',
    price: 5900,
    unit: 'piece',
    dim: '0.44 × 0.44 × 0.95 m',
    dimensions: { width: 0.44, depth: 0.44, height: 0.95 },
    description: 'Counter-height swivel stool with cognac leather bucket seat and matte black footrest.',
    enabled: true,
    modelId: 'bar_stool'
  },

  // =========================================================================
  // 4. 🍳 KITCHEN
  // =========================================================================
  {
    id: 'modular_kitchen_cabinets',
    name: 'Modular Kitchen Cabinet Suite',
    category: 'kitchen',
    sku: 'KT-MOD-001',
    price: 82000,
    unit: 'piece',
    dim: '2.4 × 0.65 × 2.15 m',
    dimensions: { width: 2.4, depth: 0.65, height: 2.15 },
    description: 'Complete linear modular kitchen assembly with base drawers, granite counter, sink, hob, and wall shutters.',
    enabled: true,
    modelId: 'modular_kitchen_cabinets'
  },
  {
    id: 'base_cabinets',
    name: 'Base Kitchen Cabinets',
    category: 'kitchen',
    sku: 'KT-CAB-001',
    price: 24000,
    unit: 'rft',
    dim: '1.2 × 0.62 × 0.88 m',
    dimensions: { width: 1.2, depth: 0.62, height: 0.88 },
    description: 'Matte laminate waterproof base cabinets with white quartz countertop and brushed steel pulls.',
    enabled: true,
    modelId: 'base_cabinets'
  },
  {
    id: 'wall_cabinets',
    name: 'Upper Wall Cabinets',
    category: 'kitchen',
    sku: 'KT-CAB-002',
    price: 18500,
    unit: 'rft',
    dim: '1.2 × 0.35 × 0.72 m',
    dimensions: { width: 1.2, depth: 0.35, height: 0.72 },
    description: 'Handleless overhead wall cabinets in natural oak & frosted glass with under-cabinet LED strip.',
    enabled: true,
    modelId: 'wall_cabinets'
  },
  {
    id: 'kitchen_island',
    name: 'Waterfall Kitchen Island',
    category: 'kitchen',
    sku: 'KT-ISL-001',
    price: 48000,
    unit: 'piece',
    dim: '1.8 × 0.95 × 0.9 m',
    dimensions: { width: 1.8, depth: 0.95, height: 0.9 },
    description: 'Freestanding island with Calacatta waterfall stone, undermount SS sink, arched faucet, and drawers.',
    enabled: true,
    modelId: 'kitchen_island'
  },
  {
    id: 'kitchen_countertop',
    name: 'Black Granite Kitchen Countertop',
    category: 'kitchen',
    sku: 'KT-CNT-001',
    price: 26500,
    unit: 'rft',
    dim: '1.8 × 0.65 × 0.9 m',
    dimensions: { width: 1.8, depth: 0.65, height: 0.9 },
    description: 'Absolute Black granite kitchen counter module with integrated induction hob and backsplash.',
    enabled: true,
    modelId: 'kitchen_countertop'
  },
  {
    id: 'refrigerator',
    name: 'Double-Door Refrigerator',
    category: 'kitchen',
    sku: 'KT-APP-001',
    price: 68500,
    unit: 'piece',
    dim: '0.9 × 0.72 × 1.82 m',
    dimensions: { width: 0.9, depth: 0.72, height: 1.82 },
    description: 'Side-by-side brushed stainless steel French-door refrigerator with recessed water dispenser.',
    enabled: true,
    modelId: 'refrigerator'
  },
  {
    id: 'built_in_oven',
    name: 'Built-in Oven & Microwave Tower',
    category: 'kitchen',
    sku: 'KT-APP-002',
    price: 44000,
    unit: 'piece',
    dim: '0.6 × 0.6 × 2.1 m',
    dimensions: { width: 0.6, depth: 0.6, height: 2.1 },
    description: 'Tall built-in kitchen appliance tower with convection oven, microwave, and glass fascia.',
    enabled: true,
    modelId: 'built_in_oven'
  },
  {
    id: 'kitchen_chimney',
    name: 'Glass & Steel Kitchen Chimney',
    category: 'kitchen',
    sku: 'KT-CHM-001',
    price: 22900,
    unit: 'piece',
    dim: '0.9 × 0.48 × 0.85 m',
    dimensions: { width: 0.9, depth: 0.48, height: 0.85 },
    description: 'Curved black tempered glass & brushed stainless steel baffle-filter kitchen exhaust chimney.',
    enabled: true,
    modelId: 'kitchen_chimney'
  },
  {
    id: 'tall_storage_kitchen',
    name: 'Tall Pantry Larder Unit',
    category: 'kitchen',
    sku: 'KT-PAN-001',
    price: 36000,
    unit: 'piece',
    dim: '0.6 × 0.6 × 2.1 m',
    dimensions: { width: 0.6, depth: 0.6, height: 2.1 },
    description: 'Full-height pantry storage unit in white laminate and natural oak accent.',
    enabled: true,
    modelId: 'tall_storage_kitchen'
  },
  {
    id: 'breakfast_counter',
    name: 'Floating Breakfast Counter',
    category: 'kitchen',
    sku: 'KT-BAR-001',
    price: 21000,
    unit: 'piece',
    dim: '1.5 × 0.5 × 1.05 m',
    dimensions: { width: 1.5, depth: 0.5, height: 1.05 },
    description: 'Cantilevered bar counter in white quartz and matte black steel support legs.',
    enabled: true,
    modelId: 'breakfast_counter'
  },

  // =========================================================================
  // 5. 💻 STUDY & HOME OFFICE
  // =========================================================================
  {
    id: 'study_desk',
    name: 'Executive Walnut Study Desk',
    category: 'office',
    sku: 'OF-DSK-001',
    price: 28000,
    unit: 'piece',
    dim: '1.4 × 0.7 × 0.75 m',
    dimensions: { width: 1.4, depth: 0.7, height: 0.75 },
    description: 'Work desk with chamfered walnut top, drawer pedestal, and leather desk blotter.',
    enabled: true,
    modelId: 'study_desk'
  },
  {
    id: 'office_chair',
    name: 'Ergonomic High-Back Task Chair',
    category: 'office',
    sku: 'OF-CHR-001',
    price: 18500,
    unit: 'piece',
    dim: '0.65 × 0.65 × 1.1 m',
    dimensions: { width: 0.65, depth: 0.65, height: 1.1 },
    description: 'Breathable mesh ergonomic chair with lumbar support, 5-star chrome base, and armrests.',
    enabled: true,
    modelId: 'office_chair'
  },
  {
    id: 'bookshelf_office',
    name: '5-Tier Library Office Bookshelf',
    category: 'office',
    sku: 'OF-SHF-001',
    price: 21500,
    unit: 'piece',
    dim: '1.0 × 0.32 × 1.9 m',
    dimensions: { width: 1.0, depth: 0.32, height: 1.9 },
    description: 'Architectural steel and walnut library bookshelf stocked with books and folders.',
    enabled: true,
    modelId: 'bookshelf_office'
  },
  {
    id: 'filing_cabinet',
    name: 'Mobile 3-Drawer Pedestal',
    category: 'office',
    sku: 'OF-CAB-001',
    price: 9800,
    unit: 'piece',
    dim: '0.42 × 0.5 × 0.62 m',
    dimensions: { width: 0.42, depth: 0.5, height: 0.62 },
    description: 'Lockable matte black steel drawer pedestal on casters.',
    enabled: true,
    modelId: 'filing_cabinet'
  },
  {
    id: 'computer_desk',
    name: 'Corner L-Desk Workstation',
    category: 'office',
    sku: 'OF-DSK-002',
    price: 36500,
    unit: 'piece',
    dim: '1.6 × 1.2 × 0.75 m',
    dimensions: { width: 1.6, depth: 1.2, height: 0.75 },
    description: 'L-shape workstation with ultrawide curved monitor and brushed steel legs.',
    enabled: true,
    modelId: 'computer_desk'
  },

  // =========================================================================
  // 7. 🚪 ENTRANCE & FOYER
  // =========================================================================
  {
    id: 'console_table_foyer',
    name: 'Marble & Brass Foyer Console',
    category: 'foyer',
    sku: 'FY-CNS-001',
    price: 19800,
    unit: 'piece',
    dim: '1.1 × 0.32 × 0.82 m',
    dimensions: { width: 1.1, depth: 0.32, height: 0.82 },
    description: 'Slim entryway console table with Calacatta marble top and sculptural brass frame.',
    enabled: true,
    modelId: 'console_table_foyer'
  },
  {
    id: 'shoe_cabinet',
    name: 'Slim Tilt-Out Shoe Cabinet',
    category: 'foyer',
    sku: 'FY-SHO-001',
    price: 15400,
    unit: 'piece',
    dim: '0.9 × 0.28 × 1.1 m',
    dimensions: { width: 0.9, depth: 0.28, height: 1.1 },
    description: 'Space-saving walnut and white laminate entryway shoe cabinet.',
    enabled: true,
    modelId: 'shoe_cabinet'
  },
  {
    id: 'coat_rack',
    name: 'Minimalist Tree Coat Rack',
    category: 'foyer',
    sku: 'FY-COA-001',
    price: 4900,
    unit: 'piece',
    dim: '0.45 × 0.45 × 1.8 m',
    dimensions: { width: 0.45, depth: 0.45, height: 1.8 },
    description: 'Freestanding brushed brass coat stand with marble plinth and staggered pegs.',
    enabled: true,
    modelId: 'coat_rack'
  },
  {
    id: 'mirror_foyer',
    name: 'Grand Circular Entry Mirror',
    category: 'foyer',
    sku: 'FY-MIR-001',
    price: 8800,
    unit: 'piece',
    dim: '0.8 × 0.05 × 0.8 m',
    dimensions: { width: 0.8, depth: 0.05, height: 0.8 },
    description: 'Brushed gold rimmed circular statement mirror for welcoming foyer walls.',
    enabled: true,
    modelId: 'mirror_foyer'
  },

  // =========================================================================
  // 8. 🧸 KIDS' ROOM
  // =========================================================================
  {
    id: 'single_bed_kids',
    name: 'Junior Single Platform Bed',
    category: 'kids',
    sku: 'KD-BED-001',
    price: 23500,
    unit: 'piece',
    dim: '1.05 × 1.95 × 0.85 m',
    dimensions: { width: 1.05, depth: 1.95, height: 0.85 },
    description: 'Rounded solid oak junior bed with soft cushioned headboard and cotton bedding.',
    enabled: true,
    modelId: 'single_bed_kids'
  },
  {
    id: 'bunk_bed_kids',
    name: 'Twin Safety Bunk Bed with Ladder',
    category: 'kids',
    sku: 'KD-BED-002',
    price: 44000,
    unit: 'piece',
    dim: '1.05 × 2.0 × 1.65 m',
    dimensions: { width: 1.05, depth: 2.0, height: 1.65 },
    description: 'Sturdy twin bunk bed in white laminate & oak with rounded guardrails and angled ladder.',
    enabled: true,
    modelId: 'bunk_bed_kids'
  },
  {
    id: 'study_desk_kids',
    name: 'Adjustable Kids Study Desk',
    category: 'kids',
    sku: 'KD-DSK-001',
    price: 14200,
    unit: 'piece',
    dim: '1.0 × 0.55 × 0.7 m',
    dimensions: { width: 1.0, depth: 0.55, height: 0.7 },
    description: 'Rounded-corner study desk in white laminate and natural oak legs.',
    enabled: true,
    modelId: 'study_desk_kids'
  },
  {
    id: 'toy_storage_kids',
    name: 'Toy Organizer & Bin Unit',
    category: 'kids',
    sku: 'KD-TOY-001',
    price: 8900,
    unit: 'piece',
    dim: '0.95 × 0.38 × 0.78 m',
    dimensions: { width: 0.95, depth: 0.38, height: 0.78 },
    description: 'Low child-accessible oak storage shelf with 9 removable woven fabric bins.',
    enabled: true,
    modelId: 'toy_storage_kids'
  },

  // =========================================================================
  // 9. ✨ DECORATIVE ELEMENTS
  // =========================================================================
  {
    id: 'potted_monstera',
    name: 'Indoor Monstera Plant',
    category: 'decor',
    sku: 'DC-PLN-001',
    price: 4200,
    unit: 'piece',
    dim: '0.55 × 0.55 × 1.25 m',
    dimensions: { width: 0.55, depth: 0.55, height: 1.25 },
    description: 'Fluted ceramic planter with lush sculpted architectural Monstera fronds.',
    enabled: true,
    modelId: 'potted_monstera'
  },
  {
    id: 'fiddle_leaf_plant',
    name: 'Tall Fiddle Leaf Fig Plant',
    category: 'decor',
    sku: 'DC-PLN-002',
    price: 5800,
    unit: 'piece',
    dim: '0.6 × 0.6 × 1.65 m',
    dimensions: { width: 0.6, depth: 0.6, height: 1.65 },
    description: 'Tall indoor Fiddle Leaf Fig tree in woven textured planter for living corners.',
    enabled: true,
    modelId: 'fiddle_leaf_plant'
  },
  {
    id: 'abstract_canvas_art',
    name: 'Framed Wall Painting',
    category: 'decor',
    sku: 'DC-ART-001',
    price: 7800,
    unit: 'piece',
    dim: '1.2 × 0.05 × 0.9 m',
    dimensions: { width: 1.2, depth: 0.05, height: 0.9 },
    description: 'Contemporary textured gallery abstract painting in slim natural oak floating frame.',
    enabled: true,
    modelId: 'abstract_canvas_art'
  },
  {
    id: 'persian_area_rug',
    name: 'Hand-Knotted Textured Area Rug',
    category: 'decor',
    sku: 'DC-RUG-001',
    price: 22000,
    unit: 'piece',
    dim: '2.6 × 1.9 × 0.02 m',
    dimensions: { width: 2.6, depth: 1.9, height: 0.02 },
    description: 'Plush woven wool & silk area rug in warm ivory, taupe, and charcoal geometric motif.',
    enabled: true,
    modelId: 'persian_area_rug'
  },
  {
    id: 'ceiling_light',
    name: 'Modern Ring Ceiling Chandelier',
    category: 'decor',
    sku: 'DC-LGT-002',
    price: 24500,
    unit: 'piece',
    dim: '0.85 × 0.85 × 0.45 m',
    dimensions: { width: 0.85, depth: 0.85, height: 0.45 },
    description: 'Architectural brushed gold halo LED ring chandelier for living and dining rooms.',
    enabled: true,
    modelId: 'ceiling_light'
  },
  {
    id: 'pendant_light_cluster',
    name: 'Smoked Glass Pendant Lights',
    category: 'decor',
    sku: 'DC-LGT-001',
    price: 18500,
    unit: 'piece',
    dim: '0.8 × 0.8 × 1.1 m',
    dimensions: { width: 0.8, depth: 0.8, height: 1.1 },
    description: 'Trio of staggered blown smoked glass pendant luminaires with warm Edison glow.',
    enabled: true,
    modelId: 'pendant_light_cluster'
  },
  {
    id: 'floor_lamp_arc',
    name: 'Arched Brass Floor Lamp',
    category: 'decor',
    sku: 'DC-LMP-001',
    price: 14500,
    unit: 'piece',
    dim: '0.6 × 0.6 × 1.9 m',
    dimensions: { width: 0.6, depth: 0.6, height: 1.9 },
    description: 'Curved overhanging floor lamp with solid marble base and warm dome shade.',
    enabled: true,
    modelId: 'floor_lamp_arc'
  },
  {
    id: 'decor_accessories',
    name: 'Ceramic Vases & Books Ensemble',
    category: 'decor',
    sku: 'DC-ACC-001',
    price: 4800,
    unit: 'piece',
    dim: '0.45 × 0.35 × 0.32 m',
    dimensions: { width: 0.45, depth: 0.35, height: 0.32 },
    description: 'Curated coffee-table centerpiece with ribbed ceramic vases, art books, and brass tray.',
    enabled: true,
    modelId: 'decor_accessories'
  }
];

const STORAGE_KEY = 'interior_studio_furniture_catalog_v2';

export function isDisallowedCatalogItem(item) {
  if (!item) return true;
  const id = String(item.id || '').toLowerCase();
  const cat = String(item.category || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  return (
    cat === 'bathroom' ||
    id.includes('curtain') ||
    name.includes('curtain') ||
    id.includes('bath') ||
    id.includes('toilet') ||
    id.includes('washbasin') ||
    id.includes('shower') ||
    name.includes('bathroom') ||
    name.includes('toilet') ||
    name.includes('bathtub')
  );
}

/**
 * Loads the active catalog from localStorage and merges any newly added default SKUs
 * so existing user pricing edits are preserved while upgraded catalogue items appear immediately.
 */
export function loadCatalogFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const sanitizedSaved = parsed.filter((item) => !isDisallowedCatalogItem(item));
        const savedById = new Map(sanitizedSaved.map((item) => [item.id, item]));
        const merged = DEFAULT_FURNITURE_CATALOG.map((def) => {
          const existing = savedById.get(def.id);
          return existing ? { ...def, price: existing.price, enabled: existing.enabled } : def;
        });
        // Also preserve any custom admin-created SKUs (excluding bathroom/curtains)
        sanitizedSaved.forEach((item) => {
          if (!DEFAULT_FURNITURE_CATALOG.some((d) => d.id === item.id)) {
            merged.push(item);
          }
        });
        return merged;
      }
    }
  } catch (err) {
    console.warn('Failed to load catalog from storage:', err);
  }
  return DEFAULT_FURNITURE_CATALOG;
}

/**
 * Saves catalog to localStorage
 */
export function saveCatalogToStorage(catalog) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
    return true;
  } catch (err) {
    console.error('Failed to save catalog to storage:', err);
    return false;
  }
}

/**
 * Resets catalog to initial factory defaults
 */
export function resetCatalogToDefaults() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_FURNITURE_CATALOG;
}
