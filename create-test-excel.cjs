const XLSX = require('xlsx');

// Create a test Excel file with farmer data
const testData = [
  ['name', 'phone', 'county', 'crops', 'farmAcreage'],
  ['Excel Test Farmer', '+254712345678', 'Nairobi', 'Maize;Beans', '2.5'],
  ['Excel Jane Smith', '+254723456789', 'Nakuru', 'Potatoes;Carrots', '3.0'],
  ['Excel Peter Johnson', '+254734567890', 'Kiambu', 'Coffee;Bananas', '4.5']
];

const worksheet = XLSX.utils.aoa_to_sheet(testData);
const workbook = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(workbook, worksheet, 'Farmers');
XLSX.writeFile(workbook, 'test-production-excel.xlsx');
console.log('Created production test Excel file: test-production-excel.xlsx');