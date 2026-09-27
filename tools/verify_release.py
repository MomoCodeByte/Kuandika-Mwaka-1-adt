"""Verify the static reader and its local resources without building a package."""
import argparse
import json
import re
import urllib.request
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return path.read_text(encoding='utf-8')


def load(path):
    return json.loads(read(path))


class References(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.refs = []
        self.meta = {}
        self.feed(source)

    def handle_starttag(self, tag, pairs):
        attrs = dict(pairs)
        self.refs.extend(attrs[k] for k in ('src', 'href', 'poster') if attrs.get(k))
        if tag == 'meta':
            self.meta[attrs.get('name')] = attrs.get('content')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--http-base', help='Optionally check every reader document over HTTP.')
    parser.add_argument('--report', type=Path)
    args = parser.parse_args()
    issues = []
    resource_checks = 0

    def check_ref(base, value):
        nonlocal resource_checks
        url = urlsplit(value)
        if url.scheme or url.netloc or not url.path:
            return
        path = (base / unquote(url.path)).resolve()
        resource_checks += 1
        if not path.is_relative_to(ROOT) or not path.is_file():
            issues.append({'type': 'missing resource', 'base': str(base.relative_to(ROOT)), 'reference': value})

    html_files = sorted(ROOT.glob('*.html'))
    parsed = {}
    for file in html_files:
        page = parsed[file.name] = References(read(file))
        for ref in page.refs:
            check_ref(file.parent, ref)
    for file in list((ROOT/'assets').rglob('*.css')) + list((ROOT/'content').rglob('*.css')):
        for ref in re.findall(r'url\(["\']?([^\)"\']+)', read(file)):
            check_ref(file.parent, ref)
    for file in (ROOT/'assets').rglob('*.js'):
        if file.name in {'base.bundle.local.js', 'offline-preloader.js'}:
            continue
        for ref in re.findall(r'["\']((?:\./)?(?:images|assets|content)/[A-Za-z0-9_./-]+\.(?:png|jpg|svg|mp3|mp4|json)(?:\?[^"\']*)?)["\']', read(file)):
            check_ref(ROOT, ref)

    # These resources are assembled from IDs at runtime, rather than literal URLs.
    script = read(ROOT/'assets/validator-simple-sample.js')
    picture_config = script[script.index('{ number: 21, page:'):script.index('].forEach(customizeBatchPicture);')]
    image_ids = set(re.findall(r'pg\d{3}_im\d{3}', picture_config)) | {'pg025_im001', 'pg025_im002'}
    dynamic_images = [f'images/{image_id}_clean.png' for image_id in sorted(image_ids)]
    for number in range(65, 71):
        for suffix in ('trace_model_clean', 'letter_model_clean', 'names_model_clean', 'sentence_model_clean'):
            dynamic_images.append(f'images/pg{number:03d}_{suffix}.png')
    for ref in dynamic_images:
        check_ref(ROOT, ref)

    pages = load(ROOT/'content/pages.json')
    assert [p['page_number'] for p in pages] == list(range(1, 108))
    for page in pages:
        meta = parsed[page['href']].meta
        assert meta['title-id'] == page['section_id']
        assert int(meta['page-section-id']) == page['page_number']
    for entry in load(ROOT/'content/toc.json'):
        check_ref(ROOT, entry['href'])
    language = ROOT/'content/i18n/sw-TZ'
    audios = load(language/'audios.json')
    videos = load(language/'videos.json')
    for ref in audios.values():
        check_ref(language/'audio', ref)
    assert videos == {f'video-{i}': f'page_{i}.mp4' for i in range(1, 108)}
    for ref in videos.values():
        check_ref(language/'video', ref)
    for folder in ('assets', 'content'):
        for file in (ROOT/folder).rglob('*.json'):
            load(file)
    for file in (ROOT/'assets').rglob('*.webmanifest'):
        for icon in load(file).get('icons', []):
            check_ref(file.parent, icon['src'])

    media_extensions = {'.mp3', '.mp4', '.png', '.jpg', '.jpeg', '.svg', '.woff2', '.ttf', '.ico'}
    for folder in ('assets', 'content', 'images'):
        for file in (ROOT/folder).rglob('*'):
            if file.is_file() and file.suffix in media_extensions and file.stat().st_size == 0:
                issues.append({'type': 'empty media file', 'path': file.relative_to(ROOT).as_posix()})

    offline = read(ROOT/'assets/offline-preloader.js')
    inline = json.JSONDecoder().raw_decode(offline.split('var INLINE=', 1)[1])[0]
    for name, value in inline.items():
        file = ROOT/name.removeprefix('./')
        expected = load(file) if file.suffix == '.json' else read(file)
        if value != expected:
            issues.append({'type': 'stale offline resource', 'path': name})
    for file in html_files:
        assert './' + file.name in inline

    # Check the pre-existing compatibility manifest; do not generate a SCORM package.
    manifest = ET.parse(ROOT/'imsmanifest.xml')
    manifest_refs = [e.attrib['href'] for e in manifest.iter() if e.tag.endswith('}file')]
    for ref in manifest_refs:
        check_ref(ROOT, ref)

    http_count = 0
    if args.http_base:
        for file in html_files:
            url = args.http_base.rstrip('/') + '/' + file.name
            with urllib.request.urlopen(url, timeout=20) as response:
                assert response.status == 200, url
            http_count += 1
    report = {'page_count': len(pages), 'reader_documents': len(html_files),
              'audio_mappings': len(audios), 'video_mappings': len(videos),
              'dynamic_images_checked': len(dynamic_images), 'local_resource_checks': resource_checks,
              'offline_entries_checked': len(inline), 'http_documents_checked': http_count,
              'issues': issues}
    if args.report:
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if issues:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
