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


def wrap(d, text, f, width):
    lines, cur = [], ''
    for ch in text:
        if d.textlength(cur + ch, font=f) > width and cur:
            lines.append(cur); cur = ch
        else:
            cur += ch
    return lines + [cur] if cur else lines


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


def chart():
    W, H = 1200, 910
    im = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(im)
    d.text((48, 40), '외출모드, 비우는 시간으로 고르기', font=font('ExtraBold', 50), fill=INK)
    d.text((48, 108), '정책브리핑·귀뚜라미·린나이·한국지역난방공사 안내를 한 장으로 (2026-11-30 확인)', font=font('Medium', 26), fill=MUTED)
    cols = [('개별 가스보일러', 330), ('지역난방', 780)]
    rows = [('그날 돌아옴\n(출근·장보기)', ['끄지 말고 평소보다\n2~3℃ 낮추기', '전원 유지하고\n일정 온도 유지']),
            ('이틀 안팎', ['설명서로 외출 동작 확인\n외풍 심하면 낮춘 온도 유지', '전원 유지\n공사 안내대로 온도 유지']),
            ('며칠·명절', ['외출모드\n플러그 꽂고 밸브 열어 두기', '3일 이상이면 외출모드\n전원은 절대 끄지 않기'])]
    x0, y0, rh = 48, 170, 190
    cw = [282, 440, 382]
    d.rounded_rectangle((x0, y0, W - 48, y0 + 80), 14, fill='#e7ede0')
    d.text((x0 + 24, y0 + 22), '비우는 시간', font=font('Bold', 32), fill=INK)
    d.text((x0 + cw[0] + 24, y0 + 22), cols[0][0], font=font('Bold', 32), fill=INK)
    d.text((x0 + cw[0] + cw[1] + 24, y0 + 22), cols[1][0], font=font('Bold', 32), fill=INK)
    y = y0 + 96
    for i, (lab, cells) in enumerate(rows):
        d.rounded_rectangle((x0, y, W - 48, y + rh - 16), 14, fill='white', outline=LINE, width=2)
        d.multiline_text((x0 + 24, y + 40), lab, font=font('ExtraBold', 34), fill=ACC, spacing=10)
        for j, c in enumerate(cells):
            xx = x0 + cw[0] + (cw[1] if j else 0) + 24
            d.multiline_text((xx, y + 40), c, font=font('SemiBold', 31), fill=BODY, spacing=12)
        y += rh
    d.text((48, H - 52), '외출모드 작동 온도·주기는 제조사·모델마다 다릅니다 — 숫자는 설명서로 확인', font=font('Medium', 26), fill=MUTED)
    im.save(OUT / 'decision-chart.png', optimize=True)


for q in QUOTES:
    quote_card(q)
chart()
print('saved', sorted(p.name for p in OUT.iterdir()))
