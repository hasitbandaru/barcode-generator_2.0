# 📊 Barcode Generator - Exact Replica

An exact replica of the barcode generator web application. Upload a CSV and download a ZIP with PNG barcodes + an Excel sheet.

## Features

- ✅ Exact UI replica of the original design
- 📤 CSV file upload with drag & drop support
- 🔧 Configurable column names (UPC and Item)
- 📊 Generates Excel spreadsheet with embedded barcodes
- 🖼️ Individual PNG barcode images
- 📦 Downloads everything as a ZIP file
- 🎨 Clean, professional interface

## Getting Started

### Local Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

### CSV Format

Your CSV must have two columns (default names: `Item` and `UPC`):

```csv
Item,UPC
Goldfish Crackers,014100086079
Chocolate Bar,012345678901
```

## Deploy to Vercel

### Method 1: GitHub (Recommended)

1. Create a new GitHub repository
2. Push this code:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
3. Go to [vercel.com](https://vercel.com)
4. Click "Import Project"
5. Select your GitHub repository
6. Click "Deploy"

### Method 2: Vercel CLI

```bash
npm install -g vercel
vercel
```

### Method 3: Drag & Drop

1. Zip this folder
2. Go to [vercel.com/new](https://vercel.com/new)
3. Drag and drop the zip file
4. Deploy!

## Tech Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **ExcelJS** - Excel file generation
- **JsBarcode** - Barcode generation
- **PapaParse** - CSV parsing
- **JSZip** - ZIP file creation

## Project Structure

```
barcode-generator-web/
├── app/
│   ├── api/
│   │   └── health/
│   │       └── route.ts       # API health check
│   ├── page.tsx               # Main page
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Global styles
├── public/                    # Static files
├── package.json               # Dependencies
├── next.config.js             # Next.js config
├── tailwind.config.js         # Tailwind config
└── tsconfig.json              # TypeScript config
```

## Usage

1. **Configure Columns** (optional)
   - Set the UPC column name (default: "UPC")
   - Set the Item column name (default: "Item")

2. **Upload CSV**
   - Click to browse or drag & drop
   - File must be .csv format

3. **Generate**
   - Click "Generate" button
   - Wait for processing
   - ZIP file downloads automatically

4. **Output**
   - `barcodes_spreadsheet.xlsx` - Excel with barcodes
   - `barcodes/` folder - Individual PNG images

## API Endpoints

- `GET /api/health` - Health check endpoint

## License

MIT

---

Made with ❤️ - Exact replica of the original design
