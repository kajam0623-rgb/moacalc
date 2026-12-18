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
a.add_argument("--dry", action="store_true")
a.add_argument("pdfs", nargs="+")
o = a.parse_args()

m = EmailMessage()
m["Subject"] = f"[동네보살] {o.names} 님의 2027 신년 책이 도착했어요"
m["To"] = o.to
m.set_content(f"""안녕하세요, 동네보살입니다.
{o.names} 님, 주문해 주셔서 고맙습니다.

2027 정미년 책을 PDF로 붙여 보내 드려요.
3쪽 '한 장 요약'부터 보시면 한 해 흐름이 금방 잡혀요.
15쪽에는 약속·계약·면접 잡기 좋은 날 36일을 달마다 골라 두었어요.
휴대폰에 저장해 두시고 중요한 날 정할 때 한 번씩 꺼내 보세요.

읽어 보시고 한 줄이라도 후기를 남겨 주시면 정말 큰 힘이 돼요.
후기를 남겨 주신 분께는 가족이나 친구 한 분 책을 더 만들어 드려요.
https://dongnebosal.com/review/

궁금한 점이나 고칠 곳이 보이면 이 메일에 답장만 주세요.
새해 좋은 날 많이 누리시길 바랄게요.
동네보살 드림
""")
def small(p):  # 그림을 150dpi·JPEG 75로 다시 담아 보통 절반 아래로(5.5MB→2.4MB)
    import fitz
    d = fitz.open(p); d.rewrite_images(dpi_threshold=160, dpi_target=150, quality=75)
    return d.tobytes(garbage=4, deflate=True, clean=True)

for p in o.pdfs:
    m.add_attachment(small(p), maintype="application", subtype="pdf", filename="2027-" + Path(p).parent.name.split("-", 3)[-1] + ".pdf")

if o.dry:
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
