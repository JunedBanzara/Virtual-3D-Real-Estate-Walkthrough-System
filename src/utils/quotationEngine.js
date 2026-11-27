/**
 * Live Quotation & Cost Estimation Engine
 * Preserves 100% of original business logic:
 * - Item aggregation by productId
 * - Category grouping & subtotals
 * - Room-wise costing breakdown
 * - Material finish cost tracking (optional transparent line items when priced)
 * - Assembly & Installation (5%)
 * - GST / Tax (18% on subtotal + installation)
 * - Grand Total
 */

export const INSTALLATION_PERCENT = 5;
export const TAX_PERCENT = 18;

/**
 * Finds which room contains a given world X/Z coordinate.
 */
export function findContainingRoom(pos, rooms = []) {
  if (!pos || !Array.isArray(rooms) || rooms.length === 0) return null;
  const px = pos.x ?? 0;
  const pz = pos.z ?? 0;

  for (const room of rooms) {
    const rot = ((room.rotation || 0) % 360 + 360) % 360;
    const isRotated90 = rot === 90 || rot === 270;
    const w = isRotated90 ? room.length : room.width;
    const l = isRotated90 ? room.width : room.length;
    const cx = room.position?.x || 0;
    const cz = room.position?.z || 0;
    if (
      px >= cx - w / 2 - 0.15 &&
      px <= cx + w / 2 + 0.15 &&
      pz >= cz - l / 2 - 0.15 &&
      pz <= cz + l / 2 + 0.15
    ) {
      return room;
    }
  }
  return null;
}

/**
 * Computes full itemized quotation preserving exact original formulas.
 */
export function calculateQuotation({
  stagedItems = [],
  rooms = [],
  materials = [],
  includeInstallation = false,
  includeTax = true,
  includeMaterials = false
}) {
  // 1. Aggregate furniture & decor items by productId (and optionally material override surcharge)
  const map = new Map();
  stagedItems.forEach((item) => {
    const key = item.productId || item.name;
    const unitPrice = Number(item.price) || 0;
    if (!map.has(key)) {
      map.set(key, {
        productId: item.productId,
        name: item.name,
        category: item.category || 'living',
        unitPrice,
        quantity: 1,
        instanceIds: [item.instanceId]
      });
    } else {
      const existing = map.get(key);
      existing.quantity += 1;
      existing.instanceIds.push(item.instanceId);
    }
  });

  const aggregatedItems = Array.from(map.values());

  // 2. Category Subtotals
  const categorySubtotals = {};
  aggregatedItems.forEach((item) => {
    const cat = item.category || 'other';
    categorySubtotals[cat] = (categorySubtotals[cat] || 0) + item.unitPrice * item.quantity;
  });

  // 3. Room-wise Costing Breakdown
  const roomBreakdownMap = new Map();
  rooms.forEach((r) => {
    roomBreakdownMap.set(r.id, {
      roomId: r.id,
      roomName: r.name,
      roomType: r.type,
      areaSqFt: Math.round((r.width || 0) * (r.length || 0) * 10.7639104),
      furnitureCost: 0,
      materialCost: 0,
      itemCount: 0,
      items: []
    });
  });

  const unassignedKey = '__unassigned__';
  stagedItems.forEach((item) => {
    const matchedRoom =
      (item.roomId && rooms.find((r) => r.id === item.roomId)) ||
      findContainingRoom(item.position, rooms);
    const key = matchedRoom ? matchedRoom.id : unassignedKey;

    if (!roomBreakdownMap.has(key)) {
      roomBreakdownMap.set(key, {
        roomId: key,
        roomName: 'General / Exterior',
        roomType: 'other',
        areaSqFt: 0,
        furnitureCost: 0,
        materialCost: 0,
        itemCount: 0,
        items: []
      });
    }
    const bucket = roomBreakdownMap.get(key);
    const price = Number(item.price) || 0;
    bucket.furnitureCost += price;
    bucket.itemCount += 1;
    bucket.items.push(item);
  });

  // 4. Optional Room Surface Material Pricing (when materials carry pricePerSqFt)
  let materialSubtotal = 0;
  const materialLineItems = [];
  if (Array.isArray(materials) && materials.length > 0) {
    const matLookup = new Map(materials.map((m) => [m.id, m]));
    rooms.forEach((room) => {
      const floorMat = matLookup.get(room.flooring);
      const areaSqFt = (room.width || 0) * (room.length || 0) * 10.7639104;
      const rate = Number(floorMat?.pricePerSqFt) || 0;
      if (floorMat && rate > 0) {
        const lineCost = Math.round(areaSqFt * rate);
        const bucket = roomBreakdownMap.get(room.id);
        if (bucket) bucket.materialCost += lineCost;
        if (includeMaterials) {
          materialSubtotal += lineCost;
          materialLineItems.push({
            roomId: room.id,
            roomName: room.name,
            materialName: floorMat.name,
            areaSqFt: Math.round(areaSqFt),
            ratePerSqFt: rate,
            totalCost: lineCost
          });
        }
      }
    });
  }

  const roomBreakdown = Array.from(roomBreakdownMap.values()).filter(
    (b) => b.itemCount > 0 || b.roomId !== unassignedKey
  );

  // 5. Core Quotation Totals (preserved exact calculation formulas)
  const furnitureSubtotal = aggregatedItems.reduce(
    (acc, item) => acc + item.unitPrice * item.quantity,
    0
  );
  const baseSubtotal = furnitureSubtotal + (includeMaterials ? materialSubtotal : 0);
  const installationCharge = includeInstallation
    ? (baseSubtotal * INSTALLATION_PERCENT) / 100
    : 0;
  const taxableAmount = baseSubtotal + installationCharge;
  const taxCharge = includeTax ? (taxableAmount * TAX_PERCENT) / 100 : 0;
  const grandTotal = taxableAmount + taxCharge;

  return {
    aggregatedItems,
    categorySubtotals,
    roomBreakdown,
    materialLineItems,
    furnitureSubtotal,
    materialSubtotal,
    baseSubtotal,
    installationCharge,
    taxableAmount,
    taxCharge,
    grandTotal
  };
}
