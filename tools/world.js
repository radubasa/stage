// Build compact world data: topojson (countries only) + label points + graticule
const fs=require('fs');fs.mkdirSync(__dirname+'/../build',{recursive:true});const topo=require('../node_modules/world-atlas/countries-50m.json');
const tc=require('topojson-client');const polylabel=require('polylabel');
const g=topo.objects.countries.geometries;
g.forEach(x=>{const c=x.id||('X-'+x.properties.name.replace(/\W+/g,'')); x.properties={code:c,name:x.properties.name};delete x.id;});
const slim={type:'Topology',transform:topo.transform,arcs:topo.arcs,objects:{countries:topo.objects.countries}};
const fc=tc.feature(slim,slim.objects.countries);
function area(r){let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]-r[i][0])*(r[j][1]+r[i][1]);return Math.abs(a/2);}
const labels=[];
fc.features.forEach(f=>{const geom=f.geometry;if(!geom)return;const polys=geom.type==='Polygon'?[geom.coordinates]:geom.coordinates;
 let best=null,ba=-1,tot=0;polys.forEach(p=>{const a=area(p[0])*Math.cos((p[0][0][1])*Math.PI/180);tot+=a;if(a>ba){ba=a;best=p;}});
 const pt=polylabel(best,0.05);labels.push({type:'Feature',properties:{name:f.properties.name,code:f.properties.code,rank:Math.round(Math.log10(tot+1e-6)*100)/100},geometry:{type:'Point',coordinates:[+pt[0].toFixed(2),+pt[1].toFixed(2)]}});});
const grat=[];for(let lon=-180;lon<=180;lon+=15){const c=[];for(let lat=-85;lat<=85;lat+=5)c.push([lon,lat]);grat.push({type:'Feature',properties:{},geometry:{type:'LineString',coordinates:c}});}
for(let lat=-75;lat<=75;lat+=15){const c=[];for(let lon=-180;lon<=180;lon+=5)c.push([lon,lat]);grat.push({type:'Feature',properties:{eq:lat===0?1:0},geometry:{type:'LineString',coordinates:c}});}
const out='const WORLD_TOPO='+JSON.stringify(slim)+';\nconst WORLD_LABELS='+JSON.stringify({type:'FeatureCollection',features:labels})+';\nconst GRATICULE='+JSON.stringify({type:'FeatureCollection',features:grat})+';\n';
fs.writeFileSync(__dirname+'/../build/world.js',out);console.log('world.js',out.length,'labels',labels.length);
console.log(labels.filter(l=>['France','Norway','Chile','Croatia','United States of America','Russia','Indonesia'].includes(l.properties.name)).map(l=>l.properties.name+' '+l.geometry.coordinates+' r'+l.properties.rank).join('\n'));
