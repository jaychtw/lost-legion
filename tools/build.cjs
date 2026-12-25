/* Run node tools/build.cjs [output.html] from anywhere. No package install. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),dest=path.resolve(process.argv[2]||path.join(root,'dist/Lost-Legion.html'));
const file=name=>fs.readFileSync(path.join(root,name),'utf8');
const assets={};
for(let name of fs.readdirSync(path.join(root,'assets')).sort()){
 if(name.endsWith('.webp'))assets[name.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(path.join(root,'assets',name)).toString('base64');
}
if(dest===path.join(root,'index.html'))throw Error('Choose a separate output file');
function inline(code,filename){
 new vm.Script(code,{filename});
 return '<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>';
}
const page=file('index.html')
 .replace('<!-- EMBED -->',()=>inline('/* '+file('vendor/THREE-LICENSE.txt')+' */\nwindow.EMBED='+JSON.stringify(assets)+';','assets'))
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>inline(file(name),name));
if(page.includes('<script src=')||Object.keys(assets).length!==6)throw Error('Check image or script manifest');
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,page);
console.log('Built '+dest+' ('+Buffer.byteLength(page)+' bytes)');
