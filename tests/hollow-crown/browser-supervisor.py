#!/usr/bin/env python3
"""Serial PC-bridge checks with independent npm and actual Node exit evidence."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import tempfile
import time
import urllib.request

ROOT = Path(__file__).resolve().parents[2]
EVIDENCE = Path(tempfile.mkdtemp(prefix='hollow-r8-browser-', dir=os.environ.get('HOLLOW_ARTIFACT_DIR', '/tmp')))
REAL_NODE = shutil.which('node')
ENV = {**os.environ, 'HOLLOW_CDP_URL': os.environ.get('HOLLOW_CDP_URL', 'http://127.0.0.1:9222'),
       'HOLLOW_BASE_URL': os.environ.get('HOLLOW_BASE_URL', 'http://127.0.0.1:8122/games/hollow-crown/'),
       'PLAYWRIGHT_PATH': os.environ.get('PLAYWRIGHT_PATH', '/opt/muse/assets/spaces/ts-runtime/dist/node_modules/playwright-core/index.mjs')}
report = {'passed': False, 'results': [], 'servedHashes': []}
child = None

def save():
    (EVIDENCE / 'supervisor.json').write_text(json.dumps(report, indent=2) + '\n')

def interrupt(signum, _frame):
    report['interrupted'] = signum
    if child and child.poll() is None:
        os.killpg(child.pid, signum)

signal.signal(signal.SIGTERM, interrupt)
signal.signal(signal.SIGINT, interrupt)
try:
    # Fail before testing an unresponsive bridge or a stale served runtime.
    with urllib.request.urlopen(ENV['HOLLOW_CDP_URL'] + '/json/version', timeout=5) as response:
        report['bridge'] = json.load(response)
    for local in sorted(path for path in (ROOT / 'public/games/hollow-crown').iterdir() if path.suffix in {'.js', '.css', '.html'}):
        with urllib.request.urlopen(ENV['HOLLOW_BASE_URL'] + local.name, timeout=5) as response:
            served = hashlib.sha256(response.read()).hexdigest()
        expected = hashlib.sha256(local.read_bytes()).hexdigest()
        report['servedHashes'].append({'file': local.name, 'local': expected, 'served': served})
        if served != expected:
            raise RuntimeError('Stale served runtime: ' + local.name)
    bin_dir = EVIDENCE / 'bin'
    bin_dir.mkdir()
    shim = bin_dir / 'node'
    shim.write_text('''#!/usr/bin/env python3
import json,os,signal,subprocess,sys,time,uuid
from pathlib import Path
record=Path(os.environ['HOLLOW_NODE_STATUS_DIR'])/(str(os.getpid())+'-'+str(uuid.uuid4())+'.json')
data={'argv':sys.argv[1:],'role':'npm-cli' if sys.argv[1:] and Path(sys.argv[1]).name in {'npm','npm-cli.js'} else 'node-child','started':time.time(),'state':'running'}
def save():
 temp=record.with_suffix('.tmp');temp.write_text(json.dumps(data,indent=2));temp.replace(record)
process=subprocess.Popen([os.environ['HOLLOW_REAL_NODE'],*sys.argv[1:]])
data['nodePid']=process.pid;save()
def forward(sig,frame):
 data['terminationRequested']=sig
 if process.poll() is None:process.send_signal(sig)
signal.signal(signal.SIGTERM,forward);signal.signal(signal.SIGINT,forward)
code=process.wait();data.update(state='exited',nodeExitCode=code,signal=-code if code<0 else None,finished=time.time());save()
sys.exit(code if code>=0 else 128-code)
''')
    shim.chmod(0o755)
    for command in ['test:motion', 'test:regressions', 'test:polish', 'test:performance', 'test:allocation', 'test:acceptance', 'check:release']:
        if report.get('interrupted'):
            break
        folder = EVIDENCE / command.replace(':', '-')
        statuses = folder / 'node-status'
        statuses.mkdir(parents=True)
        env = {**ENV, 'PATH': str(bin_dir) + os.pathsep + os.environ['PATH'],
               'HOLLOW_REAL_NODE': REAL_NODE, 'HOLLOW_NODE_STATUS_DIR': str(statuses),
               'HOLLOW_EVIDENCE_DIR': str(folder), 'HOLLOW_ARTIFACT_DIR': str(folder), 'HOLLOW_CAPTURE_PROFILE': '1'}
        started = time.time()
        with (folder / 'command.log').open('w') as log:
            child = subprocess.Popen(['npm', 'run', command, '--prefix', 'games/hollow-crown'], cwd=ROOT,
                                     env=env, stdout=log, stderr=subprocess.STDOUT, start_new_session=True)
            npm_code = child.wait()
        child = None
        # An npm watchdog status is never substituted for the Node test status.
        while True:
            nodes = [json.loads(path.read_text()) for path in statuses.glob('*.json')]
            if all(node['state'] == 'exited' for node in nodes):
                break
            time.sleep(.1)
        result = {'command': command, 'npmExitCode': npm_code, 'nodes': nodes, 'seconds': time.time()-started}
        report['results'].append(result)
        save()
        print(command, 'npm exit', npm_code, 'Node exits', [node['nodeExitCode'] for node in nodes], flush=True)
    report['passed'] = not report.get('interrupted') and len(report['results']) == 7 and all(
        result['npmExitCode'] == 0 and result['nodes'] and all(node['nodeExitCode'] == 0 for node in result['nodes'])
        for result in report['results'])
except Exception as error:
    report['failure'] = repr(error)
finally:
    save()
    print('Browser evidence:', EVIDENCE, flush=True)
sys.exit(0 if report['passed'] else 1)
