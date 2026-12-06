#!/usr/bin/env python3
"""Read-only structural/coverage checks for docs/all; never imports application code."""
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit
ROOT = Path(__file__).resolve().parents[3]
DOCS = ROOT/'docs/all'
errors=[]
stats={}
def fail(message): errors.append(message)
def normalize_table_padding(text):
 # Biome aligns Markdown columns; ignore padding without changing escaped pipes.
 return '\n'.join(
  re.sub(r'[ \t]*(?<!\\)\|[ \t]*', ' | ', line) if line.startswith('|') else line
  for line in text.split('\n')
 )
markdown=sorted(DOCS.rglob('*.md'))
links=0
for path in markdown:
 text=path.read_text()
 rel=path.relative_to(ROOT)
 if not text.endswith('\n'): fail(f'{rel}: thiếu newline cuối')
 fence=None
 for n,line in enumerate(text.splitlines(),1):
  if line.rstrip()!=line: fail(f'{rel}:{n}: trailing whitespace')
  m=re.match(r'^\s*([§~]{3,})(.*)$'.replace('§',chr(96)),line)
  if m:
   token,tail=m.groups()
   if len(set(token))!=1: continue
   if fence is None: fence=(token[0],len(token))
   elif token[0]==fence[0] and len(token)>=fence[1] and not tail.strip(): fence=None
   continue
  if fence: continue
  for target in re.findall(r'\[[^\]]*\]\(([^)]+)\)',line):
   target=target.strip().strip('<>')
   if not target or target.startswith('#'): continue
   parsed=urlsplit(target)
   if parsed.scheme: continue
   pathname=unquote(parsed.path)
   if not pathname: continue
   links+=1
   destination=(path.parent/pathname).resolve()
   if not destination.exists(): fail(f'{rel}:{n}: liên kết không tồn tại: {target}')
 if fence: fail(f'{rel}: code fence chưa đóng')
stats['markdown_files']=len(markdown)
stats['local_links']=links
main=sorted(DOCS.glob('[0-9][0-9]-*.md'))
plans=sorted((DOCS/'plans').glob('2026-12-05-*.md'))
if len(main)!=18: fail(f'Cần18tài liệu chính, có{len(main)}')
if len(plans)!=8: fail(f'Cần8plan, có{len(plans)}')
stats['main_documents']=len(main); stats['plans']=len(plans)
for p in main:
 text=p.read_text()
 if '05/12/2026' not in text: fail(f'{p.name}: thiếu ngày đối chiếu')
 if not re.search('cập nhật|Cập nhật',text): fail(f'{p.name}: thiếu hướng dẫn cập nhật')
 if not re.search('Nguồn|nguồn',text): fail(f'{p.name}: thiếu nguồn')
for p in plans:
 text=p.read_text()
 if 'Trình tự đối chiếu riêng' not in text: fail(f'{p.name}: thiếu quy trình riêng')
 for target in re.findall(r'\*\*Files — Create:\*\* (docs/all/[^.\n]+\.md)',text):
  if not (ROOT/target).exists(): fail(f'{p.name}: đầu ra chưa có: {target}')
api=(DOCS/'06-api-http.md').read_text()
rows={}
for line in api.splitlines():
 cols=[v.strip() for v in line.split('|')]
 if len(cols)>=7 and cols[1] in {'GET','POST','PATCH','DELETE','PUT','HEAD','OPTIONS'}:
  key=(cols[1],cols[2])
  if key in rows: fail(f'API table trùng{key}')
  rows[key]=(int(cols[3]),cols[4],int(cols[5]))
controllers=sorted((ROOT/'backend/src').rglob('*.controller.ts'))
routes={}
status_codes={'OK':200,'CREATED':201,'NO_CONTENT':204,'ACCEPTED':202}
for path in controllers:
 source=path.read_text()
 prefix=re.search(r'@Controller\((?:["\x27]([^"\x27]*)["\x27])?\)',source)
 if not prefix: fail(f'Không parse được Controller{path}'); continue
 prefix=prefix.group(1) or ''
 class_pos=source.index('export class')
 header=source[:class_pos]
 class_guard=re.search(r'@UseGuards\((.*?)\)',header,re.S)
 hits=list(re.finditer(r'^  @(Get|Post|Patch|Delete|Put|Head|Options)\((?:["\x27]([^"\x27]*)["\x27])?\)',source,re.M))
 for i,hit in enumerate(hits):
  segment=source[hit.end():hits[i+1].start() if i+1<len(hits) else len(source)]
  method=hit.group(1).upper()
  route='/api/v1' + ('/'+prefix if prefix else '') + ('/'+hit.group(2) if hit.group(2) else '')
  status=201 if method=='POST' else 200
  explicit=re.search(r'@HttpCode\((?:HttpStatus\.)?(\w+)\)',segment)
  if explicit:
   name=explicit.group(1)
   status=int(name) if name.isdigit() else status_codes[name]
  g=re.search(r'@UseGuards\((.*?)\)',segment,re.S) or class_guard
  guard='O' if g and 'OptionalJwtAuthGuard' in g.group(1) else 'J' if g and 'JwtAuthGuard' in g.group(1) else '—'
  limit=re.search(r'@Throttle\(\{ default: \{ limit: (\d+), ttl: (\d+) \} \}\)',segment)
  rate=int(limit.group(1)) if limit else 100
  if limit and int(limit.group(2))!=60000: fail(f'Route{route}: TTL không còn60000')
  key=(method,route)
  if key in routes: fail(f'Controller route trùng{key}')
  routes[key]=(status,guard,rate)
for key,value in routes.items():
 if rows.get(key)!=value: fail(f'Route{key}: source{value}, docs{rows.get(key)}')
for key in rows.keys()-routes.keys(): fail(f'API table dư route{key}')
stats['controllers']=len(controllers); stats['routes']=len(routes)
schema=(ROOT/'backend/src/prisma/contract.prisma').read_text()
ref=normalize_table_padding((DOCS/'reference/schema.md').read_text())
blocks=re.findall(r'^(model|enum)\s+(\w+)\s*\{(.*?)^\}',schema,re.M|re.S)
field_count=0
for kind,name,body in blocks:
 if f'## {name}\n' not in ref: fail(f'Thiếu{kind}{name}')
 part=ref.split(f'## {name}\n',1)[-1].split('\n## ',1)[0]
 for raw in body.splitlines():
  decl=raw.split('//',1)[0].strip()
  if not decl: continue
  if kind=='enum':
   if chr(96)+decl+chr(96) not in part: fail(f'Thiếu enum value{name}.{decl}')
  elif decl.startswith('@@'):
   if chr(96)+decl+chr(96) not in part: fail(f'Thiếu constraint{name}: {decl}')
  else:
   f,t,*_=decl.split()
   field_count+=1
   expected=f'| {chr(96)}{f}{chr(96)} | {chr(96)}{t}{chr(96)} |'
   if expected not in part: fail(f'Thiếu/sai field{name}.{f}:{t}')
stats['models']=sum(k=='model' for k,_,_ in blocks)
stats['enums']=sum(k=='enum' for k,_,_ in blocks)
stats['schema_fields']=field_count
tooling=normalize_table_padding((DOCS/'reference/tooling.md').read_text())
script_count=dep_count=0
for rel in ('package.json','backend/package.json','frontend/package.json'):
 data=json.loads((ROOT/rel).read_text())
 part=tooling.split(f'## {rel}\n',1)[-1].split('\n## ',1)[0]
 for name,cmd in data.get('scripts',{}).items():
  expected=f'| {chr(96)}{name}{chr(96)} | {chr(96)}{cmd.replace("|", chr(92)+"|")}{chr(96)} |'
  if expected not in part: fail(f'Script thiếu/sai{rel}:{name}')
  script_count+=1
 for group in ('dependencies','devDependencies'):
  for name,ver in data.get(group,{}).items():
   if f'| {chr(96)}{name}{chr(96)} | {chr(96)}{ver}{chr(96)} |' not in part: fail(f'Dep thiếu/sai{rel}:{name}')
   dep_count+=1
stats['scripts']=script_count; stats['dependency_entries']=dep_count
migrations=sorted(p.name for p in (ROOT/'backend/migrations/app').iterdir() if p.is_dir() and (p/'migration.ts').exists())
data_doc=(DOCS/'05-co-so-du-lieu.md').read_text()
for name in migrations:
 if name not in data_doc: fail(f'Thiếu migration{name}')
stats['migration_packages']=len(migrations)
stats['snapshot_directories']=len([p for p in (ROOT/'backend/migrations/snapshots').iterdir() if p.is_dir()])
env_source=(ROOT/'backend/src/config/env.validation.ts').read_text()
env_keys=set(re.findall(r'^  ([A-Z][A-Z0-9_]+):',env_source,re.M))
for example in ('backend/.env.example','frontend/.env.example'):
 env_keys.update(re.findall(r'^([A-Z][A-Z0-9_]+)=',(ROOT/example).read_text(),re.M))
# Only public source files are inspected, never actual .env values.
for folder in ('backend/src','backend/e2e','frontend/src','frontend/checks'):
 for path in (ROOT/folder).rglob('*'):
  if path.suffix not in {'.ts','.tsx','.mjs'} or path.name=='contract.d.ts': continue
  content=path.read_text()
  env_keys.update(re.findall(r'(?:process\.env|import\.meta\.env)\.([A-Z][A-Z0-9_]+)',content))
env_keys.update(re.findall(r'(?:process\.env|env)\.([A-Z][A-Z0-9_]+)',(ROOT/'frontend/vite.config.ts').read_text()))
env_doc=(DOCS/'11-cai-dat-va-cau-hinh.md').read_text()
for key in sorted(env_keys):
 if key not in env_doc: fail(f'Biến môi trường chưa có trong11:{key}')
stats['environment_names']=len(env_keys)
file_ref=(DOCS/'reference/files.md').read_text()
stats['inventory_file_rows']=len(re.findall(r'^\| \[[^\]]+\]\(../../../',file_ref,re.M))
stats['failures']=len(errors)
print(json.dumps(stats,ensure_ascii=False,indent=2))
for error in errors: print('ERROR:',error)
sys.exit(1 if errors else 0)
