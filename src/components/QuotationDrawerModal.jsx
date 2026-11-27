import React, { useState, useMemo } from 'react';
import { formatINR } from '../utils/units';
import { FURNITURE_CATEGORIES } from '../data/furnitureCatalog';
import {
  calculateQuotation,
  INSTALLATION_PERCENT,
  TAX_PERCENT
} from '../utils/quotationEngine';

export default function QuotationDrawerModal({
  isOpen,
  onClose,
  project,
  stagedItems = [],
  onUpdateStagedItems,
  selectedFurnitureId,
  onSelectFurniture,
  catalog = [],
  materials = [],
  onOpenPrintModal
}) {
  const [includeInstallation, setIncludeInstallation] = useState(false);
  const [includeTax, setIncludeTax] = useState(true);
  const [includeMaterials, setIncludeMaterials] = useState(false);
  const [viewTab, setViewTab] = useState('category'); // 'category' | 'room'

  const quote = useMemo(
    () =>
      calculateQuotation({
        stagedItems,
        rooms: project?.rooms || [],
        materials,
        includeInstallation,
        includeTax,
        includeMaterials
      }),
    [stagedItems, project?.rooms, materials, includeInstallation, includeTax, includeMaterials]
  );

  if (!isOpen) return null;

  const handleIncreaseQty = (item) => {
    const source = stagedItems.find((s) => s.productId === item.productId) || item;
    const newId = 'furn_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    onUpdateStagedItems((prev) => [
      ...prev,
      {
        ...source,
        instanceId: newId,
        position: {
          x: (source.position?.x || 0) + 0.35,
          y: source.position?.y || 0,
          z: (source.position?.z || 0) + 0.35
        }
      }
    ]);
  };

  const handleDecreaseQty = (item) => {
    if (item.instanceIds.length <= 0) return;
    const toRemoveId = item.instanceIds[item.instanceIds.length - 1];
    onUpdateStagedItems((prev) => prev.filter((s) => s.instanceId !== toRemoveId));
    if (selectedFurnitureId === toRemoveId) onSelectFurniture?.(null);
  };

  const handleRemoveProductCompletely = (item) => {
    onUpdateStagedItems((prev) => prev.filter((s) => !item.instanceIds.includes(s.instanceId)));
    if (item.instanceIds.includes(selectedFurnitureId)) onSelectFurniture?.(null);
  };

  const handleSyncWithCataloguePrices = () => {
    onUpdateStagedItems((prev) =>
      prev.map((item) => {
        const catItem = catalog.find((c) => c.id === item.productId);
        if (catItem && catItem.price) {
          return { ...item, price: catItem.price, name: catItem.name };
        }
        return item;
      })
    );
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="quotation-drawer-window" onClick={(e) => e.stopPropagation()}>
        <div className="quote-drawer-header">
          <div>
            <h2 className="quote-drawer-title">Live Project Quotation &amp; Cost Estimation</h2>
            <p className="quote-drawer-sub">
              {project?.name} · {project?.rooms?.length || 0} Rooms · {stagedItems.length} Items Staged
            </p>
          </div>
          <div className="quote-drawer-header-actions">
            <button
              type="button"
              className="btn-sync-prices"
              onClick={handleSyncWithCataloguePrices}
              title="Refresh staged item prices from latest admin catalogue"
            >
              🔄 Sync Prices
            </button>
            <button type="button" className="admin-close-btn" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        <div className="quote-drawer-subbar">
          <div className="quote-view-pills">
            <button
              type="button"
              className={`view-pill-btn ${viewTab === 'category' ? 'active' : ''}`}
              onClick={() => setViewTab('category')}
            >
              By Category
            </button>
            <button
              type="button"
              className={`view-pill-btn ${viewTab === 'room' ? 'active' : ''}`}
              onClick={() => setViewTab('room')}
            >
              Room-Wise Costing
            </button>
          </div>
        </div>

        <div className="quote-drawer-body">
          {stagedItems.length === 0 ? (
            <div className="empty-staging-card">
              <span className="empty-staging-icon">🛋️</span>
              <h4>No Furniture Staged</h4>
              <p>Add items from the right-hand Room Studio or apply a Room Theme to build your live estimate.</p>
            </div>
          ) : viewTab === 'category' ? (
            <div className="itemised-catalog-scroll">
              {FURNITURE_CATEGORIES.map((cat) => {
                const itemsInCat = quote.aggregatedItems.filter((i) => i.category === cat.id);
                if (itemsInCat.length === 0) return null;
                const catSubtotal = quote.categorySubtotals[cat.id] || 0;

                return (
                  <div key={cat.id} className="category-cost-group">
                    <div className="category-group-header">
                      <span className="category-title">
                        {cat.icon} {cat.name}
                      </span>
                      <span className="category-subtotal">{formatINR(catSubtotal)}</span>
                    </div>

                    <div className="category-items-list">
                      {itemsInCat.map((item) => (
                        <div key={item.productId} className="cost-line-item-row">
                          <div className="line-item-main">
                            <span className="item-name">{item.name}</span>
                            <span className="item-rate">{formatINR(item.unitPrice)} each</span>
                          </div>

                          <div className="line-item-qty-controls">
                            <button type="button" className="qty-btn" onClick={() => handleDecreaseQty(item)}>
                              −
                            </button>
                            <span className="qty-number">{item.quantity}</span>
                            <button type="button" className="qty-btn" onClick={() => handleIncreaseQty(item)}>
                              +
                            </button>
                          </div>

                          <div className="line-item-total">
                            <span>{formatINR(item.unitPrice * item.quantity)}</span>
                          </div>

                          <button
                            type="button"
                            className="line-item-delete"
                            onClick={() => handleRemoveProductCompletely(item)}
                            title="Remove item"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {includeMaterials && quote.materialLineItems.length > 0 && (
                <div className="category-cost-group">
                  <div className="category-group-header">
                    <span className="category-title">🪨 Surface Flooring Materials</span>
                    <span className="category-subtotal">{formatINR(quote.materialSubtotal)}</span>
                  </div>
                  <div className="category-items-list">
                    {quote.materialLineItems.map((m) => (
                      <div key={m.roomId} className="cost-line-item-row">
                        <div className="line-item-main">
                          <span className="item-name">
                            {m.roomName} · {m.materialName}
                          </span>
                          <span className="item-rate">
                            {m.areaSqFt} sq ft × {formatINR(m.ratePerSqFt)}/sq ft
                          </span>
                        </div>
                        <div className="line-item-total">
                          <span>{formatINR(m.totalCost)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="itemised-catalog-scroll">
              {quote.roomBreakdown.map((rb) => (
                <div key={rb.roomId} className="category-cost-group">
                  <div className="category-group-header">
                    <span className="category-title">
                      🏠 {rb.roomName} ({rb.areaSqFt} sq ft · {rb.itemCount} items)
                    </span>
                    <span className="category-subtotal">
                      {formatINR(rb.furnitureCost + (includeMaterials ? rb.materialCost : 0))}
                    </span>
                  </div>
                  <div className="category-items-list">
                    {rb.items.map((it) => (
                      <div key={it.instanceId} className="cost-line-item-row">
                        <div className="line-item-main">
                          <span className="item-name">{it.name}</span>
                          <span className="item-rate">{it.category}</span>
                        </div>
                        <div className="line-item-total">
                          <span>{formatINR(it.price)}</span>
                        </div>
                      </div>
                    ))}
                    {rb.items.length === 0 && (
                      <div className="cost-line-item-row">
                        <span className="item-rate">No furniture placed in this room yet.</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary & Charges Footer */}
        <div className="quote-drawer-footer">
          <div className="additional-charges-box">
            <div className="charge-toggle-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeMaterials}
                  onChange={(e) => setIncludeMaterials(e.target.checked)}
                />
                <span>Include Room Flooring Material Cost</span>
              </label>
              <span className="charge-amount">{formatINR(quote.materialSubtotal)}</span>
            </div>

            <div className="charge-toggle-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeInstallation}
                  onChange={(e) => setIncludeInstallation(e.target.checked)}
                />
                <span>Assembly &amp; Installation ({INSTALLATION_PERCENT}%)</span>
              </label>
              <span className="charge-amount">{formatINR(quote.installationCharge)}</span>
            </div>

            <div className="charge-toggle-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeTax}
                  onChange={(e) => setIncludeTax(e.target.checked)}
                />
                <span>GST / Tax ({TAX_PERCENT}%)</span>
              </label>
              <span className="charge-amount">{formatINR(quote.taxCharge)}</span>
            </div>
          </div>

          <div className="grand-total-card">
            <div className="total-row subtotal">
              <span>Furniture Subtotal:</span>
              <span>{formatINR(quote.furnitureSubtotal)}</span>
            </div>
            {includeMaterials && (
              <div className="total-row fee">
                <span>Flooring Materials:</span>
                <span>+{formatINR(quote.materialSubtotal)}</span>
              </div>
            )}
            {includeInstallation && (
              <div className="total-row fee">
                <span>Installation (5%):</span>
                <span>+{formatINR(quote.installationCharge)}</span>
              </div>
            )}
            {includeTax && (
              <div className="total-row fee">
                <span>GST (18%):</span>
                <span>+{formatINR(quote.taxCharge)}</span>
              </div>
            )}
            <div className="total-row grand">
              <span>Grand Total:</span>
              <span className="grand-amount">{formatINR(quote.grandTotal)}</span>
            </div>

            <button
              type="button"
              className="btn-export-quote-full"
              onClick={() => {
                onClose();
                onOpenPrintModal?.();
              }}
            >
              🖨️ Export / Print Detailed Quotation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
