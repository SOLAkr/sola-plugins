#!/bin/bash
# STUDIO SOLA 플러그인 Mac 설치 (터미널 한 줄) — 사이트 DOWNLOAD › macOS 에서 복사하는 줄:
#   curl -fsSL https://solakr.github.io/sola-plugins/mac/install.sh | bash -s -- all     (all / SOfit / SOkey)
# GitHub Releases(SOLAkr/plugin-sola)의 최신 Mac zip을 받아 다운로드 폴더에 풀고, 그 안의 설치하기.command를 실행합니다.
# 터미널(curl)로 받은 파일에는 macOS 경고 표시가 붙지 않아 "확인되지 않은 개발자" 창이 뜨지 않습니다.
set -u
WHAT="${1:-all}"
REPO="SOLAkr/plugin-sola"
case "$WHAT" in
  all|ALL|All) ASSET="SOLA_Mac_All.zip"; PREFIX=""; RUN="모두 설치하기.command"; LABEL="STUDIO SOLA 플러그인 전체" ;;
  SOfit|sofit) ASSET="SOfit_Mac.zip"; PREFIX="sofit"; RUN="설치하기.command"; LABEL="SOfit" ;;
  SOkey|sokey) ASSET="SOkey_Mac.zip"; PREFIX="sokey"; RUN="설치하기.command"; LABEL="SOkey" ;;
  *) echo "  [!] all, SOfit, SOkey 중 하나를 적어 주세요."; exit 1 ;;
esac

fail() { echo ""; echo "  [!] $1"; echo "      사이트에서 zip을 직접 받아 설치하셔도 됩니다: https://solakr.github.io/sola-plugins/#download"; exit 1; }

echo ""
echo "  $LABEL 받는 중..."
TMP="$(mktemp -d)" || fail "임시 폴더를 만들지 못했습니다."
trap 'rm -rf "$TMP"' EXIT

curl -fsSL -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$REPO/releases?per_page=50" -o "$TMP/rel.json" \
  || fail "새 버전 목록을 읽지 못했습니다. 인터넷 연결을 확인해 주세요."

# JSON 읽기는 macOS 기본 JavaScript(osascript)로 — 초안·시험판(prerelease) 건너뜀, 태그 접두어가 맞는 가장 최근 것
cat > "$TMP/pick.js" <<'EOF'
function run(argv) {
  var s = $.NSString.stringWithContentsOfFileEncodingError(argv[0], $.NSUTF8StringEncoding, null).js;
  var r = JSON.parse(s), name = argv[1], pre = argv[2] || "";
  r.sort(function (a, b) { return String(b.published_at || "") > String(a.published_at || "") ? 1 : -1; });
  for (var i = 0; i < r.length; i++) {
    var x = r[i];
    if (x.draft || x.prerelease) continue;
    if (pre && (x.tag_name || "").indexOf(pre + "-v") !== 0) continue;
    for (var j = 0; j < (x.assets || []).length; j++) {
      var a = x.assets[j];
      if (a.name === name) return a.browser_download_url + "\n" + (a.digest || "") + "\n" + x.tag_name;
    }
  }
  return "";
}
EOF
INFO="$(osascript -l JavaScript "$TMP/pick.js" "$TMP/rel.json" "$ASSET" "$PREFIX" 2>/dev/null)"
URL="$(printf '%s\n' "$INFO" | sed -n 1p)"
DIGEST="$(printf '%s\n' "$INFO" | sed -n 2p)"
TAG="$(printf '%s\n' "$INFO" | sed -n 3p)"
case "$URL" in https://github.com/$REPO/releases/download/*) ;; *) fail "받을 파일($ASSET)을 찾지 못했습니다." ;; esac

curl -fL --progress-bar "$URL" -o "$TMP/pkg.zip" || fail "파일을 받지 못했습니다."
if [ -n "$DIGEST" ]; then
  GOT="sha256:$(shasum -a 256 "$TMP/pkg.zip" | cut -d' ' -f1)"
  [ "$GOT" = "$DIGEST" ] || fail "받은 파일이 손상되었습니다. 다시 실행해 주세요."
fi

# 다운로드 폴더에 풀기(예전 같은 폴더가 있으면 바꿈) — 나중에 제거하기.command 를 여기서 실행
mkdir -p "$TMP/x"
ditto -x -k "$TMP/pkg.zip" "$TMP/x" || fail "압축을 풀지 못했습니다."
TOP="$(ls "$TMP/x" | head -n 1)"
[ -n "$TOP" ] && [ -f "$TMP/x/$TOP/$RUN" ] || fail "설치 파일을 찾지 못했습니다."
DEST="$HOME/Downloads"
mkdir -p "$DEST"
rm -rf "$DEST/$TOP"
mv "$TMP/x/$TOP" "$DEST/" || fail "다운로드 폴더에 옮기지 못했습니다."
chmod +x "$DEST/$TOP"/*.command "$DEST/$TOP"/*/*.command 2>/dev/null

echo "  받음: $TAG · 다운로드 폴더의 \"$TOP\""
sleep 1
# 설치하기.command 안의 "아무 키나 누르기"가 키보드를 읽도록 /dev/tty 연결 (이 스크립트는 파이프로 실행되므로)
if [ -r /dev/tty ] && : < /dev/tty 2>/dev/null; then bash "$DEST/$TOP/$RUN" < /dev/tty; else bash "$DEST/$TOP/$RUN" < /dev/null; fi
CODE=$?
echo "  설치 파일 위치: 다운로드 폴더 › $TOP (나중에 지울 때는 이 폴더의 제거하기.command)"
echo ""
exit $CODE
