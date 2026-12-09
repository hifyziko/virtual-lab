'use strict';

const path=require('node:path');
const {gzipSync}=require('node:zlib');

const datasets=[
  {folder:'fuze-udrzeni/atlases/',global:'HiFyzikoBendAtlases',width:4,stride:3},
  {folder:'fuze-udrzeni/helicity-chunks/',global:'HiFyzikoHelicityData',width:2,stride:6}
];

// Runs in the browser after the selected data script has loaded.
async function decodeSamples(encoded,width,stride){
  const binary=atob(encoded),compressed=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)compressed[i]=binary.charCodeAt(i);
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
  const packed=new Uint8Array(await new Response(stream).arrayBuffer());
  const length=packed.length/width;
  if(!Number.isInteger(length))throw Error('Invalid compressed sample length');
  const bytes=new ArrayBuffer(packed.length),view=new DataView(bytes);
  const read=width===4?view.getUint32.bind(view):view.getUint16.bind(view);
  const write=width===4?view.setUint32.bind(view):view.setUint16.bind(view);
  for(let i=0;i<length;i++){
    let word=0;
    for(let b=0;b<width;b++)word|=packed[b*length+i]<<(b*8);
    if(i>=stride){
      const previous=read((i-stride)*width,true);
      word=width===4?word^previous:word+previous;
    }
    write(i*width,word,true);
  }
  return bytes;
}

function packSamples(bytes,width,stride){
  const length=bytes.length/width;
  if(!Number.isInteger(length))throw Error('Invalid sample length');
  const packed=Buffer.allocUnsafe(bytes.length);
  const read=width===4?bytes.readUInt32LE.bind(bytes):bytes.readUInt16LE.bind(bytes);
  for(let i=0;i<length;i++){
    const current=read(i*width),previous=i<stride?0:read((i-stride)*width);
    const word=width===4?current^previous:current-previous;
    for(let b=0;b<width;b++)packed[b*length+i]=(word>>>(b*8))&255;
  }
  return gzipSync(packed).toString('base64');
}

function compactPagesSamples(rel,bytes){
  const format=datasets.find(({folder})=>rel.startsWith(folder)&&rel.endsWith('.js'));
  if(!format)return bytes;
  const {global,width,stride}=format,key=path.posix.basename(rel,'.js');
  const target='window.'+global+'['+JSON.stringify(key)+']';
  const prefix='window.'+global+'=window.'+global+'||{};'+target+'=';
  const source=bytes.toString('utf8').trimEnd();
  if(!source.startsWith(prefix)||!source.endsWith(';'))throw Error('Unexpected public sample format: '+rel);
  const {data,...metadata}=JSON.parse(source.slice(prefix.length,-1));
  if(typeof data!=='string')throw Error('Missing samples: '+rel);
  const payload=packSamples(Buffer.from(data,'base64'),width,stride);
  return Buffer.from(prefix+JSON.stringify(metadata)+';\n'+target+'.decode=()=>('+
    decodeSamples.toString()+')('+JSON.stringify(payload)+','+width+','+stride+');\n');
}

module.exports={compactPagesSamples};
