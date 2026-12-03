const regions={
 eurasia:{center:[75,47],name:'The grasslands of Eurasia'},
 mongolia:{center:[105,46],zoom:3.9,name:'Mongolian Plateau',source:'case-mongolia',link:'Read the groundwater case study'},
 kazakhstan:{center:[68,49],zoom:4,name:'Kazakh Steppe',source:'greenness-context',link:'Read the greenness analysis'},
 pontic:{center:[40,47],zoom:4,name:'Pontic–Caspian region'},
 qumalai:{center:[96,34.5],zoom:5.7,name:'Qumalai and surrounding plateau',source:'case-qumalai',link:'Read the Qumalai case study'},
 aral:{center:[60,45],zoom:5.4,name:'Aral Sea region',source:'case-kazakhstan',link:'Read the Kazakhstan restoration case'},
 'central-asia':{center:[66,43],zoom:4,name:'Arid Central Asia',source:'greenness-context',link:'Read the greenness analysis'},
 'north-china':{center:[113,41],zoom:4.3,name:'Northern China',source:'greenness-context',link:'Read the greenness analysis'}
};
const status=document.querySelector('#map-status');
const layersPanel=document.querySelector('#atlas-layers');
const layersToggle=document.querySelector('#layers-toggle');
const selection=document.querySelector('#selection');

function setLayersOpen(open){
 layersPanel.hidden=!open;
 layersToggle.setAttribute('aria-expanded',String(open));
 if(open)document.querySelector('#layers-close').focus();
 else layersToggle.focus();
}

layersToggle.addEventListener('click',()=>setLayersOpen(layersPanel.hidden));
document.querySelector('#layers-close').addEventListener('click',()=>setLayersOpen(false));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape' && !layersPanel.hidden)setLayersOpen(false);
});
const regionSelect=document.querySelector('#region');
const contextLink=document.querySelector('#selection-context');
const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const researchContexts={greenness:{source:'greenness-context',link:'Read the greenness analysis'}};
const tourPanel=document.querySelector('.tour-panel');
const tourStart=document.querySelector('#tour-start');
const tourTitle=document.querySelector('#tour-title');
const tourPrevious=document.querySelector('#tour-previous');
const tourNext=document.querySelector('#tour-next');
const tourStops=[
 {key:'central-asia',title:'Arid Central Asia',text:'The white paper reports persistent browning in the arid core of Central Asia over 2001–2022. The pattern varies locally.'},
 {key:'mongolia',title:'Mongolian Plateau',text:'The report describes widespread greening on the Mongolian Plateau. Its groundwater case draws on a separate storage analysis and addresses water-use pressures.'},
 {key:'north-china',title:'Northern China',text:'The report describes strong greening across much of northern China. Changes in satellite-observed greenness alone cannot identify changes in plant community composition.'}
];
function showTour(index){
 const stop=tourStops[index];
 tourPanel.hidden=!stop;
 if(!stop)return;
 document.querySelector('#tour-progress').textContent='GRASSLAND CHANGE · '+(index+1)+' OF '+tourStops.length;
 tourTitle.textContent=stop.title;
 document.querySelector('#tour-summary').textContent=stop.text;
 const previous=tourStops[index-1];
 const next=tourStops[index+1];
 tourPrevious.hidden=!previous;
 if(previous)tourPrevious.href='#explore/tour/'+previous.key;
 tourNext.href=next?'#explore/tour/'+next.key:'#explore';
 tourNext.textContent=next?'Next →':'Finish tour';
}
function closeTour(){
 history.replaceState(history.state,'','#explore/'+activeRegion+'/greenness');
 showTour(-1);
 tourStart.focus({preventScroll:true});
}
document.querySelector('#tour-close').addEventListener('click',closeTour);
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!tourPanel.hidden&&tourPanel.contains(document.activeElement))closeTour();
});
let map, metadata, activeRegion='eurasia', activeContext, requestNumber=0;
function showOverview(duration=0){
 const [west,south,east,north]=metadata.bounds;
 const width=map.getContainer().clientWidth;
 const zoom=Math.min(2.85,Math.log2(width*.82*360/(512*(east-west))));
 map.easeTo({center:[(west+east)/2,(south+north)/2],zoom,bearing:0,pitch:0,duration});
}
function updateContext(region){
 contextLink.href='#'+(region.source||'mapping-heading');
 contextLink.textContent=(region.link||'Read the mapping methods')+' ↓';
}
function showRegion(key,animate=false,context){
 const region=regions[key];
 activeRegion=key;
 activeContext=context;
 requestNumber++;
 regionSelect.value=key;
 selection.hidden=key==='eurasia';
 selection.querySelector('strong').textContent=region.name;
 selection.querySelector('.eyebrow').textContent='REGIONAL CONTEXT';
 selection.querySelector('p').textContent='The map shows grassland classification for this area. Select a location to read its original raster value.';
 updateContext(activeContext||region);
 if(!map)return;
 const duration=animate&&!prefersReducedMotion.matches?700:0;
 if(key==='eurasia')showOverview(duration);
 else map.easeTo({center:region.center,zoom:region.zoom,bearing:0,pitch:0,duration});
}
function syncAtlasLink(animate=false){
 const hash=window.location.hash;
 const [,key,context]=hash.split('/');
 const tourIndex=key==='tour'?tourStops.findIndex(stop=>stop.key===context):-1;
 showTour(tourIndex);
 if(hash==='#explore'||!hash){
  showRegion('eurasia',animate);
  return;
 }
 if(!hash.startsWith('#explore/'))return;
 if(tourIndex>=0){
  showRegion(context,animate,researchContexts.greenness);
  selection.hidden=true;
 }else{
  if(!Object.hasOwn(regions,key))return;
  showRegion(key,animate,Object.hasOwn(researchContexts,context)?researchContexts[context]:undefined);
 }
 document.querySelector('#explore').scrollIntoView({behavior:animate&&!prefersReducedMotion.matches?'smooth':'instant'});
 (tourIndex>=0?tourTitle:document.querySelector('#atlas-title')).focus({preventScroll:true});
}
window.addEventListener('hashchange',()=>syncAtlasLink(true));
syncAtlasLink();
const mapCases=[
 {
  key:'qumalai',label:'Qumalai',title:'Clean energy and grazing in Qumalai',
  text:'On the Qinghai–Tibetan Plateau, the pilot paired household solar power with seasonal pasture rotation. Replacing yak dung fuel allowed more dung to be returned to pastures.',
  credit:'White paper §6.1.1 · Approximate case location',
  photo:{
   file:'qumalai-chumar-river.jpg',alt:'Chumar River and a bridge on the plateau in Qumalai County',
   caption:'Chumar River, Qumalai County',author:'Liuxingy',
   source:'https://commons.wikimedia.org/wiki/File:曲麻莱_在109国道上看楚玛尔河.jpg',
   license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'
  }
 },
 {
  key:'aral',label:'Kazakhstan',title:'Restoring desert pastures in Kazakhstan',
  text:'The white paper describes grazing rotation, native reseeding and Haloxylon shelterbelts. This marker locates the Aral Sea restoration example discussed in the case.',
  credit:'White paper §6.1.2 · Approximate Aral Sea location',
  photo:{
   file:'north-aral-sea-2013.jpg',alt:'Aerial view of the North Aral Sea shoreline and its shallow waters',
   caption:'North Aral Sea, 2013',author:'Obakeneko',
   source:'https://commons.wikimedia.org/wiki/File:Aerial_view_of_North_Aral_Sea_in_2013_(1).jpg',
   license:'CC BY 3.0',licenseUrl:'https://creativecommons.org/licenses/by/3.0/'
  }
 },
 {
  key:'mongolia',label:'Groundwater',title:'Mongolian Plateau groundwater depletion',
  text:'The white paper cites an estimated decline in groundwater storage of 2.96 mm per year across the Mongolian Plateau from April 2002 to December 2023. Rates vary locally. The case discusses water-use monitoring and enforcement.',
  credit:'White paper §6.2.1 · Regional estimate and approximate location'
 }
];

function buildCasePhoto(photo){
 const figure=document.createElement('figure');
 figure.className='map-case-photo';
 const image=document.createElement('img');
 image.src='public/images/cases/'+photo.file;
 image.alt=photo.alt;
 image.decoding='async';
 const caption=document.createElement('figcaption');
 const photoLink=document.createElement('a');
 photoLink.href=photo.source;
 photoLink.target='_blank';
 photoLink.rel='noopener';
 photoLink.textContent=photo.author;
 const licenseLink=document.createElement('a');
 licenseLink.href=photo.licenseUrl;
 licenseLink.target='_blank';
 licenseLink.rel='noopener';
 licenseLink.textContent=photo.license;
 caption.append(photo.caption+' · ',photoLink,' · ',licenseLink,' · Resized and cropped for display');
 figure.append(image,caption);
 return figure;
}

function addCaseMarkers(){
 let active;
 const markers=[];
 function closeActive(){
  if(!active)return;
  const previous=active;
  active=undefined;
  previous.popup.remove();
  previous.button.setAttribute('aria-expanded','false');
  clearTimeout(previous.timer);
 }
 for(const study of mapCases){
  const region=regions[study.key];
  const button=document.createElement('button');
  button.type='button';
  button.className='case-marker';
  button.textContent=study.label;
  button.setAttribute('aria-label',study.title);
  button.setAttribute('aria-expanded','false');

  const content=document.createElement('article');
  content.className='map-case-card';
  content.id='map-case-'+study.key;
  button.setAttribute('aria-controls',content.id);
  const title=document.createElement('h2');
  title.textContent=study.title;
  const summary=document.createElement('p');
  summary.textContent=study.text;
  const credit=document.createElement('small');
  credit.textContent=study.credit;
  const link=document.createElement('a');
  link.href='#'+region.source;
  link.textContent='Read the case study ↓';
  if(study.photo)content.append(buildCasePhoto(study.photo));
  content.append(title,summary,credit,link);

  const popup=new maplibregl.Popup({className:'map-case-popup',offset:17,closeButton:false,closeOnClick:false,focusAfterOpen:false,maxWidth:'min(300px, calc(100vw - 36px))'})
   .setLngLat(region.center).setDOMContent(content);
  const item={button,popup,timer:undefined,pinned:false};
  markers.push(item);

  const open=()=>{
   clearTimeout(item.timer);
   if(active===item)return;
   closeActive();
   item.pinned=false;
   active=item;
   popup.addTo(map);
   button.setAttribute('aria-expanded','true');
  };
  const scheduleClose=()=>{
   clearTimeout(item.timer);
   item.timer=setTimeout(()=>{
    if(active===item&&!item.pinned&&!content.contains(document.activeElement)&&
      document.activeElement!==button&&!button.matches(':hover')&&!content.matches(':hover'))closeActive();
   },250);
  };
  button.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')open();});
  button.addEventListener('pointerleave',scheduleClose);
  button.addEventListener('blur',scheduleClose);
  button.addEventListener('click',event=>{
   event.stopPropagation();
   if(active===item&&item.pinned){closeActive();return;}
   open();
   item.pinned=true;
   if(event.detail===0)link.focus();
  });
  content.addEventListener('pointerenter',()=>clearTimeout(item.timer));
  content.addEventListener('pointerleave',scheduleClose);
  content.addEventListener('focusout',scheduleClose);
  content.addEventListener('click',event=>event.stopPropagation());
  link.addEventListener('click',closeActive);

  new maplibregl.Marker({element:button,anchor:'center',occludedOpacity:0})
   .setLngLat(region.center).addTo(map);
 }
 map.on('click',closeActive);
 map.on('movestart',closeActive);
 map.on('render',()=>{
  for(const item of markers){
   const occluded=item.button.style.opacity==='0';
   item.button.tabIndex=occluded?-1:0;
  }
 });
 document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!active)return;
  const {button}=active;
  const restoreFocus=active.popup.getElement()?.contains(document.activeElement);
  closeActive();
  if(restoreFocus)button.focus();
 });
}
function enableAtlasWheelHandoff(){
 const research=document.querySelector('#understand');
 const canvas=map.getCanvas();
 const atMinimum=()=>{
  // The projection and viewport can raise the configured minimum zoom.
  const minimum=map.transform.getConstrained(map.getCenter(),map.getMinZoom()).zoom;
  return map.getZoom()<=minimum+0.001;
 };
 let lastDownwardWheel=-Infinity;
 let lastHandoff=-Infinity;

 function revealResearch(){
  lastDownwardWheel=-Infinity;
  const now=performance.now();
  if(now-lastHandoff<700)return;
  const atlas=map.getContainer().getBoundingClientRect();
  if(atlas.bottom<=0||atlas.top>=window.innerHeight||research.getBoundingClientRect().top<=0)return;
  lastHandoff=now;
  research.scrollIntoView({behavior:'instant',block:'start'});
 }

 map.on('wheel',event=>{
  const wheel=event.originalEvent;
  const downward=wheel.target===canvas&&wheel.deltaY>Math.abs(wheel.deltaX)&&
   !wheel.ctrlKey&&!wheel.metaKey&&!wheel.altKey&&!wheel.shiftKey;
  lastDownwardWheel=downward?performance.now():-Infinity;
  if(!downward||!atMinimum())return;
  event.preventDefault();
  wheel.preventDefault();
  revealResearch();
 });

 map.on('zoomend',()=>{
  if(atMinimum()&&performance.now()-lastDownwardWheel<550)revealResearch();
 });
}

const mercatorY=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
let previewLookup=null;
async function loadPreviewLookup(){
 if(previewLookup)return previewLookup;
 const image=new Image();
 image.src='public/data/classification.png';
 await image.decode();
 const canvas=document.createElement('canvas');
 canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
 const context=canvas.getContext('2d',{willReadFrequently:true});
 context.drawImage(image,0,0);
 const pixels=context.getImageData(0,0,canvas.width,canvas.height).data;
 const byColor=new Map();
 for(const entry of metadata.palette){
  const key=(parseInt(entry.color.slice(1,3),16)<<16)|(parseInt(entry.color.slice(3,5),16)<<8)|parseInt(entry.color.slice(5,7),16);
  byColor.set(key,entry.code);
 }
 previewLookup={width:canvas.width,height:canvas.height,pixels,byColor};
 return previewLookup;
}
async function queryPreviewPixel(lng,lat){
 const lookup=await loadPreviewLookup();
 const [west,south,east,north]=metadata.bounds;
 if(lng<west||lng>east||lat<south||lat>north)return{code:null,status:'outside_extent'};
 const x=(lng-west)/(east-west);
 const y=(mercatorY(north)-mercatorY(lat))/(mercatorY(north)-mercatorY(south));
 const column=Math.min(lookup.width-1,Math.max(0,Math.floor(x*lookup.width)));
 const row=Math.min(lookup.height-1,Math.max(0,Math.floor(y*lookup.height)));
 const offset=(row*lookup.width+column)*4;
 if(lookup.pixels[offset+3]===0)return{code:null,status:'nodata'};
 const key=(lookup.pixels[offset]<<16)|(lookup.pixels[offset+1]<<8)|lookup.pixels[offset+2];
 const code=lookup.byColor.get(key);
 return code===undefined?{code:null,status:'unmapped'}:{code,status:'display_preview'};
}

// 天地图 tk 需在控制台申请并绑定部署域名；留空时回退到 Natural Earth 底图。
const TIANDITU_TK='';
const tiandituTiles=layer=>Array.from({length:8},(_,i)=>`https://t${i}.tianditu.gov.cn/${layer}_w/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=${TIANDITU_TK}`);

async function startMap(){
 try{
  const response=await fetch('public/data/classification.json');
  if(!response.ok)throw new Error('Classification metadata unavailable');
  metadata=await response.json();
  const legend=document.querySelector('.legend');legend.replaceChildren();
  for(const entry of metadata.palette){const row=document.createElement('div');const swatch=document.createElement('i');swatch.style.background=entry.color;row.append(swatch,document.createTextNode(entry.code+' · '+entry.label));legend.append(row);}
  document.querySelector('#legend-search').addEventListener('input',e=>{const q=e.target.value.toLowerCase();for(const row of legend.children)row.hidden=!row.textContent.toLowerCase().includes(q);});
  if(!window.maplibregl)throw new Error('Map engine unavailable');
  const attribution=TIANDITU_TK?'天地图 · 项目分类':'Natural Earth · Project classification';
  const style=TIANDITU_TK?{version:8,sources:{'tdt-base':{type:'raster',tiles:tiandituTiles('vec'),tileSize:256},'tdt-anno':{type:'raster',tiles:tiandituTiles('cva'),tileSize:256}},layers:[{id:'background',type:'background',paint:{'background-color':'#dde5e8'}},{id:'tdt-base',type:'raster',source:'tdt-base'},{id:'boundaries',type:'raster',source:'tdt-anno'}]}:{version:8,sources:{countries:{type:'geojson',data:'public/data/natural-earth-countries.geojson'}},layers:[{id:'water',type:'background',paint:{'background-color':'#14242d'}},{id:'land',type:'fill',source:'countries',paint:{'fill-color':'#37484c'}},{id:'boundaries',type:'line',source:'countries',paint:{'line-color':'#94a7a8','line-width':.6,'line-opacity':.37}}]};
  map=new maplibregl.Map({container:'map',center:regions.eurasia.center,zoom:2.2,maxZoom:10,attributionControl:false,style});
  enableAtlasWheelHandoff();
  map.addControl(new maplibregl.NavigationControl({showCompass:false}));
  map.addControl(new maplibregl.AttributionControl({customAttribution:attribution,compact:true}));
  map.on('error',()=>{status.textContent='A map resource could not load. Reload to retry.';});
  map.on('load',()=>{
   const [west,south,east,north]=metadata.bounds;
   showRegion(activeRegion,false,activeContext);
   if(!tourPanel.hidden)selection.hidden=true;
   map.addSource('classification',{type:'image',url:'public/data/classification.png',coordinates:[[west,north],[east,north],[east,south],[west,south]]});
   map.addLayer({id:'formation',type:'raster',source:'classification',paint:{'raster-opacity':Number(document.querySelector('#opacity').value),'raster-resampling':'nearest','raster-fade-duration':0}},'boundaries');
   map.setLayoutProperty('formation','visibility',document.querySelector('#formation').checked?'visible':'none');
   addCaseMarkers();
   status.textContent='Grassland alliances · Model estimates';
  });
  map.on('click',async e=>{
   if(!document.querySelector('#formation').checked)return;
   const current=++requestNumber;
   selection.hidden=false;
   updateContext(activeContext||regions[activeRegion]);
   selection.querySelector('p').textContent='';
   const {lng,lat}=e.lngLat.wrap();
   const coordinates=lng.toFixed(4)+'°, '+lat.toFixed(4)+'° (lon, lat)';
   document.querySelector('#selection .eyebrow').textContent='MODEL ESTIMATE · DISPLAY PREVIEW';
   document.querySelector('#selection strong').textContent='Reading classification…';
   try{
    const pixel=await queryPreviewPixel(lng,lat);if(current!==requestNumber)return;
    const entry=metadata.palette.find(x=>x.code===pixel.code);
    document.querySelector('#selection strong').textContent=pixel.code===null?(pixel.status==='nodata'?'NoData':pixel.status==='outside_extent'?'Outside raster extent':'No classification value'):(entry?.label||'Unmapped code '+pixel.code);
    document.querySelector('#selection p').textContent=(pixel.code===null?'No classification value.':'Class '+pixel.code+' · QGIS symbleEA. ')+coordinates+'. Query follows the display preview (about 3 km). Observation period and accuracy metadata not supplied.';
   }catch{if(current===requestNumber)document.querySelector('#selection strong').textContent='Pixel query unavailable. Try again.';}
  });
 }catch(error){status.textContent=error.message+' · Check the deployment files.';}
}
startMap();
regionSelect.addEventListener('change',event=>{
 const key=event.target.value;
 const hash=key==='eurasia'?'#explore':'#explore/'+key;
 history.replaceState(history.state,'',hash);
 showTour(-1);
 showRegion(key,true);
});
for(const name of ['formation','borders'])document.querySelector('#'+name).addEventListener('change',e=>{const id=name==='borders'?'boundaries':'formation';if(map?.getLayer(id))map.setLayoutProperty(id,'visibility',e.target.checked?'visible':'none');});
document.querySelector('#opacity').addEventListener('input',e=>{if(map?.getLayer('formation'))map.setPaintProperty('formation','raster-opacity',Number(e.target.value));});
for(const mode of ['flat','globe'])document.querySelector('#'+mode).addEventListener('click',()=>{if(!map)return;map.setProjection({type:mode==='globe'?'globe':'mercator'});for(const id of ['flat','globe'])document.querySelector('#'+id).setAttribute('aria-pressed',String(id===mode));});
document.querySelector('#reset').addEventListener('click',()=>{
 if(window.location.hash.startsWith('#explore/')){
  history.replaceState(history.state,'','#explore');
 }
 showTour(-1);
 showRegion('eurasia',true);
});
const scenarios={climate:['How might climate variability affect grasslands?','A future assessment would combine explicit climate scenarios with vegetation observations and model uncertainty.'],grazing:['How might grazing management affect recovery?','A future assessment would need stocking rates, seasonal grazing patterns and independent ecological observations.'],restoration:['Where could restoration be evaluated?','A future assessment would need degradation baselines, restoration interventions and spatially independent validation.']};
document.querySelector('#scenario').addEventListener('change',e=>{const [title,text]=scenarios[e.target.value];document.querySelector('#scenario-title').textContent=title;document.querySelector('#scenario-text').textContent=text;});
