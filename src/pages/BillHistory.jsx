import React, { useState } from 'react';
import { Search, Eye, Printer, Download, History, Calendar, FileText } from 'lucide-react';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';

export default function BillHistory({ bills }) {
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewBill, setViewBill] = useState(null);

  const filtered = bills.filter((b) => {
    const matchSearch = !search || b.billNumber.toLowerCase().includes(search.toLowerCase());
    const billDate = new Date(b.date);
    const matchFrom = !dateFrom || billDate >= new Date(dateFrom);
    const matchTo = !dateTo || billDate <= new Date(dateTo + 'T23:59:59');
    return matchSearch && matchFrom && matchTo;
  });

  const printBill = (bill) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>${bill.billNumber}</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 30px; max-width: 500px; margin: 0 auto; }
        h1 { text-align: center; font-size: 20px; margin-bottom: 4px; }
        .sub { text-align: center; font-size: 12px; color: #666; margin-bottom: 24px; }
        table { width: 100%; border-collapse: collapse; margin: 16px 0; }
        th, td { padding: 8px 6px; text-align: left; font-size: 13px; border-bottom: 1px solid #eee; }
        th { font-weight: 600; border-bottom: 2px solid #333; }
        .summary { margin-top: 20px; }
        .summary div { display: flex; justify-content: space-between; padding: 4px 0; font-size: 13px; }
        .grand-total { font-size: 18px; font-weight: bold; border-top: 2px solid #333; padding-top: 10px; margin-top: 10px; }
        .footer { text-align: center; margin-top: 40px; font-size: 11px; color: #999; }
      </style></head><body>
      <h1>Smart Billing System</h1>
      <div class="sub">Bill No: ${bill.billNumber}<br>${new Date(bill.date).toLocaleString()}</div>
      <table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>
      ${bill.items.map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>₹${i.unitPrice}</td><td>₹${i.total}</td></tr>`).join('')}
      </tbody></table>
      <div class="summary">
        <div><span>Subtotal</span><span>₹${bill.subtotal}</span></div>
        <div><span>Tax</span><span>₹${bill.tax}</span></div>
        <div><span>Discount</span><span>-₹${bill.discount || 0}</span></div>
        <div class="grand-total"><span>Grand Total</span><span>₹${bill.total}</span></div>
      </div>
      <div class="footer">Thank you for your purchase!</div></body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const downloadPDF = async (bill) => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Smart Billing System', 105, 20, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Bill No: ${bill.billNumber}`, 105, 28, { align: 'center' });
      doc.text(`Date: ${new Date(bill.date).toLocaleString()}`, 105, 34, { align: 'center' });

      doc.line(14, 38, 196, 38);

      autoTable(doc, {
        startY: 44,
        head: [['Item', 'Qty', 'Unit Price', 'Total']],
        body: bill.items.map((i) => [i.name, i.quantity, `₹${i.unitPrice}`, `₹${i.total}`]),
        styles: { fontSize: 10 },
        headStyles: { fillColor: [37, 99, 235] },
      });

      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(11);
      doc.text(`Subtotal: ₹${bill.subtotal}`, 140, finalY);
      doc.text(`Tax: ₹${bill.tax}`, 140, finalY + 7);
      doc.text(`Discount: -₹${bill.discount || 0}`, 140, finalY + 14);
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text(`Grand Total: ₹${bill.total}`, 140, finalY + 24);

      doc.save(`${bill.billNumber}.pdf`);
      toast.success('PDF downloaded');
    } catch (error) {
      toast.error('Failed to generate PDF');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Bill History</h1>
        <p className="page-subtitle">View and manage all generated bills</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search by bill number..."
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="date" className="input pl-10 w-40" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <span className="self-center text-text-muted text-sm">to</span>
          <div className="relative">
            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input type="date" className="input pl-10 w-40" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Bills table */}
      {filtered.length === 0 ? (
        <EmptyState icon={History} title="No bills found" message={search || dateFrom ? 'Try different filters.' : 'Generated bills will appear here.'} />
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Bill Number</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => (
                <tr key={b.id || i}>
                  <td>
                    <span className="font-semibold text-primary">{b.billNumber}</span>
                  </td>
                  <td className="text-text-secondary">{new Date(b.date).toLocaleDateString()}</td>
                  <td>
                    <Badge variant="info">{b.items?.length || 0} items</Badge>
                  </td>
                  <td className="font-bold">₹{(b.total || 0).toLocaleString()}</td>
                  <td>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setViewBill(b)} className="btn-icon" title="View">
                        <Eye size={16} />
                      </button>
                      <button onClick={() => printBill(b)} className="btn-icon" title="Print">
                        <Printer size={16} />
                      </button>
                      <button onClick={() => downloadPDF(b)} className="btn-icon text-primary hover:bg-primary-50" title="Download PDF">
                        <Download size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Bill Modal */}
      <Modal isOpen={!!viewBill} onClose={() => setViewBill(null)} title={`Bill ${viewBill?.billNumber}`} size="lg">
        {viewBill && (
          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">Date: {new Date(viewBill.date).toLocaleString()}</span>
              <Badge variant="success">Completed</Badge>
            </div>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
                </thead>
                <tbody>
                  {viewBill.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="font-medium">{item.name}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.unitPrice}</td>
                      <td className="font-semibold">₹{item.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-background rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span className="font-semibold">₹{viewBill.subtotal}</span></div>
              <div className="flex justify-between text-sm"><span>Tax</span><span className="font-semibold">₹{viewBill.tax}</span></div>
              <div className="flex justify-between text-sm"><span>Discount</span><span className="font-semibold">-₹{viewBill.discount || 0}</span></div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-border">
                <span>Grand Total</span><span className="text-primary">₹{viewBill.total}</span>
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={() => printBill(viewBill)} className="btn-secondary flex-1"><Printer size={16} /> Print</button>
              <button onClick={() => downloadPDF(viewBill)} className="btn-primary flex-1"><Download size={16} /> Download PDF</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
