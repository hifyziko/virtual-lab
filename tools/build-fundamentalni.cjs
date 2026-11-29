'use strict';
// Local author review. Pages uses its own explicit delivery manifest.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),source=path.join(root,'versions/vyvoj/m_files/fundamentalni');
const target=path.join(root,'versions/aktualni/web/fundamentalni');
fs.mkdirSync(target,{recursive:true});
for(const name of ['index.html','review.css','model.js','collisions.js','app.js','lessons.js','scenes.js']){
 fs.copyFileSync(path.join(source,name),path.join(target,name));
}
console.log(path.join(target,'index.html'));
