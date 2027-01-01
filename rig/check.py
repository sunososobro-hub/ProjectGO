import yaml,subprocess,sys
d=yaml.safe_load(open('.github/workflows/check.yml')); bad=0
for s in d['jobs']['check']['steps']:
    if 'run' not in s or 'PyYAML' in s['name'] and 'Install' in s['name']: continue
    import os
    env={**os.environ,**s.get('env',{})}
    r=subprocess.run(['bash','-e','-c',s['run'].replace('${{ github.base_ref }}','main')],cwd=s.get('working-directory','.'),env=env,capture_output=True,text=True)
    print('ok  ' if r.returncode==0 else 'FAIL',s['name'])
    if r.returncode: bad+=1; print((r.stdout+r.stderr)[-1500:])
print('bad',bad)
