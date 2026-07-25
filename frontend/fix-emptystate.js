const fs = require('fs');
const path = require('path');

function walk(dir) {
  fs.readdirSync(dir).forEach(f => {
    let p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.jsx')) {
      let content = fs.readFileSync(p, 'utf8');
      let changed = false;
      
      if (content.includes('icon=""')) {
        content = content.replace(/icon=""/g, 'icon={<Sparkles size={48} className="text-rose-200" />}');
        if (!content.includes('Sparkles')) {
          if (content.includes('lucide-react')) {
            content = content.replace(/} from 'lucide-react';/, ', Sparkles } from \'lucide-react\';');
          } else {
            content = "import { Sparkles } from 'lucide-react';\n" + content;
          }
        }
        changed = true;
      }
      
      if (changed) {
        fs.writeFileSync(p, content, 'utf8');
        console.log('Fixed EmptyState in:', p);
      }
    }
  });
}
walk('./src');
