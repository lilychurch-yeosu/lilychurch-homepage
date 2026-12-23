"""주일설교 유튜브 재생목록의 최신 영상 6개를 sermon.json 으로 저장 (홈페이지 '이번 주 말씀'용).
GitHub Actions가 몇 시간마다 실행. 바뀐 것이 없으면 파일을 그대로 둠."""
import json, re, sys, urllib.request, xml.etree.ElementTree as ET

PLAYLIST = 'PL5XljLH0H1b52IniVayp_ELwY6WA_Dccw'  # 주일연합목장예배
URL = 'https://www.youtube.com/feeds/videos.xml?playlist_id=' + PLAYLIST
NS = {'a': 'http://www.w3.org/2005/Atom', 'yt': 'http://www.youtube.com/xml/schemas/2015',
      'm': 'http://search.yahoo.com/mrss/'}

def main(out='sermon.json'):
    try:
        xml = urllib.request.urlopen(URL, timeout=30).read()
    except Exception as e:
        print('feed error:', e); return 0          # 잠깐 실패해도 기존 파일 유지
    items = []
    for e in ET.fromstring(xml).findall('a:entry', NS)[:6]:
        vid = e.findtext('yt:videoId', '', NS)
        title = e.findtext('m:group/m:title', '', NS) or e.findtext('a:title', '', NS)
        title = re.split(r'\s+[lI|]\s+', title)[0].strip()      # "제목 l 홍광래 목사 l 백합교회" → 제목
        desc = e.findtext('m:group/m:description', '', NS)
        m = re.search(r'본문\s*[:：]\s*([^\n]+)', desc)
        p = m.group(1).strip() if m else ''
        m = re.search(r'(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일', desc)
        d = '%s.%02d.%02d' % (m.group(1), int(m.group(2)), int(m.group(3))) if m else \
            e.findtext('a:published', '', NS)[:10].replace('-', '.')
        if vid and title:
            items.append({'id': vid, 't': title, 'p': p, 'd': d})
    if not items:
        print('no items'); return 0
    try:
        old = json.load(open(out, encoding='utf-8'))
    except Exception:
        old = None
    if old == items:
        print('no change'); return 0
    json.dump(items, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('updated:', items[0]['t']); return 0

if __name__ == '__main__':
    sys.exit(main(*sys.argv[1:]))
