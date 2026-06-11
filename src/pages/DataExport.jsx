import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, File, Package, Users, Receipt, Bell, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';

const EXPORT_AREAS = [
  { key: 'products', label: 'Products', icon: Package, color: 'bg-success-light text-success' },
  { key: 'customers', label: 'Customers', icon: Users, color: 'bg-primary-50 text-primary' },
  { key: 'bills', label: 'Bills', icon: Receipt, color: 'bg-info-light text-info' },
  { key: 'reminders', label: 'Reminders', icon: Bell, color: 'bg-warning-light text-warning' },
  { key: 'sales', label: 'Sales Report', icon: BarChart3, color: 'bg-purple-100 text-purple-700' },
];

export default function DataExport({ products, customers, bills, reminders }) {
  const [selectedArea, setSelectedArea] = useState('products');
  const [format, setFormat] = useState('csv');

  const getExportData = (area) => {
    switch (area) {
      case 'products':
        return { headers: ['Name', 'Keyword', 'Category', 'Price', 'Tax %', 'Stock', 'Description'], rows: products.map(p => [p.name, p.keyword, p.category, p.price, p.tax || 0, p.stock, p.description || '']) };
      case 'customers':
        return { headers: ['Name', 'Mobile', 'Email', 'Address', 'Notes'], rows: (customers || []).map(c => [c.name, c.mobile || '', c.email || '', c.address || '', c.notes || '']) };
      case 'bills':
        return { headers: ['Bill Number', 'Date', 'Items', 'Subtotal', 'Tax', 'Discount', 'Total'], rows: bills.map(b => [b.billNumber, new Date(b.date).toLocaleDateString(), b.items?.length || 0, b.subtotal, b.tax, b.discount || 0, b.total]) };
      case 'reminders':
        return { headers: ['Title', 'Description', 'Due Date', 'Priority', 'Category', 'Status'], rows: reminders.map(r => [r.title, r.description || '', r.dueDate, r.priority, r.category || '', r.status || 'pending']) };
      case 'sales':
        return { headers: ['Bill Number', 'Date', 'Total', 'Items Count'], rows: bills.map(b => [b.billNumber, new Date(b.date).toLocaleDateString(), b.total, b.items?.length || 0]) };
      default:
        return { headers: [], rows: [] };
    }
  };

  const exportCSV = (data, filename) => {
    const csv = [data.headers.join(','), ...data.rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    downloadFile(csv, `${filename}.csv`, 'text/csv');
  };

  const exportExcel = async (data, filename) => {
    try {
      const XLSX = await import('xlsx');
      const ws = XLSX.utils.aoa_to_sheet([data.headers, ...data.rows]);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Data');
      XLSX.writeFile(wb, `${filename}.xlsx`);
      toast.success('Excel file downloaded');
    } catch (err) {
      toast.error('Failed to export Excel');
    }
  };

  const exportPDF = async (data, filename) => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF();
      doc.setFontSize(16);
      doc.text(filename.replace(/_/g, ' '), 14, 20);
      doc.setFontSize(10);
      doc.text(`Exported on: ${new Date().toLocaleString()}`, 14, 28);

      autoTable(doc, {
        startY: 35,
        head: [data.headers],
        body: data.rows,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [37, 99, 235] },
      });
      doc.save(`${filename}.pdf`);
      toast.success('PDF file downloaded');
    } catch (err) {
      toast.error('Failed to export PDF');
    }
  };

  const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    toast.success(`${filename} downloaded`);
  };

  const handleExport = () => {
    const data = getExportData(selectedArea);
    const filename = `${selectedArea}_export_${new Date().toISOString().split('T')[0]}`;
    if (data.rows.length === 0) { toast.error('No data to export'); return; }
    switch (format) {
      case 'csv': exportCSV(data, filename); break;
      case 'excel': exportExcel(data, filename); break;
      case 'pdf': exportPDF(data, filename); break;
    }
  };

  const currentData = getExportData(selectedArea);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="page-header">
        <h1 className="page-title">Data Export</h1>
        <p className="page-subtitle">Export your data in various formats</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — Area Selection */}
        <div className="space-y-4">
          <h3 className="font-semibold text-text-primary text-sm">Select Data</h3>
          <div className="space-y-2">
            {EXPORT_AREAS.map(area => (
              <button
                key={area.key}
                onClick={() => setSelectedArea(area.key)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all cursor-pointer text-left ${
                  selectedArea === area.key
                    ? 'border-primary bg-primary-50'
                    : 'border-border bg-white hover:border-primary/30'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${area.color}`}>
                  <area.icon size={18} />
                </div>
                <div>
                  <p className={`text-sm font-medium ${selectedArea === area.key ? 'text-primary' : 'text-text-primary'}`}>{area.label}</p>
                  <p className="text-xs text-text-muted">{getExportData(area.key).rows.length} records</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right — Format & Preview */}
        <div className="lg:col-span-2 space-y-4">
          {/* Format selection */}
          <div>
            <h3 className="font-semibold text-text-primary text-sm mb-3">Export Format</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'csv', label: 'CSV', icon: FileText, desc: 'Comma separated' },
                { key: 'excel', label: 'Excel', icon: FileSpreadsheet, desc: 'XLSX spreadsheet' },
                { key: 'pdf', label: 'PDF', icon: File, desc: 'PDF document' },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFormat(f.key)}
                  className={`p-4 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    format === f.key ? 'border-primary bg-primary-50' : 'border-border bg-white hover:border-primary/30'
                  }`}
                >
                  <f.icon size={24} className={`mx-auto mb-2 ${format === f.key ? 'text-primary' : 'text-text-muted'}`} />
                  <p className={`text-sm font-semibold ${format === f.key ? 'text-primary' : 'text-text-primary'}`}>{f.label}</p>
                  <p className="text-xs text-text-muted">{f.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-text-primary text-sm">Preview ({currentData.rows.length} records)</h3>
            </div>
            {currentData.rows.length === 0 ? (
              <p className="text-sm text-text-muted text-center py-6">No data available</p>
            ) : (
              <div className="table-container max-h-64 overflow-auto">
                <table className="table text-xs">
                  <thead>
                    <tr>{currentData.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {currentData.rows.slice(0, 5).map((row, i) => (
                      <tr key={i}>{row.map((cell, j) => <td key={j} className="truncate max-w-[120px]">{cell}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {currentData.rows.length > 5 && (
              <p className="text-xs text-text-muted text-center mt-2">Showing 5 of {currentData.rows.length} records</p>
            )}
          </div>

          <button onClick={handleExport} className="btn-primary w-full py-3" disabled={currentData.rows.length === 0}>
            <Download size={18} /> Export {EXPORT_AREAS.find(a => a.key === selectedArea)?.label} as {format.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
