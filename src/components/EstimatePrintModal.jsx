import React from 'react';
import { formatINR } from '../utils/units';
import { FURNITURE_CATEGORIES } from '../data/furnitureCatalog';
import { calculateQuotation } from '../utils/quotationEngine';

export default function EstimatePrintModal({
  isOpen,
  onClose,
  project,
  stagedItems = [],
  materials = []
}) {
  if (!isOpen) return null;

  const quoteRef =
    'EST-' +
    String(
      Math.abs(
        ((project?.name || 'EST') + (project?.id || ''))
          .split('')
          .reduce((a, c) => (a << 5) - a + c.charCodeAt(0), 0) || 104256
      )
    ).slice(0, 6);

  const quote = calculateQuotation({
    stagedItems,
    rooms: project?.rooms || [],
    materials,
    includeInstallation: true,
    includeTax: true,
    includeMaterials: false
  });

  const items = quote.aggregatedItems;
  const totalAreaM2 = (project?.rooms || []).reduce((acc, r) => acc + r.width * r.length, 0);
  const totalAreaSqFt = Math.round(totalAreaM2 * 10.7639104);

  const quoteDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-backdrop print-modal-backdrop">
      <div className="print-modal-container">
        <div className="print-modal-top-bar no-print">
          <div className="top-bar-info">
            <span>📄 Print / Export Quotation View</span>
          </div>
          <div className="top-bar-actions">
            <button type="button" className="btn-primary print-now-btn" onClick={handlePrint}>
              🖨️ Print / Save as PDF
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        <div className="printable-quotation-sheet" id="printable-quotation">
          <div className="quote-header">
            <div className="quote-brand">
              <h2 className="quote-company-name">ARCHSTUDIO 3D · ARCHITECTURAL INTERIORS</h2>
              <p className="quote-tagline">3D Residential Space Planning &amp; Interior Design Estimation</p>
            </div>
            <div className="quote-meta-box">
              <div className="quote-ref-badge">{quoteRef}</div>
              <div className="quote-date-label">Date: {quoteDate}</div>
            </div>
          </div>

          <div className="quote-divider" />

          <div className="quote-details-grid">
            <div className="details-col">
              <span className="details-label">PROJECT NAME</span>
              <h3 className="details-val">{project?.name || 'Architectural Residence'}</h3>
              <p className="details-sub">
                Rooms: {project?.rooms?.length || 0} | Total Area: {totalAreaSqFt} sq ft ({totalAreaM2.toFixed(1)} m²)
              </p>
            </div>
            <div className="details-col align-right">
              <span className="details-label">ESTIMATE TYPE</span>
              <h3 className="details-val">Furnishing &amp; Staging Spec</h3>
              <p className="details-sub">Currency: INR (₹) | Pricing Basis: MRP</p>
            </div>
          </div>

          <table className="quote-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item Description</th>
                <th>Category</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Unit Price (₹)</th>
                <th style={{ textAlign: 'right' }}>Line Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item.productId || idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{item.name}</strong>
                  </td>
                  <td>{FURNITURE_CATEGORIES.find((c) => c.id === item.category)?.name || item.category}</td>
                  <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ textAlign: 'right' }}>{formatINR(item.unitPrice)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <strong>{formatINR(item.unitPrice * item.quantity)}</strong>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>
                    No furniture items staged in this project.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Room-wise Cost Summary */}
          {quote.roomBreakdown.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: '#334155' }}>
                Room-Wise Furnishing Breakdown
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.5rem' }}>
                {quote.roomBreakdown.map((rb) => (
                  <div
                    key={rb.roomId}
                    style={{
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      background: '#f8fafc',
                      fontSize: '0.78rem'
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{rb.roomName}</div>
                    <div style={{ color: '#64748b' }}>
                      {rb.itemCount} items · {formatINR(rb.furnitureCost)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="quote-bottom-section">
            <div className="quote-terms-box">
              <h4>Terms &amp; Specification Notes</h4>
              <ul>
                <li>Prices are inclusive of standard manufacturer warranty on modular assemblies.</li>
                <li>Delivery timeline: 3 to 4 weeks from order finalization and site measurement verification.</li>
                <li>All 3D dimensional plans are generated canonically in metres with precision tolerances.</li>
              </ul>
            </div>

            <div className="quote-totals-box">
              <div className="totals-row">
                <span>Furniture Subtotal:</span>
                <span>{formatINR(quote.furnitureSubtotal)}</span>
              </div>
              <div className="totals-row">
                <span>Installation &amp; White-Glove Assembly (5%):</span>
                <span>+{formatINR(quote.installationCharge)}</span>
              </div>
              <div className="totals-row">
                <span>Goods &amp; Services Tax (GST 18%):</span>
                <span>+{formatINR(quote.taxCharge)}</span>
              </div>
              <div className="totals-row grand-total-row">
                <span>Estimated Grand Total:</span>
                <span>{formatINR(quote.grandTotal)}</span>
              </div>
            </div>
          </div>

          <div className="quote-footer">
            <span>Generated via ArchStudio 3D Residential Planning &amp; Interior Platform</span>
            <span>Page 1 of 1</span>
          </div>
        </div>
      </div>
    </div>
  );
}
