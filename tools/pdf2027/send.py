# 2027 PDF 메일 보내기. 비밀번호는 저장소 밖 ~/.config/dnbs-mail.env 에 둔다:
#   GMAIL_USER=보내는주소@gmail.com
#   GMAIL_APP_PASSWORD=구글 앱 비밀번호 16자
# python send.py --to 받는주소 --names "이강진" a.pdf [b.pdf ...]
import argparse, os, smtplib, sys
from email.message import EmailMessage
from pathlib import Path

a = argparse.ArgumentParser()
a.add_argument("--to", required=True)
a.add_argument("--names", required=True)
a.add_argument("--link", action="append", default=[], help="이름 님 책: 주소")
a.add_argument("--dry", action="store_true")
a.add_argument("--fixed", action="store_true", help="고친 책을 사과와 함께 다시 보낼 때")
a.add_argument("pdfs", nargs="+")
o = a.parse_args()
LINKS = "\n".join(o.link)

m = EmailMessage()
m["Subject"] = f"[동네보살] {o.names} 님의 2027 신년 책이 도착했어요"
m["To"] = o.to
m.set_content(f"""안녕하세요, 동네보살입니다.
{o.names} 님, 주문해 주셔서 고맙습니다.

2027 정미년 책이 나왔어요. 아래 주소를 누르면 휴대폰에서 바로 보실 수 있어요.
{LINKS}

글자가 작으면 오른쪽 위 '글자 크기'를 눌러 주세요. 종이로 뽑으실 때는 붙여 드린 PDF를 쓰시면 돼요. 내용은 같아요.
주소를 아는 사람은 누구나 책을 볼 수 있으니 가족에게만 나눠 주세요. 2028년 2월 말까지 열려 있고, 먼저 지우고 싶으시면 답장만 주세요.
앞쪽 '한 장 요약'부터 보시면 한 해 흐름이 금방 잡혀요.
뒤쪽 '달마다 고르면 좋은 날'에는 약속·계약·면접 잡기 좋은 날 36일을 달마다 골라 두었어요.
이 메일을 보관해 두시고 중요한 날 정할 때 한 번씩 꺼내 보세요.

읽어 보시고 한 줄이라도 후기를 남겨 주시면 정말 큰 힘이 돼요.
후기를 남겨 주신 분께는 가족이나 친구 한 분 책을 더 만들어 드려요.
https://dongnebosal.com/review/

궁금한 점이나 고칠 곳이 보이면 이 메일에 답장만 주세요.
새해 좋은 날 많이 누리시길 바랄게요.
동네보살 드림
""")
if o.fixed:
    m.replace_header("Subject", f"[동네보살] 죄송합니다. {o.names} 님 책을 고쳐 다시 보내 드려요")
    m.set_content(f"""안녕하세요, 동네보살입니다.
{o.names} 님, 먼저 보내 드린 책에 아쉬운 곳이 있어 고쳐서 다시 보내 드려요.
처음부터 꼼꼼히 챙기지 못해 정말 죄송합니다.

이렇게 고쳤어요.
1. 글자가 작아 읽기 불편하셨을 거예요. 글자를 키웠습니다.
2. 빠져 있던 '자녀와 말년' 풀이를 새로 넣었어요.
3. 4월 큰 지출처럼 쪽마다 말이 달랐던 곳을 맞췄어요.
4. 태어난 시각을 고르신 대로 '인시'로 적었습니다.

풀이 글도 새로 다듬었으니 먼저 받으신 책은 지우시고 이번 책으로 봐 주세요.
3쪽 '한 장 요약'부터 보시면 편해요.

보시다가 궁금한 점이나 이상한 곳이 있으면 이 메일에 답장만 주세요. 바로 고쳐 드릴게요.
괜찮으시면 읽어 보신 느낌도 한 줄 남겨 주세요. 가족이나 친구 한 분 책을 더 만들어 드려요.
https://dongnebosal.com/review/

기다려 주셔서 고맙습니다. 새해 좋은 날 많이 누리시길 바랄게요.
동네보살 드림
""")
def small(p):  # 그림을 150dpi·JPEG 75로 다시 담아 보통 절반 아래로(5.5MB→2.4MB)
    import fitz
    d = fitz.open(p); d.rewrite_images(dpi_threshold=160, dpi_target=150, quality=75)
    return d.tobytes(garbage=4, deflate=True, clean=True)

for p in o.pdfs:
    m.add_attachment(small(p), maintype="application", subtype="pdf", filename="2027-" + Path(p).parent.name.split("-", 3)[-1] + "-인쇄용" + ".pdf")

if not o.link and not o.fixed:
    sys.exit("책 주소(--link)가 없어요.")
if o.dry:
    print(m.get_body().get_content())
    print(f"(시험) {o.to} 로 보낼 메일: {m['Subject']} · 첨부 {len(o.pdfs)}개 · {sum(len(a.get_content()) for a in m.iter_attachments())//1024}KB")
    sys.exit(0)
env = Path.home() / ".config" / "dnbs-mail.env"
if not env.exists():
    sys.exit(f"메일 설정 없음: {env} 에 GMAIL_USER, GMAIL_APP_PASSWORD 를 적어 주세요.")
cfg = dict(l.split("=", 1) for l in env.read_text(encoding="utf-8").splitlines() if "=" in l and not l.startswith("#"))
user, pw = cfg.get("GMAIL_USER", "").strip(), cfg.get("GMAIL_APP_PASSWORD", "").replace(" ", "").strip()
if not user or not pw:
    sys.exit("GMAIL_USER 또는 GMAIL_APP_PASSWORD 가 비어 있어요.")

m["From"] = f"동네보살 <{user}>"
with smtplib.SMTP_SSL("smtp.gmail.com", 465) as s:
    s.login(user, pw)
    s.send_message(m)
print(f"보냄: {o.to} · 첨부 {len(o.pdfs)}개")
