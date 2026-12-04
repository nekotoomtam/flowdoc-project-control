import {supported as sourceSupported} from '../plugins/flowdocmake/scripts/compatibility-profile.mjs';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,cpSync,existsSync,realpathSync,rmSync} from 'node:fs';
import {resolve,join,dirname,relative} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const repo=resolve(import.meta.dirname,'..'),sourcePlugin=join(repo,'plugins/flowdocmake');
const args=process.argv.slice(2),options={};
for(let i=0;i<args.length;i+=2){if(!['--candidate-profile','--out','--core-archive'].includes(args[i])||!args[i+1]||args[i+1].startsWith('--')||options[args[i]])throw Error('Invalid or duplicate build argument');options[args[i]]=args[i+1];}
let profile=null,plugin=sourcePlugin;
if(args.length){
 if(!options['--candidate-profile']||!options['--out']||!options['--core-archive'])throw Error('Candidate profile, output and reviewed Core archive required');
 profile=JSON.parse(readFileSync(resolve(options['--candidate-profile']),'utf8'));
 const reviewed=['flowdocmake-docx-i5-profile.json','flowdocmake-050-profile.json','flowdocmake-052-profile.json','flowdocmake-docx-run-profile.json','flowdocmake-integration-profile.json','flowdocmake-model20-profile.json','flowdocmake-model20-release-profile.json'].map(name=>JSON.parse(readFileSync(join(repo,'tests/fixtures',name),'utf8')));
 if(!reviewed.some(p=>JSON.stringify(profile)===JSON.stringify(p)))throw Error('Unknown candidate profile');
 if(createHash('sha256').update(readFileSync(resolve(options['--core-archive']))).digest('hex')!==profile.supported.coreArtifactSha256)throw Error('Reviewed Core archive hash mismatch');
 plugin=resolve(options['--out']);
 // Resolve the existing parent so junctions cannot redirect output into source/cache.
 const parent=realpathSync(dirname(plugin)),actual=join(parent,plugin.slice(dirname(plugin).length+1));
 const folded=actual.toLowerCase().replaceAll('\\','/'),repoPath=realpathSync(repo).toLowerCase().replaceAll('\\','/');
 if(existsSync(plugin)||folded===repoPath||folded.startsWith(repoPath+'/')||folded.includes('/plugins/cache/')||folded.includes('/plugins/flowdocmake'))throw Error('Candidate output must be a new isolated directory outside source and installed cache');
}
const model20Release=profile?.id==='flowdocmake';
const model20=model20Release||profile?.id==='flowdocmake-model20-candidate';
const releaseDescription='Model 20 draft authoring and PDF tasks pinned to Service 0.6.1 and Core 0.6.1; no publication.';
const releaseAuthority='Owner: FlowDoc Project Control. This guide covers FlowDocMake 0.4.0 with Model 20, Core 0.6.1 and Service 0.6.1. Core owns validation and rendering. Service owns persistence and admission. Installed runtime discovery and verified output take precedence over prose.';
const candidateAuthority='Owner: FlowDoc Project Control. This guide is for the private model20 candidate\nonly: Core0.6.0 / Service0.6.0 / schema029 and its exact reviewed archive.\nIt does not describe the currently installed package or authorize publication,\ninstallation, real-data access or a release. Core owns validation/rendering and\nService owns persistence/admission. Runtime discovery and verified output take\nprecedence over prose. The old prepared18/19 guide sources remain historical\ninputs; they are not shipped as model20 examples in this candidate.';
const roots=model20?['docs/examples/model20-authoring','docs/developer/authoring-model20','docs/domains/flowdoc-ai-template-authoring-guide-model20.md']:['docs/examples/clis-model19','docs/examples/section-area-contract-20261017','docs/developer/authoring','docs/examples/ai-template-authoring','docs/domains/flowdoc-ai-template-authoring-guide.md','docs/domains/flowdoc-area-document-transition-2026-10-14.md','docs/domains/flowdoc-template-authoring-tools-plan.md','tools/check-developer-authoring.mjs','tools/check-developer-authoring-pdf.py'];
const sourceCommit=execFileSync('git',['rev-parse','HEAD'],{cwd:repo,encoding:'utf8'}).trim();
const dirty=execFileSync('git',['status','--porcelain','--',...roots],{cwd:repo,encoding:'utf8'}).trim();
if(dirty)throw Error('Commit canonical guide sources before snapshotting');
if(profile){
 cpSync(sourcePlugin,plugin,{recursive:true});
 if(model20){
  // The output was proven new and outside source/cache above. Retire only its
  // copied references; legacy source packages remain untouched.
  const references=join(plugin,'skills/flowdocmake/references');
  if(existsSync(references)&&realpathSync(references)!==references)throw Error('Candidate reference directory must not be redirected');
  rmSync(references,{recursive:true,force:true});
  const overlay=join(repo,'plugins/flowdocmake-model20');
  for(const name of ['compatibility.mjs','candidate-entry.mjs','core-package-identity.mjs','candidate-workflow.mjs','call_tool_file.mjs'])cpSync(join(overlay,name),join(plugin,'scripts',name));
  cpSync(join(overlay,model20Release?'README.release.md':'README.md'),join(plugin,'README.md'));
  const skill=readFileSync(join(overlay,'SKILL.md'),'utf8').replace(/\r\n/g,'\n');
  writeFileSync(join(plugin,'skills/flowdocmake/SKILL.md'),model20Release
    ? skill.replace(/Owner: FlowDoc Project Control\.[\s\S]+?(?=## 0\.5\.0 authoring additions)/,[
      releaseAuthority,
      'Model 20 uses reusable section definitions and ordered occurrences, schemaVersion 1 or 2, and definition.version 1. Draft revision is separate.',
      '',
      '## Runtime compatibility',
      '',
      'Require the reviewed Core archive, the matching installed Core files, a loopback Service and the Model 20 authoring contract. MCP preview and tasks produce PDF. Service DOCX is a separate route.',
      '',
      ''
    ].join('\n'))
    : skill);
 }
 const candidate={id:profile.id,version:profile.version,...(model20?{corePackageFilesSha256:profile.corePackageFilesSha256}:{})};
 writeFileSync(join(plugin,'scripts/compatibility-profile.mjs'),`export const supported=Object.freeze(${JSON.stringify(profile.supported)});\nexport const candidate=Object.freeze(${JSON.stringify(candidate)});\n`);
 const meta=JSON.parse(readFileSync(join(plugin,'.codex-plugin/plugin.json'),'utf8'));
 writeFileSync(join(plugin,'.codex-plugin/plugin.json'),JSON.stringify({...meta,name:profile.id,version:profile.version,...(model20Release?{description:releaseDescription}:{})},null,2)+'\n');
 writeFileSync(join(plugin,'scripts/server-runtime.mjs'),readFileSync(join(sourcePlugin,'scripts/server.mjs')));
 writeFileSync(join(plugin,'scripts/server.mjs'),"import {startCandidate} from './candidate-entry.mjs';\nawait startCandidate();\n");
 const startup=model20Release?[
  "import { readFileSync } from 'node:fs';",
  "import { isAbsolute, join } from 'node:path';",
  "import { pathToFileURL } from 'node:url';",
  "const configPath = process.env.FLOWDOCMAKE_CONFIG;",
  "if (!configPath || !isAbsolute(configPath)) throw Error('FlowDocMake requires explicit absolute FLOWDOCMAKE_CONFIG');",
  "const { pluginRoot } = JSON.parse(readFileSync(configPath, 'utf8'));",
  "if (!isAbsolute(pluginRoot ?? '')) throw Error('FlowDocMake requires absolute pluginRoot');",
  "const manifest = JSON.parse(readFileSync(join(pluginRoot, '.codex-plugin/plugin.json'), 'utf8'));",
  "if (manifest.name !== "+JSON.stringify(profile.id)+" || manifest.version !== "+JSON.stringify(profile.version)+") throw Error('FlowDocMake manifest does not match this package');",
  "await import(pathToFileURL(join(pluginRoot, 'scripts/server.mjs')).href);"
 ].join('\n'):null;
 const launchArgs=startup?['--input-type=module','-e',startup]:[join(plugin,'scripts/server.mjs')];
 writeFileSync(join(plugin,'.mcp.json'),JSON.stringify({mcpServers:{[profile.id]:{command:'node',args:launchArgs}}},null,2)+'\n');
}
const files={};
function copy(path){
 const abs=join(repo,path);
 if(!/\.(md|json|mjs|py)$/.test(path)){for(const entry of readdirSync(abs,{withFileTypes:true}))copy(path+'/'+entry.name);return;}
 const mapped=model20?path.replace(/^docs\/developer\/authoring-model20(?=\/|$)/,'docs/developer/authoring').replace('docs/domains/flowdoc-ai-template-authoring-guide-model20.md','docs/domains/flowdoc-ai-template-authoring-guide.md'):path;
 const target='skills/flowdocmake/references/'+mapped;
 let text=readFileSync(abs,'utf8').replace(/\r\n/g,'\n');
 if(model20&&path.endsWith('.md'))text=text.replaceAll('authoring-model20/','authoring/').replaceAll('flowdoc-ai-template-authoring-guide-model20.md','flowdoc-ai-template-authoring-guide.md');
 if(model20Release&&path.endsWith('.md')){
  text=text.replace(candidateAuthority,releaseAuthority)
    .replace(/^# (Model20|FlowDoc model20) candidate /,'# $1 ')
    .replace('(private model20 candidate)','(Model 20)');
  if(path==='docs/developer/authoring-model20/README.md'){
   text=text.replace(/This candidate accepts[\s\S]+?whole-suite acceptance are separate\./,[
    'Draft authoring uses nodeModelVersion 20 with font schema 1 or 2 and',
    'definition.version 1. Migrate a fresh or existing Service 0.6.1 database',
    'using the Service migration command before authoring. The reviewed Core',
    'archive SHA256 is '+profile.supported.coreArtifactSha256+'.',
    'The actual installed Core package tree must match its reviewed identity.',
    'Version strings or a vendor archive alone are insufficient.'
   ].join('\n'));
  }
 }
 const bytes=Buffer.from(text,'utf8');
 mkdirSync(dirname(join(plugin,target)),{recursive:true});writeFileSync(join(plugin,target),bytes);
 files[target]=createHash('sha256').update(bytes).digest('hex');
}
for(const root of roots)copy(root);
const packageVersion=JSON.parse(readFileSync(join(plugin,'.codex-plugin/plugin.json'),'utf8')).version;
writeFileSync(join(plugin,'snapshot.json'),JSON.stringify({packageVersion,guideRelease:profile?.supported.core??sourceSupported.core,sourceCommit,files},null,2)+'\n');
if(profile){
 const inventory={};
 function walk(path=''){for(const entry of readdirSync(join(plugin,path),{withFileTypes:true})){const p=(path?path+'/':'')+entry.name;if(entry.isDirectory())walk(p);else inventory[p]=createHash('sha256').update(readFileSync(join(plugin,p))).digest('hex');}}
 walk();writeFileSync(join(plugin,'candidate-inventory.json'),JSON.stringify({profile,sourceCommit,files:inventory},null,2)+'\n');
}
console.log(JSON.stringify({sourceCommit,files:Object.keys(files).length}));
