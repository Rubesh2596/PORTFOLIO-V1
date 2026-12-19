import {build} from 'esbuild'
import {copyFile,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
const root=import.meta.dirname, dest=resolve(root,'../public/breakwater')
await build({entryPoints:[resolve(root,'client/coast.ts')],bundle:true,minify:true,outfile:resolve(dest,'game.js')})
await copyFile(resolve(root,'client/style.css'),resolve(dest,'style.css'))
const html=await readFile(resolve(root,'client/index.html'),'utf8')
await writeFile(resolve(dest,'index.html'),html.replace('game.js','game.js?v=coast1').replace('style.css','style.css?v=coast1'))
