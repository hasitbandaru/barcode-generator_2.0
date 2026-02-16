'use client';

import { useState, useRef } from 'react';
import Papa from 'papaparse';
import ExcelJS from 'exceljs';
import JsBarcode from 'jsbarcode';
import JSZip from 'jszip';

interface BarcodeItem {
  item: string;
  upc: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [upcColumn, setUpcColumn] = useState('UPC');
  const [itemColumn, setItemColumn] = useState('Item');
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.endsWith('.csv')) {
      setFile(droppedFile);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleFileClick = () => {
    fileInputRef.current?.click();
  };

  const generateBarcodeDataURL = (upc: string): string => {
    const canvas = document.createElement('canvas');
    try {
      JsBarcode(canvas, upc, {
        format: 'CODE128',
        width: 2,
        height: 100,
        displayValue: true,
        fontSize: 14,
        margin: 10
      });
      return canvas.toDataURL('image/png');
    } catch (err) {
      console.error('Error generating barcode:', err);
      return '';
    }
  };

  const handleGenerate = async () => {
    if (!file) return;

    setProcessing(true);
    setDownloadUrl('');

    try {
      // Parse CSV
      const text = await file.text();
      const result = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true
      });

      // Extract items with both columns
      const validItems: BarcodeItem[] = result.data
        .filter(row => row[itemColumn] && row[upcColumn])
        .map(row => ({
          item: row[itemColumn].trim(),
          upc: row[upcColumn].trim()
        }));

      if (validItems.length === 0) {
        alert(`No valid items found. Make sure columns "${itemColumn}" and "${upcColumn}" exist.`);
        setProcessing(false);
        return;
      }

      // Create ZIP
      const zip = new JSZip();
      const barcodesFolder = zip.folder('barcodes');

      // Create Excel workbook
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Barcodes');

      // Set column headers
      worksheet.columns = [
        { header: 'Item', key: 'item', width: 50 },
        { header: 'Barcode', key: 'barcode', width: 35 },
        { header: 'UPC', key: 'upc', width: 20 }
      ];

      // Style headers
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).height = 20;

      // Generate barcodes and add to Excel
      for (let i = 0; i < validItems.length; i++) {
        const item = validItems[i];

        const row = worksheet.addRow({
          item: item.item,
          upc: item.upc
        });

        // Generate barcode image
        const barcodeDataURL = generateBarcodeDataURL(item.upc);
        
        if (barcodeDataURL && barcodesFolder) {
          // Add to ZIP as PNG
          const base64Data = barcodeDataURL.split(',')[1];
          const fileName = `${item.item.replace(/[<>:"/\\|?*]/g, '_')}.png`;
          barcodesFolder.file(fileName, base64Data, { base64: true });

          // Add image to Excel
          const imageId = workbook.addImage({
            base64: barcodeDataURL,
            extension: 'png',
          });

          worksheet.addImage(imageId, {
            tl: { col: 1, row: row.number - 1 },
            ext: { width: 240, height: 100 }
          });

          row.height = 75;
        }

        if (i % 10 === 0) {
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }

      // Add Excel to ZIP
      const excelBuffer = await workbook.xlsx.writeBuffer();
      zip.file('barcodes_spreadsheet.xlsx', excelBuffer);

      // Generate ZIP
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = window.URL.createObjectURL(zipBlob);
      setDownloadUrl(url);

      // Auto download
      const a = document.createElement('a');
      a.href = url;
      a.download = 'barcodes.zip';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (err) {
      alert(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setDownloadUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-2xl">📊</div>
            <h1 className="text-xl font-semibold text-gray-900">Barcode Generator</h1>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <button className="text-blue-600 hover:text-blue-700">Generate</button>
            <button className="text-gray-600 hover:text-gray-700">Library</button>
            <a href="/api/health" className="text-gray-600 hover:text-gray-700">API health</a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Barcode Generator</h1>
          <p className="text-gray-600 text-lg">
            Upload a CSV and download a ZIP with PNG barcodes + an Excel sheet.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
          {/* Column Configuration */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                UPC column
              </label>
              <input
                type="text"
                value={upcColumn}
                onChange={(e) => setUpcColumn(e.target.value)}
                placeholder="Default: UPC"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Item column
              </label>
              <input
                type="text"
                value={itemColumn}
                onChange={(e) => setItemColumn(e.target.value)}
                placeholder="Default: Item"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* File Upload Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              isDragging
                ? 'border-blue-400 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleFileClick}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="text-gray-600 mb-2">
              Choose a CSV file
            </div>
            <div className="text-sm text-gray-500 mb-4">
              or drag and drop it here
            </div>
            {file ? (
              <div className="text-sm font-medium text-gray-900">
                {file.name}
              </div>
            ) : (
              <div className="text-sm text-gray-400">
                No file selected
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleGenerate}
              disabled={!file || processing}
              className={`flex-1 py-2.5 px-4 rounded-md font-medium transition-colors ${
                !file || processing
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {processing ? 'Processing...' : 'Generate'}
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-2.5 border border-gray-300 rounded-md font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Reset
            </button>
          </div>

          {/* Download Link */}
          {downloadUrl && (
            <div className="mt-4">
              <a
                href={downloadUrl}
                download="barcodes.zip"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Download ZIP
              </a>
            </div>
          )}
        </div>

        {/* CSV Format Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">CSV format</h2>
          <p className="text-gray-600 mb-4">
            Your CSV must have two columns (names configurable above): an item name and a value to encode.
            Rows missing either field are skipped.
          </p>
          <div className="bg-gray-900 rounded-md p-4 overflow-x-auto">
            <pre className="text-gray-100 text-sm font-mono">
              <code>Item,UPC{'\n'}Goldfish Crackers,014100086079</code>
            </pre>
          </div>
        </div>

        {/* Generated Files Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Generated files</h2>
          <p className="text-gray-600 mb-4">
            Shows files in your local <code className="bg-gray-100 px-1 rounded">barcodes/</code> folder and{' '}
            <code className="bg-gray-100 px-1 rounded">barcodes_spreadsheet.xlsx</code>.
          </p>
          
          <div className="flex gap-3 mb-4">
            <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
              Download spreadsheet
            </button>
            <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
              Refresh
            </button>
          </div>

          <input
            type="text"
            placeholder="Search"
            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <p className="text-sm text-gray-500">
            Files are processed on-demand. The response is a ZIP containing{' '}
            <code className="bg-gray-100 px-1 rounded">barcodes_spreadsheet.xlsx</code> and a{' '}
            <code className="bg-gray-100 px-1 rounded">barcodes/</code> folder of PNGs.
          </p>
        </div>
      </main>
    </div>
  );
}
