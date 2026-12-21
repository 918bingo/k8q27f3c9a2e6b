import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const audio={};
for(const lang of ['zh','en']){
 const data=await readFile(new URL('audio/chant-'+lang+'.m4a',root));
 audio[lang]='data:audio/mp4;base64,'+data.toString('base64');
}
const result=await build({entryPoints:[fileURLToPath(new URL('court.js',root))],bundle:true,minify:true,write:false,define:{__COURT_AUDIO__:JSON.stringify(audio)}});
let html=await readFile(new URL('index.html',root),'utf8');
html=html.replace(/<script src="court\.bundle\.js[^"]*"><\/script>/,()=>'<script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
await writeFile(new URL('../清心庭-V21-离线预览.html',root),html);
