-- 동네보살 자체 방문 통계 (D1: dongnebosal-stats). 날짜는 한국 시간 YYYY-MM-DD.
-- 적용: npx wrangler@4 d1 execute dongnebosal-stats --remote --file stats_schema.sql
CREATE TABLE IF NOT EXISTS views    (day TEXT NOT NULL, path TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, path));
-- h: 하루마다 바뀌는 일방향 값(날짜+IP+브라우저+STATS_SALT의 SHA-256 앞 16자리). IP 원문은 저장하지 않는다. 90일 뒤 지운다
CREATE TABLE IF NOT EXISTS visitors (day TEXT NOT NULL, h TEXT NOT NULL, mobile INTEGER NOT NULL, PRIMARY KEY (day, h));
CREATE TABLE IF NOT EXISTS refs     (day TEXT NOT NULL, host TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, host));
CREATE TABLE IF NOT EXISTS events   (day TEXT NOT NULL, name TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, name));
-- 궁합 초대 링크: 보낸 사람의 사주 글자(연·월·일 천간·지지 6개)와 성별·호칭만. 생년월일은 받지 않는다. 7일 뒤 지운다
CREATE TABLE IF NOT EXISTS invites  (id TEXT PRIMARY KEY, data TEXT NOT NULL, day TEXT NOT NULL);
-- 스크립트 오류 내용(메시지 120자·주소). 숫자 4자리 이상은 지운다. 30일 뒤 지운다
CREATE TABLE IF NOT EXISTS errors (day TEXT NOT NULL, path TEXT NOT NULL, msg TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, path, msg));
-- 2027 PDF 구매 후기(2026-12-15). name 은 가린 표시 이름(김○○)만. email·extra(추가 1권 받을 사람 생년월일·성별·시각)는
-- 주문 대조와 추가 1권 발송에만 쓰고 60일 뒤 지운다. status: new(확인 전) → ok(공개) / hide(비공개). h 는 하루 3건 제한용 일방향 값
CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, day TEXT NOT NULL, stars INTEGER NOT NULL, body TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, extra TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', h TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orders (code TEXT PRIMARY KEY, day TEXT NOT NULL, product TEXT NOT NULL, email TEXT NOT NULL, data TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', h TEXT NOT NULL);
-- 2027 책 웹 판(2026-12-22): /book/<id> 로 연다. id 는 추측할 수 없는 22자, gz 는 HTML 을 gzip+base64 한 글, until 이 지나면 매일 새벽 지운다
CREATE TABLE IF NOT EXISTS books (id TEXT PRIMARY KEY, gz TEXT NOT NULL, until TEXT NOT NULL);
