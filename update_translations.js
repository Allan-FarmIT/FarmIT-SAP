const fs = require('fs');

const file = 'client/src/lib/translations.ts';
const content = fs.readFileSync(file, 'utf8');

// Function to add kisii and taita to a translation entry
function addMissingLanguages(match, before, after) {
  // If it already has kisii and taita, don't modify
  if (match.includes('"kisii":') && match.includes('"taita":')) {
    return match;
  }
  
  // Add placeholder translations for kisii and taita
  const lastEntry = match.trim().split(',').pop().trim();
  const base = lastEntry.split(':')[1]?.trim() || '"Translation needed"';
  
  const updated = match.trim().replace(/}$/, );
  
  return updated;
}

// Find all translation objects and add missing languages
let updatedContent = content.replace(
  /("en": "[^"]+",[\s\n]*"sw": "[^"]+",[\s\n]*"luo": "[^"]+",[\s\n]*"kikuyu": "[^"]+",[\s\n]*"kalenjin": "[^"]+",[\s\n]*"kamba": "[^"]+",[\s\n]*"maasai": "[^"]+",[\s\n]*"luhya": "[^"]+",(?![\s\n]*"kisii")(?![\s\n]*"taita")[\s\n]*"meru": "[^"]+"[\s\n]*})/g,
  (match, p1) => addMissingLanguages(match, '', '')
);

// Fix nested objects like section headers
updatedContent = updatedContent.replace(
  /(sections: {[\s\n]*[^}]*})/g,
  (match) => {
    if (match.includes('"kisii":') && match.includes('"taita":')) {
      return match;
    }
    return match.replace(/}$/, );
  }
);

fs.writeFileSync(file, updatedContent, 'utf8');
console.log('Updated translations.ts with missing language entries');
