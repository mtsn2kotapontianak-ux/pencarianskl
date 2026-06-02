import fs from 'fs';
import path from 'path';

const publicDir = path.join(process.cwd(), 'public');
const sklDir = path.join(publicDir, 'skl');
const dataFile = path.join(publicDir, 'data.json');

// Pastikan folder public/skl ada
if (!fs.existsSync(sklDir)) {
  fs.mkdirSync(sklDir, { recursive: true });
  console.log('Folder public/skl berhasil dibuat.');
}

// Baca isi folder
try {
  const files = fs.readdirSync(sklDir);
  const pdfFiles = files.filter(file => file.toLowerCase().endsWith('.pdf'));
  
  const data = pdfFiles.map(file => ({
    name: file.replace('.pdf', ''),
    filename: file
  }));

  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
  console.log(`Berhasil meng-index ${pdfFiles.length} file PDF.`);
} catch (error) {
  console.error('Error saat membaca folder skl:', error);
}
