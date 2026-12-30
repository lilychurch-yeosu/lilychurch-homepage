"""안쪽 쪽(/greeting 등)을 실제 파일로 만든다: index.html → greeting.html …, sitemap.xml
index.html 을 고치면 GitHub Actions(pages.yml)가 저절로 다시 실행한다. 만들어진 파일은 손으로 고치지 않는다."""
import html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://lilychurch.or.kr'
PAGES = {  # 주소: (이름, 검색에 나오는 설명)
 'newcomer': ('처음 오신 분', '여수백합교회에 처음 오시는 분을 위한 안내. 주일 오전 10시 50분 예배, 도착해서 점심까지의 순서와 자주 묻는 질문.'),
 'greeting': ('인사말', '여수백합교회 담임목사 홍광래 인사말. 하나님께서 원하시는 교회, 영혼구원하여 제자 만드는 가정교회를 세워 갑니다.'),
 'history': ('교회연혁', '1994년 개척부터 지금까지, 여수백합교회가 걸어온 길.'),
 'staff': ('섬기는 분들', '여수백합교회를 섬기는 목사와 장로, 맡은 일을 소개합니다.'),
 'worship': ('예배안내', '여수백합교회 예배 시간. 주일연합예배 오전 10:50, 주일학교 오전 9:30, 수요예배 저녁 7:30, 새벽예배 월~금 오전 5:00.'),
 'directions': ('오시는 길', '전라남도 여수시 문수5길 12 여수백합교회 오시는 길과 약도, 전화 061-652-4884.'),
 'sunday': ('주일설교', '여수백합교회 주일설교 영상과 설교 요약, 지난 설교 목록.'),
 'wednesday': ('수요예배', '여수백합교회 수요예배(수요일 저녁 7:30) 안내와 설교 영상.'),
 'revival': ('부흥성회', '여수백합교회 부흥성회 말씀 영상 모음.'),
 'column': ('목양칼럼', '홍광래 목사가 매주 쓰는 여수백합교회 목양칼럼.'),
 'housechurch': ('가정교회란', '삶의 현장이 교회가 됩니다. 여수백합교회가 세워 가는 가정교회와 목장, 삶공부 소개.'),
 'mokjang': ('목장소개', '매주 가정에서 모여 밥을 나누고 삶을 나누는 여수백합교회 목장 소개.'),
 'schoolinfo': ('교회학교 안내', '여수백합교회 주일학교 안내. 주일 오전 9시 30분 본당에서 함께 예배합니다.'),
 'events': ('교회 행사', '여수백합교회 이달의 행사 달력.'),
 'news': ('교회소식', '여수백합교회 매주 교회소식.'),
 'jubo': ('교회주보', '여수백합교회 매주 주보 보기.'),
 'photo': ('백합갤러리', '여수백합교회 행사 사진.'),
}
# 주소는 열리지만 검색과 사이트맵에는 넣지 않는 쪽 (빈 게시판, 관리자)
HIDDEN = {'mokdata': '목장자료실', 'testimony': '신앙간증', 'free': '자유게시판', 'data': '자료실', 'admin': '관리자'}

def sub1(pat, rep, s):
    s, n = re.subn(pat, lambda m: rep, s, count=1)
    if n != 1:
        raise SystemExit('index.html 에서 찾지 못함: ' + pat)
    return s

def main():
    src = (ROOT / 'index.html').read_text(encoding='utf-8')
    hidden = {k: (n, f'여수백합교회 {n}') for k, n in HIDDEN.items()}
    for key, (name, desc) in {**PAGES, **hidden}.items():
        t, d, u = f'{name} · 여수백합교회', html.escape(desc), f'{SITE}/{key}'
        s = sub1(r'<title>.*?</title>', f'<title>{t}</title>', src)
        s = sub1(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">\n<link rel="canonical" href="{u}">', s)
        s = sub1(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{t}">', s)
        s = sub1(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{d}">', s)
        s = sub1(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{u}">', s)
        if key in HIDDEN:
            s = s.replace('<link rel="canonical"', '<meta name="robots" content="noindex">\n<link rel="canonical"', 1)
        s = s.replace('<html lang="ko">', '<html lang="ko">\n<!-- 자동으로 만든 파일. index.html 을 고치세요 (tools/build_pages.py) -->', 1)
        (ROOT / f'{key}.html').write_text(s, encoding='utf-8')
    urls = ['/', '/pilsa/'] + ['/' + k for k in PAGES]
    (ROOT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + ''.join(f'  <url><loc>{SITE}{u}</loc></url>\n' for u in urls) + '</urlset>\n', encoding='utf-8')

if __name__ == '__main__':
    main()
