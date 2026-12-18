'use strict';
// Reuse the procedural solids of the measurement lessons without loading their
// instrumentation, animation loop or numerical field tables in the gallery.
const fs=require('node:fs'),path=require('node:path');
const sources={
 dynamometr:['direct-current/mereni-3d'],
 dynamo:['direct-current/dynamo-3d'],
 'vinuty-rotor':['induction/mereni-3d'],
 'vynikle-poly':['synchronous/mereni-3d','synchronous/mereni-field'],
 spmsm:['direct-current/mereni-3d']
};
module.exports=function laboratory(dir,slug){
 if(!Object.hasOwn(sources,slug))return null;
 const parts=new Map();
 for(const file of ['machine-construction/laborator','transformator/mereni-rig',...sources[slug]]){
  const source=fs.readFileSync(path.resolve(dir,'..',file+'.js'),'utf8');
  for(const [,key,block] of source.matchAll(/^\/\/ @gallery ([\w-]+)\r?\n([\s\S]*?)^\/\/ @endgallery\b/gm)){
   if(parts.has(key))throw Error('Duplicate gallery block '+key);
   parts.set(key,block);
  }
 }
 function get(key){
  if(!parts.has(key))throw Error(slug+' missing gallery block '+key);
  return parts.get(key);
 }
 const template=fs.readFileSync(path.join(dir,slug,'machine-data.js'),'utf8');
 const script=template.replace(/^ *\/\/ @include (\w+)\r?$/gm,(_,key)=>get(key));
 new (require('node:vm').Script)(script,{filename:slug+'/machine-data.js'});
 return Buffer.from(script);
};
