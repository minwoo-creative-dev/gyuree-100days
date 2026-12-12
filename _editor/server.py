#!/usr/bin/env python3
"""초대장 편집기 로컬 서버.

'편집기 열기.command'를 더블클릭하면 실행돼요. 이 컴퓨터(127.0.0.1)에서만 접속할 수 있고,
터미널 창을 닫으면 편집기도 꺼져요.
"""
import html
import http.server
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import webbrowser
from datetime import datetime
from urllib.parse import parse_qs, unquote, urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONFIG = os.path.join(ROOT, 'config.js')
INDEX = os.path.join(ROOT, 'index.html')

KIND_DIRS = {'intro': 'images/intro', 'gallery': 'images/gallery', 'map': 'images/map', 'share': 'images/share'}
IMAGE_EXT = {'.jpg', '.jpeg', '.png', '.heic', '.heif', '.webp', '.gif', '.tif', '.tiff', '.bmp'}
VIDEO_EXT = {'.mp4', '.mov', '.m4v', '.webm'}
CONFIG_HEADER = "/* 이 파일은 초대장 편집기가 자동으로 저장해요. 편집기('편집기 열기.command')로 수정하는 걸 추천해요. */\n"

PORT = 0  # 실행 시 결정
LOCK = threading.Lock()


# ---------------------------------------------------------------- 설정 파일
def read_config():
    with open(CONFIG, encoding='utf-8') as f:
        txt = f.read()
    start = txt.index('{', txt.index('window.INVITE'))
    end = txt.rindex('}')
    return json.loads(txt[start:end + 1])


def write_atomic(path, text):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, path)


def write_config(cfg):
    body = json.dumps(cfg, ensure_ascii=False, indent=2)
    write_atomic(CONFIG, CONFIG_HEADER + 'window.INVITE = ' + body + ';\n')


def git(*args, timeout=60):
    return subprocess.run(['git', *args], cwd=ROOT, capture_output=True, text=True, timeout=timeout)


def remote_url():
    try:
        r = git('remote', 'get-url', 'origin', timeout=10)
        return r.stdout.strip() if r.returncode == 0 else ''
    except Exception:
        return ''


def site_url():
    """github.com/OWNER/REPO → https://owner.github.io/REPO/"""
    m = re.search(r'github\.com[:/]([^/]+)/([^/]+?)(?:\.git)?/?$', remote_url())
    if not m:
        return ''
    owner, repo = m.group(1).lower(), m.group(2)
    if repo.lower() == f'{owner}.github.io':
        return f'https://{owner}.github.io/'
    return f'https://{owner}.github.io/{repo}/'


def patch_index(cfg):
    """카톡 미리보기용 <head> 태그를 설정값으로 다시 써요."""
    share = cfg.get('share') or {}
    esc = lambda s: html.escape(str(s or ''), quote=True)
    title, desc = esc(share.get('title')), esc(share.get('description'))
    tags = [
        f'<title>{title}</title>',
        f'<meta name="description" content="{desc}">',
        '<meta property="og:type" content="website">',
        f'<meta property="og:title" content="{title}">',
        f'<meta property="og:description" content="{desc}">',
    ]
    base = site_url()
    if base:
        tags.append(f'<meta property="og:url" content="{esc(base)}">')
        if share.get('image'):
            tags.append(f'<meta property="og:image" content="{esc(base + share["image"])}">')
    block = '<!-- SHARE:START (편집기가 자동으로 고쳐요) -->\n  ' + '\n  '.join(tags) + '\n  <!-- SHARE:END -->'
    with open(INDEX, encoding='utf-8') as f:
        src = f.read()
    new = re.sub(r'<!-- SHARE:START.*?<!-- SHARE:END -->', lambda m: block, src, count=1, flags=re.S)
    if new != src:
        write_atomic(INDEX, new)


# ---------------------------------------------------------------- 사진 · 영상
def rel(path):
    return os.path.relpath(path, ROOT).replace(os.sep, '/')


def run(cmd, timeout=300):
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    if r.returncode != 0:
        raise RuntimeError((r.stderr or r.stdout or '변환 실패').strip().splitlines()[-1])
    return r.stdout


def image_size(path):
    out = run(['sips', '-g', 'pixelWidth', '-g', 'pixelHeight', path])
    w = int(re.search(r'pixelWidth:\s*(\d+)', out).group(1))
    h = int(re.search(r'pixelHeight:\s*(\d+)', out).group(1))
    return w, h


def make_image(src, out, max_side, fmt):
    """sips(맥 기본 도구)로 크기를 줄이고 JPEG/PNG로 저장. HEIC도 변환돼요."""
    if not shutil.which('sips'):
        shutil.copyfile(src, out)
        return
    cmd = ['sips', '-s', 'format', fmt]
    if fmt == 'jpeg':
        cmd += ['-s', 'formatOptions', '82']
    if max(image_size(src)) > max_side:
        cmd += ['-Z', str(max_side)]
    run(cmd + [src, '--out', out])


def find_ffmpeg():
    for p in (shutil.which('ffmpeg'), '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg'):
        if p and os.path.exists(p):
            return p
    return None


def process_upload(kind, filename, data):
    if kind not in KIND_DIRS:
        raise ValueError('알 수 없는 업로드 종류예요')
    ext = os.path.splitext(filename)[1].lower()
    outdir = os.path.join(ROOT, KIND_DIRS[kind])
    os.makedirs(outdir, exist_ok=True)
    base = f"{kind}-{datetime.now():%m%d-%H%M%S}-{secrets.token_hex(2)}"

    with tempfile.TemporaryDirectory() as td:
        src = os.path.join(td, 'upload' + ext)
        with open(src, 'wb') as f:
            f.write(data)

        if ext in VIDEO_EXT:
            if kind != 'intro':
                raise ValueError('영상은 인트로 배경에만 넣을 수 있어요')
            ffmpeg = find_ffmpeg()
            if not ffmpeg:
                out = os.path.join(outdir, base + ext)
                shutil.copyfile(src, out)
                return {'src': rel(out), 'poster': ''}
            out = os.path.join(outdir, base + '.mp4')
            run([ffmpeg, '-y', '-i', src, '-an', '-vf', "scale='min(1080,iw)':-2",
                 '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-pix_fmt', 'yuv420p',
                 '-movflags', '+faststart', out], timeout=900)
            poster = os.path.join(outdir, base + '-poster.jpg')
            run([ffmpeg, '-y', '-i', out, '-frames:v', '1', '-q:v', '3', poster])
            return {'src': rel(out), 'poster': rel(poster)}

        if ext not in IMAGE_EXT:
            raise ValueError('사진(jpg, png, heic 등)이나 영상(mp4, mov) 파일만 올릴 수 있어요')

        keep_png = ext == '.png' and kind == 'map'
        out = os.path.join(outdir, base + ('.png' if keep_png else '.jpg'))
        make_image(src, out, 1200 if kind == 'share' else 2000, 'png' if keep_png else 'jpeg')
        result = {'src': rel(out)}
        if kind == 'gallery':
            tdir = os.path.join(outdir, 'thumbs')
            os.makedirs(tdir, exist_ok=True)
            thumb = os.path.join(tdir, base + '.jpg')
            make_image(out, thumb, 640, 'jpeg')
            result['thumb'] = rel(thumb)
        return result


# ---------------------------------------------------------------- 올리기(배포)
def status():
    info = {'remote': bool(remote_url()), 'siteUrl': site_url(), 'pending': 0}
    try:
        r = git('status', '--porcelain', timeout=10)
        info['pending'] = len([l for l in r.stdout.splitlines() if l.strip()])
    except Exception:
        pass
    return info


def publish():
    git('add', '-A')
    pending = git('status', '--porcelain').stdout.strip()
    if pending:
        r = git('commit', '-m', f"초대장 수정 ({datetime.now():%Y-%m-%d %H:%M})")
        if r.returncode != 0:
            return {'ok': False, 'error': (r.stderr or r.stdout).strip()}
    if not remote_url():
        return {'ok': False, 'reason': 'no-remote', 'committed': bool(pending)}
    r = git('push', 'origin', 'HEAD', timeout=180)
    if r.returncode != 0:
        return {'ok': False, 'error': (r.stderr or r.stdout).strip().splitlines()[-1]}
    return {'ok': True, 'siteUrl': site_url(), 'committed': bool(pending)}


# ---------------------------------------------------------------- HTTP
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, *a):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def allowed(self):
        """이 컴퓨터의 편집기 화면에서 온 요청만 받아요."""
        host = (self.headers.get('Host') or '').lower()
        if host not in (f'127.0.0.1:{PORT}', f'localhost:{PORT}'):
            return False
        origin = self.headers.get('Origin')
        return origin is None or origin in (f'http://127.0.0.1:{PORT}', f'http://localhost:{PORT}')

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.allowed():
            return self.send_error(403)
        path = urlparse(self.path).path
        if path in ('', '/'):
            self.send_response(302)
            self.send_header('Location', '/_editor/')
            return self.end_headers()
        if path == '/api/config':
            return self.send_json(read_config())
        if path == '/api/status':
            return self.send_json(status())
        return super().do_GET()

    def do_POST(self):
        if not self.allowed() or self.headers.get('X-Invite-Editor') != '1':
            return self.send_error(403)
        url = urlparse(self.path)
        length = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(length) if length else b''
        try:
            with LOCK:
                if url.path == '/api/config':
                    cfg = json.loads(body.decode('utf-8'))
                    if not isinstance(cfg, dict):
                        raise ValueError('설정 형식이 올바르지 않아요')
                    write_config(cfg)
                    patch_index(cfg)
                    return self.send_json({'ok': True})
                if url.path == '/api/upload':
                    kind = parse_qs(url.query).get('kind', [''])[0]
                    name = unquote(self.headers.get('X-File-Name') or 'file')
                    return self.send_json({'ok': True, **process_upload(kind, name, body)})
                if url.path == '/api/publish':
                    return self.send_json(publish())
        except Exception as e:  # 편집기 화면에 그대로 보여줘요
            return self.send_json({'ok': False, 'error': str(e)}, 400)
        self.send_error(404)


def main():
    global PORT
    server = None
    for port in range(8787, 8800):
        try:
            server = http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler)
            PORT = port
            break
        except OSError:
            continue
    if not server:
        print('편집기를 열 수 있는 포트를 찾지 못했어요.')
        sys.exit(1)

    url = f'http://127.0.0.1:{PORT}/_editor/'
    print('')
    print('  초대장 편집기가 켜졌어요 →', url)
    print('  이 창을 닫으면 편집기가 꺼져요. (저장하지 않은 변경은 사라져요)')
    print('')
    if '--no-browser' not in sys.argv:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
