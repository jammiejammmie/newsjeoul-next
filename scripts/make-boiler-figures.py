"""보일러 외출모드 기준 글 그림 만들기(2026-11-30 · DEC-042 기준 글).
- 구매평 인용 카드 4장: 다나와 구매평 원문 그대로(20자 안팎), 별점·날짜·제품, 작성자 정보 없음.
  원문 근거: D:/04_조사/뉴스저울_기준글_보일러_1130/리뷰/danawa_*.jsonl
- 판단 그림표 1장: 비우는 시간 × 난방 방식 → 할 일(글 본문·출처와 같은 내용).
AI 그림·사진 흉내 없음 — 글자와 도형만.
실행: C:/volcano/venv/Scripts/python.exe -X utf8 scripts/make-boiler-figures.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'images' / 'editorial' / 'boiler-away'
OUT.mkdir(parents=True, exist_ok=True)
F = ROOT / 'public' / 'fonts'
def font(w, s): return ImageFont.truetype(str(F / f'Pretendard-{w}.otf'), s)

INK, BODY, MUTED, LINE, PAPER, ACC, GOOD, BAD = '#182923', '#2f3b35', '#66736b', '#d4dace', '#fbfaf6', '#a93c25', '#2f6b4f', '#a93c25'

QUOTES = [
    dict(file='review-aircap-5.png', product='창문 단열 에어캡', rating=5, date='2026-02-02', quote='붙혀놈 안한곳과한고 차이남', context='주택, 벽바람이 심하다는 구매자', tone='good'),
    dict(file='review-aircap-2.png', product='창문 단열 에어캡', rating=2, date='2023-03-16', quote='5.5T 아니고 4T 밖에 안되네요', context='두께 표기를 보고 산 구매자', tone='bad'),
    dict(file='review-vinyl-5.png', product='방풍비닐 커튼', rating=5, date='2025-12-22', quote='벽지말고 문쪽에 붙여야 나중에 안떨어져요', context='설치 위치 팁', tone='good'),
    dict(file='review-vinyl-4.png', product='방풍비닐 커튼', rating=4, date='2026-11-12', quote='아랫쪽으로 찬바람이 술술', context='설치 뒤에도 아래 틈이 남았다는 구매자', tone='bad'),
]


def wrap_words(d, text, f, width):
    """낱말(띄어쓰기) 단위 줄바꿈 — 낱말 하나가 폭을 넘을 때만 그대로 둔다."""
    out = []
    for part in text.split(chr(10)):
        cur = ''
        for w in part.split(' '):
            t = (cur + ' ' + w).strip()
            if d.textlength(t, font=f) <= width or not cur:
                cur = t
            else:
                out.append(cur); cur = w
        if cur:
            out.append(cur)
    return out


def wrap(d, text, f, width):
    out = []
    for part in text.split(chr(10)):
        lines, cur = [], ''
        for ch in part:
            if d.textlength(cur + ch, font=f) > width and cur:
                lines.append(cur); cur = ch
            else:
                cur += ch
        out += lines + ([cur] if cur else [])
    return out


def quote_card(q):
    W = 1080
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    n = len(wrap(tmp, f"“{q['quote']}”", font('ExtraBold', 64), W - 170))
    H = 230 + n * 86 + 170
    im = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(im)
    d.rounded_rectangle((24, 24, W - 24, H - 24), 28, fill='white', outline=LINE, width=3)
    col = GOOD if q['tone'] == 'good' else BAD
    d.rounded_rectangle((24, 24, 44, H - 24), 10, fill=col)
    d.text((80, 70), f"다나와 구매평 · {q['product']}", font=font('SemiBold', 34), fill=MUTED)
    stars = '★' * q['rating'] + '☆' * (5 - q['rating'])
    d.text((80, 125), stars, font=ImageFont.truetype('C:/Windows/Fonts/malgun.ttf', 52), fill=col)
    d.text((80 + 300, 138), q['date'], font=font('Medium', 34), fill=MUTED)
    f = font('ExtraBold', 64); y = 230
    for ln in wrap(d, f"“{q['quote']}”", f, W - 170):
        d.text((80, y), ln, font=f, fill=INK); y += 86
    d.text((80, H - 120), q['context'], font=font('Medium', 34), fill=BODY)
    d.text((80, H - 75), '원문 그대로 · 작성자 정보 가림 · 2026-11-30 수집', font=font('Medium', 26), fill=MUTED)
    im.save(OUT / q['file'], optimize=True)


BODY_PX = 52   # 1080 폭 그림에서 본문 글자 크기(390px 화면 표시 폭 약 340px → 약 16px, 본문 14.5px 이상)
HEAD_PX = 60


def chart_one(file, kind, rows, note):
    W = 1080
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    fb, fh = font('SemiBold', BODY_PX), font('ExtraBold', HEAD_PX)
    PAD = 36                     # 상자 안쪽 여백(왼쪽 = 오른쪽)
    BOX_L, BOX_R = 56, W - 56
    TEXT_W = BOX_R - BOX_L - 2 * PAD
    blocks = [(lab, wrap_words(tmp, act, fb, TEXT_W)) for lab, act in rows]
    notes = wrap_words(tmp, note, font('Medium', 50), W - 112)
    H = 250 + sum(100 + len(ls) * (BODY_PX + 18) + 50 for _, ls in blocks) + 20 + len(notes) * 64 + 60
    im = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(im)
    d.text((56, 50), '외출모드, 비우는 시간으로 고르기', font=font('ExtraBold', 58), fill=INK)
    d.rounded_rectangle((56, 140, 56 + d.textlength(kind, font=font('Bold', 50)) + 48, 212), 35, fill='#e7ede0')
    d.text((80, 145), kind, font=font('Bold', 50), fill=INK)
    y = 250
    for lab, ls in blocks:
        h = 100 + len(ls) * (BODY_PX + 18) + 20
        d.rounded_rectangle((56, y, W - 56, y + h), 22, fill='white', outline=LINE, width=3)
        d.text((BOX_L + PAD, y + 28), lab, font=fh, fill=ACC)
        yy = y + 28 + HEAD_PX + 16
        for ln in ls:
            d.text((BOX_L + PAD, yy), ln, font=fb, fill=BODY); yy += BODY_PX + 18
        y += h + 30
    for k, ln in enumerate(notes):
        d.text((56, y + 10 + k * 64), ln, font=font('Medium', 50), fill=MUTED)
    im = im.crop((0, 0, W, y + 10 + 64 * len(notes) + 40))
    im.save(OUT / file, optimize=True)
    return im.size


def chart():
    a = chart_one('decision-gas.png', '개별 가스보일러', [
        ('그날 돌아옴 (출근·장보기)', '끄지 말고 평소보다 2~3℃ 낮추기'),
        ('이틀 안팎', '설명서로 외출 동작 확인, 외풍이 심하면 낮춘 온도 유지'),
        ('며칠·명절', '외출모드 + 플러그 꽂아 두고 가스·분배기 밸브 열기'),
    ], '출처: 정책브리핑·귀뚜라미·린나이 안내\n(2026년 11월 확인)\n작동 온도·주기는 모델마다 다름')
    b = chart_one('decision-district.png', '지역난방', [
        ('그날 돌아옴 (출근·장보기)', '전원 유지, 일정 온도 유지'),
        ('이틀 안팎', '전원 유지, 공사 안내대로 온도 유지'),
        ('며칠·명절 (3일 이상)', '외출모드, 전원은 절대 끄지 않기'),
    ], '출처: 한국지역난방공사 안내(2026년 11월 확인)\n전원이 끊기면 밸브가 열려 난방비가 늘 수 있음')
    print('chart sizes', a, b)

for q in QUOTES:
    quote_card(q)
chart()
print('saved', sorted(p.name for p in OUT.iterdir()))
