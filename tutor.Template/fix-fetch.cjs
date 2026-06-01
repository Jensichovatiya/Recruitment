const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/pages/tutor');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Fix ${import.meta.env.VITE_TUTOR_API_URL} syntax error
  if (content.includes('fetch(${import.meta.env.VITE_TUTOR_API_URL}')) {
    content = content.replace(/fetch\(\$\{import\.meta\.env\.VITE_TUTOR_API_URL\}/g, 'fetch(`${import.meta.env.VITE_TUTOR_API_URL}');
    changed = true;
  }

  if (content.includes('${import.meta.env.VITE_TUTOR_API_URL}/api')) {
      // make sure it starts with backtick if it doesn't
      content = content.replace(/\(\$\{import\.meta\.env\.VITE_TUTOR_API_URL\}/g, '(`${import.meta.env.VITE_TUTOR_API_URL}');
      changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Fixed ${file}`);
  }
}
