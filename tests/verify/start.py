"""Run a command on three fresh demo processes, with one identified Release build."""
import hashlib
import json
import os
from pathlib import Path
import re
import signal
import subprocess as sp
import sys
import tempfile
import time
from urllib.request import urlopen
from urllib.parse import urlsplit

root = Path(__file__).resolve().parents[2]
os.chdir(root)
art = root / 'tests/.artifacts'
build = art / 'build'
settings = json.loads(sp.check_output(['node', '-e',
    """const {setting}=require('./tests/verify/_settings');
    console.log(JSON.stringify(['BASE_URL','AUTO_URL','WASM_URL','EXTERNAL_CHECKS'].map(setting)))"""]))


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def prepare(folder):
    command = ['bash', '.tfcore/utils/tf-build.sh', 'build', 'TrBlazeUI.sln', '--',
               '-c', 'Release', '-p:CI=true', '--force', '--no-incremental',
               '-p:NuGetAudit=' + settings[3]]
    result = sp.run(command, stdout=sp.PIPE, text=True)
    print(result.stdout, flush=True)
    result.check_returncode()
    log = root / re.search(r'^PASS .* log (tests/.*\.log)', result.stdout, re.M)[1]
    assets = build / 'obj/TrBlazeUI.Components/project.assets.json'
    files = [log, assets] + [build / f'bin/TrBlazeUI.Demo.{head}/release/TrBlazeUI.Demo.{head}.dll'
                             for head in ['Server', 'Auto', 'Wasm']]
    proof = {'id': folder.name, 'log': str(log.relative_to(root)),
             'files': {str(f.relative_to(root)): digest(f) for f in files}}
    (folder / 'build.log').write_bytes(log.read_bytes())
    (folder / 'project.assets.json').write_bytes(assets.read_bytes())
    (folder / 'build.json').write_text(json.dumps(proof, indent=2))


def consumers(folder):
    try:
        cache = folder / 'packages'
        cache.mkdir()
        if cache.resolve(strict=True).parent != folder or any(cache.iterdir()):
            return None
    except OSError:
        return None
    env = dict(os.environ, NUGET_PACKAGES=str(cache))
    env.setdefault('RestoreFallbackFolders', os.environ.get('NUGET_PACKAGES') or str(Path.home()/'.nuget/packages'))
    with (folder / 'consumers.log').open('w') as log:
        return sp.call(['bash', 'tests/package/codex-agent-deployment.sh', folder/'fixture'],
                       env=env,
                       stdout=log, stderr=sp.STDOUT)


def devserver():
    assets = json.loads((build/'obj/TrBlazeUI.Demo.Wasm/project.assets.json').read_text())
    package = next(v['path'] for k, v in assets['libraries'].items()
                   if k.lower().startswith('microsoft.aspnetcore.components.webassembly.devserver/'))
    return next(p for base in assets['packageFolders']
                if (p := Path(base)/package/'tools/blazor-devserver.dll').is_file())


def launch(head, url, folder, children):
    address = urlsplit(url)
    if address.hostname not in ('localhost', '127.0.0.1') or address.scheme != 'http' or not address.port:
        raise ValueError(url)
    name = 'TrBlazeUI.Demo.' + head
    dll = build/'bin'/name/'release'/(name+'.dll')
    args = [devserver(), '--applicationpath', dll] if head == 'Wasm' else [dll]
    log = folder/(head+'.log')
    if head == 'Server':
        log = art/f'verify/app-{address.port}.log'
        log.parent.mkdir(exist_ok=True)
    with log.open('w') as stream:
        proc = sp.Popen(['dotnet', *args, '--urls', url], cwd=root/'demos'/name,
                        stdout=stream, stderr=sp.STDOUT, env=dict(os.environ,
                        ASPNETCORE_ENVIRONMENT='Development', DOTNET_ENVIRONMENT='Development'))
    children.append(proc)
    for _ in range(100):
        if proc.poll() is not None:
            break
        try:
            if 'Now listening on:' in log.read_text():
                with urlopen(url, timeout=4) as response:
                    print(head, proc.pid, url, response.status, flush=True)
                    return
        except OSError:
            pass
        time.sleep(.25)
    raise RuntimeError(log.read_text()[-1200:])


def main():
    art.mkdir(exist_ok=True)
    if art.resolve() != art:
        raise ValueError('Artifacts must be inside this checkout')
    folder = Path(tempfile.mkdtemp(prefix='verify-', dir=art))
    print(folder, flush=True)
    args = sys.argv[1:] or ['node_modules/.bin/playwright', 'test']
    if settings[3] != 'true':
        (folder/'offline').mkdir()
        os.environ.update(RestoreSources=str(folder/'offline'), NuGetAudit='false')
    if args[0] == '--reuse-build':
        previous = Path(args[1]).resolve()
        if previous.parent != art:
            raise ValueError(previous)
        proof = json.loads((previous/'build.json').read_text())
        if proof['id'] != previous.name or any(digest(root/k) != v for k,v in proof['files'].items()):
            raise ValueError('Release outputs changed; rebuild')
        args = args[2:]
    else:
        prepare(folder)
        previous = folder
    code = consumers(folder)
    print('Consumers:', code, flush=True)
    marker = folder/'active.json'
    children = []
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    try:
        for head, url in zip(['Server', 'Auto', 'Wasm'], settings):
            launch(head, url, folder, children)
        marker.write_text(json.dumps(dict(id=folder.name, build=previous.name, fixture=code)))
        status = sp.call(args, env=dict(os.environ, TF_VERIFY_RUN=folder.name, BASE_URL=settings[0]))
        return status or code or 0
    finally:
        marker.unlink(missing_ok=True)
        for proc in children:
            if proc.poll() is None:
                proc.terminate()
        for proc in children:
            try:
                proc.wait(timeout=8)
            except sp.TimeoutExpired:
                proc.kill()
                proc.wait()
            print('stopped', proc.pid, proc.returncode)
        log = art/f'verify/app-{urlsplit(settings[0]).port}.log'
        if children and log.exists():
            (folder/'Server.log').write_bytes(log.read_bytes())


if __name__ == '__main__':
    sys.exit(main())
