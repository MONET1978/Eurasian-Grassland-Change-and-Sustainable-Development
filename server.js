import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
const run = promisify(execFile);
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('.');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.geojson':'application/geo+json','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
http.createServer(async(req,res)=>{
  try {
    const url = new URL(req.url,'http://localhost');
    const pathname=decodeURIComponent(url.pathname);
    if(pathname==='/api/classification/query'){
      const lon=Number(url.searchParams.get('lon')),lat=Number(url.searchParams.get('lat'));
      if(!url.searchParams.has('lon')||!url.searchParams.has('lat')||!Number.isFinite(lon)||!Number.isFinite(lat)||Math.abs(lon)>180||Math.abs(lat)>90){res.writeHead(400).end();return;}
      try{
        const {stdout}=await run(process.env.EGDO_PYTHON||'/opt/miniconda3/bin/python',['scripts/query_raster.py',String(lon),String(lat)],{timeout:15000});
        res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(stdout);
      }catch{res.writeHead(503).end('Pixel query unavailable');}
      return;
    }
    const localFiles={'/api/classification/image':['classification.png','image/png'],'/api/classification/metadata':['classification.json','application/json']};
    if(localFiles[pathname]){
      const [name,type]=localFiles[pathname];
      const body=await readFile(resolve(root,'public/data',name));
      res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'}).end(body);return;
    }
    const file=resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    if(!['/index.html','/src/','/public/'].some(p=>pathname==='/'||pathname.startsWith(p))){res.writeHead(404).end();return;}
    const body=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(body);
  }catch{res.writeHead(404).end('Not found');}
}).listen(Number(process.env.PORT)||5173,'127.0.0.1',()=>console.log('EGDO http://localhost:5173'));
