const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.ts') || file.endsWith('.tsx')) results.push(file);
    }
  });
  return results;
}

const files = walk('e:/tutor/tutor/tutor.Template/src');
files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  if (content.includes('http://localhost:5238')) {
    // We match 'http://localhost:5238...', "http...", or `http...`
    // And replace it with `${import.meta.env.VITE_API_BASE_URL}...`
    content = content.replace(/(['"`])http:\/\/localhost:5238(.*?)(\1)/g, '`${import.meta.env.VITE_API_BASE_URL}$2`');
    fs.writeFileSync(file, content, 'utf8');
    console.log('Updated', file);
  }
});
