#!/usr/bin/env python3
"""Publish one generated short to YouTube and Instagram Reels.

Deterministic, unattended, no approval prompts. Called by build_short.sh after the MP4 is verified.

Required environment:
  YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, YOUTUBE_REFRESH_TOKEN
  IG_ACCESS_TOKEN, IG_USER_ID
Optional (diagnostics only): IG_APP_ID
Optional (recommended for stable public video URLs):
  R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_BASE_URL

If R2 is not configured, the MP4 is hosted as a public GitHub release asset (or a free temp host as a
fallback) and the URL is verified before Instagram is asked to ingest it.
"""
import argparse
import hashlib
import hmac
import json
import os
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / "state"
HISTORY = STATE / "history.json"
LOG = ROOT / "AUTO_LOG.md"
LANG = "en"   # "hi" writes state-hi/history.json + AUTO_LOG-hi.md so the two channels never share history
IG_API = "https://graph.facebook.com/v21.0"
YT_SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube"]
IST = timezone(timedelta(hours=5, minutes=30))
TAG_BLOCK = ["truestory", "shorts", "facts", "storytime", "didyouknow", "viral", "animation", "taledrop"]

IG_BLOCKED_HINT = (
    "Instagram token diagnosis: publish attempt rejected. Confirm IG_ACCESS_TOKEN is a Page token for "
    "the TaleDrop Page, the Meta app has instagram_content_publish + pages_manage_posts, and the token "
    "has not expired. Set IG_APP_SECRET too if the app enforces appsecret_proof. The Graph API needs no "
    "app_id parameter; sending a mismatched one caused 403/401 responses."
)


def fail(msg):
    raise RuntimeError(msg)


def ig_params(extra):
    # The Graph API authenticates with access_token alone. Adding app_id here makes
    # Meta reject Page tokens that were issued by a different app (403 "Provide
    # valid app ID" on reads, 401 "Authentication Error" on media container create).
    params = dict(extra)
    secret = os.environ.get("IG_APP_SECRET")
    token = params.get("access_token")
    if secret and token:
        params.setdefault(
            "appsecret_proof",
            hmac.new(secret.encode(), str(token).encode(), hashlib.sha256).hexdigest(),
        )
    return params


# Transient auth/edge rejections and rate limits are worth one more try.
IG_RETRY_STATUS = {401, 403, 408, 429, 500, 502, 503, 504}


def ig_call(session, method, url, payload, what, attempts=4):
    """Call the Graph API with bounded backoff on transient failures."""
    delay = 15
    last = None
    for attempt in range(1, attempts + 1):
        try:
            if method == "GET":
                r = session.get(url, params=ig_params(payload), timeout=60)
            else:
                r = session.post(url, params=ig_params(payload), timeout=90)
        except requests.RequestException as exc:
            last = f"network error: {exc}"
            r = None
        if r is not None and r.ok:
            return r
        if r is not None:
            try:
                body = r.json()
            except Exception:
                body = {}
            err = body.get("error") if isinstance(body, dict) else None
            last = f"({r.status_code}): {(err or {}).get('message') or r.text[:200]}"
            if r.status_code not in IG_RETRY_STATUS:
                api_error(r, what)
        print(f"{what} attempt {attempt}/{attempts} failed {last}; retrying in {delay}s", file=sys.stderr)
        if attempt < attempts:
            time.sleep(delay)
            delay = min(delay * 2, 120)
    fail(f"{what} failed after {attempts} attempts: {last}")


def api_error(resp, what):
    try:
        body = resp.json()
    except Exception:
        body = {"text": resp.text[:300]}
    err = body.get("error") if isinstance(body, dict) else None
    detail = err.get("message") if isinstance(err, dict) else body
    if isinstance(err, dict):
        if err.get("error_user_msg"):
            detail = f"{detail} / {err['error_user_msg']}"
        bits = [
            f"{key}={err[key]}"
            for key in ("code", "error_subcode", "fbtrace_id")
            if err.get(key) is not None
        ]
        if bits:
            detail = f"{detail} ({', '.join(bits)})"
    fail(f"{what} failed ({resp.status_code}): {detail}")


def load_history():
    if HISTORY.exists():
        try:
            return json.loads(HISTORY.read_text(encoding="utf-8"))
        except Exception:
            pass
    return []


def save_history(entries):
    HISTORY.parent.mkdir(parents=True, exist_ok=True)
    HISTORY.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def use_language(lang):
    global LANG, HISTORY, LOG
    LANG = "hi" if lang == "hi" else "en"
    if LANG == "hi":
        STATE.mkdir(parents=True, exist_ok=True)
        HISTORY = ROOT / "state-hi" / "history.json"
        LOG = ROOT / "AUTO_LOG-hi.md"
    return LANG


def append_log(line):
    LOG.parent.mkdir(parents=True, exist_ok=True)
    with LOG.open("a", encoding="utf-8") as fh:
        fh.write(f"- {datetime.now(IST).strftime('%Y-%m-%d %H:%M IST')} | {line}\n")


def validate(meta, script):
    title = str(meta.get("title", "")).strip()
    if not title or len(title) > 100:
        fail("publish.json title must be 1–100 characters")
    if title != script.get("title"):
        fail("publish.json title does not match script.json title")

    description = str(meta.get("description", "")).strip()
    if not description or not description.lower().endswith("#shorts"):
        fail("description must end with #shorts")

    raw_tags = meta.get("tags")
    if not isinstance(raw_tags, list) or not (5 <= len(raw_tags) <= 8):
        fail("tags must contain 5–8 entries")
    tags = []
    for tag in raw_tags:
        # Writers occasionally slip in "#Hashtag" or a two-word tag; normalize instead of aborting the publish.
        t = re.sub(r"[\s#]+", "", str(tag).strip().lower())
        if t and t not in tags:
            tags.append(t)
    if not (5 <= len(tags) <= 8):
        fail("tags must contain 5–8 unique non-empty words after normalization")

    caption = str(meta.get("instagram_caption", "")).strip()
    if not caption or len(caption) > 2200 or not caption.lower().endswith("#reels #shorts"):
        fail("instagram_caption must be non-empty, <=2200 chars, and end with #reels #shorts")

    cover_time = float(meta.get("cover_time", 1.8) or 1.8)
    if cover_time < 0:
        fail("cover_time must be >= 0")
    return title, description, tags, caption


def verify_url(url, session):
    try:
        r = session.head(url, allow_redirects=True, timeout=45)
    except Exception as exc:
        fail(f"URL verification request failed: {exc}")
    ctype = r.headers.get("Content-Type", "").split(";")[0].strip().lower()
    allowed = {"video/mp4"}
    if url.startswith("https://github.com/") and url.endswith(".mp4"):
        # GitHub serves release assets as generic binary; media ingesters sniff the MP4 bytes.
        allowed.add("application/octet-stream")
    if r.status_code not in (200, 206) or ctype not in allowed:
        fail(f"URL verification failed: HTTP {r.status_code}, content-type {ctype!r} for {url}")
    return url


def _uguu_upload(mp4: Path, session):
    with mp4.open("rb") as fh:
        r = session.post(
            "https://uguu.se/upload",
            files={"files[]": (mp4.name, fh, "video/mp4")},
            timeout=240,
        )
    r.raise_for_status()
    return r.json()["files"][0]["url"]


def _catbox_upload(mp4: Path, session):
    with mp4.open("rb") as fh:
        r = session.post(
            "https://catbox.moe/user/api.php",
            data={"reqtype": "fileupload"},
            files={"fileToUpload": (mp4.name, fh, "video/mp4")},
            timeout=240,
        )
    r.raise_for_status()
    body = r.text.strip()
    if not body.startswith("http"):
        fail(f"catbox returned {body[:120]!r}")
    return body


def _litterbox_upload(mp4: Path, session):
    with mp4.open("rb") as fh:
        r = session.post(
            "https://litterbox.catbox.moe/resources/internals/api.php",
            data={"reqtype": "fileupload", "time": "3h"},
            files={"fileToUpload": (mp4.name, fh, "video/mp4")},
            timeout=240,
        )
    r.raise_for_status()
    body = r.text.strip()
    if not body.startswith("http"):
        fail(f"litterbox returned {body[:120]!r}")
    return body


_HOSTED_ASSETS = []


def _github_headers():
    token = os.environ.get("GITHUB_TOKEN")
    repo = os.environ.get("GITHUB_REPOSITORY")
    if not token or not repo:
        fail("GitHub hosting needs GITHUB_TOKEN and GITHUB_REPOSITORY")
    return repo, {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }


def _github_release_upload(mp4: Path, session):
    """Upload to a public release asset; works from GitHub runners where free hosts are blocked."""
    repo, headers = _github_headers()
    api = f"https://api.github.com/repos/{repo}"
    tag = "media-assets"
    r = session.get(f"{api}/releases/tags/{tag}", headers=headers, timeout=45)
    if r.status_code == 404:
        r = session.post(
            f"{api}/releases",
            headers=headers,
            json={
                "tag_name": tag,
                "name": "Temporary Reel hosts",
                "body": "Public MP4s kept only while Instagram ingests a Reel. Safe to delete.",
                "prerelease": True,
            },
            timeout=45,
        )
        r.raise_for_status()
        release = r.json()
    elif r.status_code == 200:
        release = r.json()
    else:
        fail(f"GitHub release lookup failed: HTTP {r.status_code}")

    asset_name = f"{mp4.stem}.mp4"
    existing = session.get(
        f"{api}/releases/{release['id']}/assets",
        headers=headers,
        params={"per_page": 100},
        timeout=45,
    )
    if existing.status_code == 200:
        for asset in existing.json():
            if asset.get("name") == asset_name:
                session.delete(
                    f"{api}/releases/assets/{asset['id']}", headers=headers, timeout=45
                )
    with mp4.open("rb") as fh:
        r = session.post(
            f"https://uploads.github.com/repos/{repo}/releases/{release['id']}/assets",
            params={"name": asset_name},
            headers={**headers, "Content-Type": "video/mp4"},
            data=fh,
            timeout=600,
        )
    if r.status_code >= 300:
        fail(f"GitHub asset upload failed: HTTP {r.status_code} {r.text[:160]}")
    asset = r.json()
    _HOSTED_ASSETS.append((repo, asset["id"]))
    return f"https://github.com/{repo}/releases/download/{tag}/{asset_name}"


def cleanup_hosted():
    """Best-effort removal of release assets after Instagram finishes ingesting."""
    for repo, asset_id in _HOSTED_ASSETS:
        try:
            token = os.environ.get("GITHUB_TOKEN")
            if not token:
                return
            requests.delete(
                f"https://api.github.com/repos/{repo}/releases/assets/{asset_id}",
                headers={
                    "Authorization": f"Bearer {token}",
                    "Accept": "application/vnd.github+json",
                    "X-GitHub-Api-Version": "2022-11-28",
                },
                timeout=45,
            )
        except Exception as exc:
            print(f"WARNING: could not remove hosted asset: {exc}", file=sys.stderr)


# Temporary hosts, tried in order with retries. Instagram only needs a public MP4 for ~1 minute.
TEMP_HOSTS = (
    ("catbox.moe", _catbox_upload),
    ("litterbox.catbox.moe", _litterbox_upload),
    ("uguu.se", _uguu_upload),
)


def temp_hosts():
    hosts = []
    if os.environ.get("GITHUB_TOKEN") and os.environ.get("GITHUB_REPOSITORY"):
        hosts.append(("github release", _github_release_upload))
    return hosts + list(TEMP_HOSTS)


def host_video(mp4: Path, slug: str, session):
    account = os.environ.get("R2_ACCOUNT_ID")
    key_id = os.environ.get("R2_ACCESS_KEY_ID")
    secret = os.environ.get("R2_SECRET_ACCESS_KEY")
    bucket = os.environ.get("R2_BUCKET")
    base = os.environ.get("R2_PUBLIC_BASE_URL")
    if all([account, key_id, secret, bucket, base]):
        import boto3
        key = f"taledrop/{slug}.mp4"
        s3 = boto3.client(
            "s3",
            endpoint_url=f"https://{account}.r2.cloudflarestorage.com",
            aws_access_key_id=key_id,
            aws_secret_access_key=secret,
            region_name="auto",
        )
        with mp4.open("rb") as fh:
            s3.upload_fileobj(fh, bucket, key, ExtraArgs={"ContentType": "video/mp4"})
        url = base.rstrip("/") + "/" + key
        print(f"hosted on R2: {url}")
        return verify_url(url, session)

    print("R2 not configured; using a temporary host (~3 hour expiry)")
    failures = []
    for name, uploader in temp_hosts():
        for attempt in (1, 2):
            try:
                url = uploader(mp4, session)
                verify_url(url, session)
                print(f"hosted on {name}: {url}")
                return url
            except Exception as exc:
                failures.append(f"{name} try {attempt}: {str(exc)[:160]}")
                print(f"WARNING: {name} hosting failed (try {attempt}): {exc}", file=sys.stderr)
                time.sleep(5)
    fail("all video hosts failed: " + " | ".join(failures[-5:]))


def youtube_client():
    client_id = os.environ.get("YOUTUBE_CLIENT_ID")
    client_secret = os.environ.get("YOUTUBE_CLIENT_SECRET")
    refresh_token = os.environ.get("YOUTUBE_REFRESH_TOKEN")
    if not all([client_id, client_secret, refresh_token]):
        fail("missing YouTube secrets")
    creds = Credentials(
        token=None,
        refresh_token=refresh_token,
        client_id=client_id,
        client_secret=client_secret,
        token_uri="https://oauth2.googleapis.com/token",
        scopes=YT_SCOPES,
    )
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def yt_existing_title(youtube, title):
    try:
        res = youtube.search().list(part="snippet", forMine=True, type="video", q=title, maxResults=10).execute()
    except Exception as exc:
        print(f"YouTube duplicate search unavailable: {exc}", file=sys.stderr)
        return None
    for item in res.get("items", []):
        if item.get("snippet", {}).get("title", "").strip() == title:
            vid = item["id"].get("videoId")
            return f"https://www.youtube.com/watch?v={vid}" if vid else None
    return None


def yt_upload(youtube, mp4: Path, cover: Path, title, description, tags):
    lang = LANG if LANG in ("hi", "en") else "en"
    body = {
        "snippet": {
            "title": title,
            "description": description,
            "tags": tags,
            "categoryId": "24" if lang == "hi" else "23",
            "defaultLanguage": lang,
            "defaultAudioLanguage": lang,
        },
        "status": {
            "privacyStatus": "public",
            "embeddable": True,
            "license": "youtube",
            "madeForKids": False,
            "selfDeclaredMadeForKids": False,
        },
    }
    media = MediaFileUpload(str(mp4), mimetype="video/mp4", resumable=True)
    req = youtube.videos().insert(part="snippet,status", body=body, media_body=media, notifySubscribers=True)
    response = None
    while response is None:
        status, response = req.next_chunk()
        if status:
            print(f"YouTube upload {int(status.progress() * 100)}%")
    video_id = response.get("id")
    if not video_id:
        fail("YouTube upload returned no video id")
    if cover.exists():
        try:
            youtube.thumbnails().set(
                videoId=video_id,
                media_body=MediaFileUpload(str(cover), mimetype="image/jpeg"),
            ).execute()
        except Exception as exc:
            print(f"WARNING: thumbnail set failed: {exc}", file=sys.stderr)
    return f"https://www.youtube.com/watch?v={video_id}"


def ig_existing(session, ig_user, title, caption):
    payload = {
        "fields": "id,caption,timestamp,permalink",
        "limit": "25",
        "access_token": os.environ["IG_ACCESS_TOKEN"],
    }
    try:
        r = ig_call(
            session,
            "GET",
            f"{IG_API}/{ig_user}/media",
            payload,
            "Instagram media list",
            attempts=2,
        )
    except RuntimeError as exc:
        if "(403)" in str(exc):
            print(
                "WARNING: Instagram media list unavailable (403); using local history for duplicate checks",
                file=sys.stderr,
            )
            return None
        raise
    for item in r.json().get("data", []):
        existing = item.get("caption") or ""
        if existing.strip() == caption or title in existing:
            return item.get("permalink") or f"https://www.instagram.com/({item['id']})"
    return None


def ig_publish(session, ig_user, video_url, title, caption):
    token = os.environ["IG_ACCESS_TOKEN"]
    r = ig_call(
        session,
        "POST",
        f"{IG_API}/{ig_user}/media",
        {
            "media_type": "REELS",
            "video_url": video_url,
            "caption": caption,
            "access_token": token,
        },
        "Instagram create media container",
    )
    container = r.json().get("id")
    if not container:
        fail("Instagram create container returned no id")

    status = "IN_PROGRESS"
    for attempt in range(20):
        q = ig_call(
            session,
            "GET",
            f"{IG_API}/{container}",
            {"fields": "id,status,status_code", "access_token": token},
            "Instagram container status",
            attempts=3,
        )
        data = q.json()
        status = data.get("status_code", "IN_PROGRESS")
        if status == "FINISHED":
            break
        if status in ("ERROR", "EXPIRED"):
            fail(f"Instagram container {status}: {data.get('status')}")
        print(f"Instagram processing {attempt + 1}/20: {data.get('status')}")
        time.sleep(15)
    if status != "FINISHED":
        fail("Instagram processing timeout")

    # Not retried: a lost response here could still have published the Reel.
    p = session.post(
        f"{IG_API}/{ig_user}/media_publish",
        params=ig_params({"creation_id": container, "access_token": token}),
        timeout=90,
    )
    if not p.ok:
        api_error(p, "Instagram publish")
    media_id = p.json().get("id")
    if not media_id:
        fail("Instagram publish returned no media id")

    try:
        v = ig_call(
            session,
            "GET",
            f"{IG_API}/{media_id}",
            {
                "fields": "id,caption,media_type,timestamp,permalink",
                "access_token": token,
            },
            "Instagram verify",
            attempts=3,
        )
        permalink = v.json().get("permalink") or f"https://www.instagram.com/({media_id})"
    except Exception as exc:
        # The Reel is already live at this point; a failed read must not look like a failed publish.
        print(f"WARNING: Instagram verify failed after publish: {exc}", file=sys.stderr)
        permalink = f"https://www.instagram.com/({media_id})"
    return media_id, permalink


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--mode", default="")
    ap.add_argument("--lang", default="", help="en (default) or hi; hindi-* modes imply hi")
    ap.add_argument(
        "--ig-only",
        action="store_true",
        help="skip YouTube and only (re)publish the Instagram Reel for an existing project",
    )
    args = ap.parse_args()
    use_language(args.lang or ("hi" if args.mode.startswith("hindi") else "en"))

    project = Path(args.project).resolve()
    meta = json.loads((project / "publish.json").read_text(encoding="utf-8"))
    script_path = project / "script.json"
    if script_path.exists():
        script = json.loads(script_path.read_text(encoding="utf-8"))
    elif args.ig_only:
        print("WARNING: script.json missing; validating from publish.json only", file=sys.stderr)
        script = {"title": meta.get("title", ""), "sources": []}
    else:
        fail(f"missing script.json in {project}")
    title, description, tags, caption = validate(meta, script)

    mp4 = project / "renders" / f"{project.name}.mp4"
    cover = project / "review" / "cover.jpg"
    if not mp4.exists() or not cover.exists():
        fail(f"missing MP4 or cover in {project}")

    slug = project.name
    sources = script.get("sources", [])
    history = load_history()
    existing = next((e for e in history if e.get("slug") == slug or e.get("title") == title), None)
    session = requests.Session()
    session.headers.update({"User-Agent": "taledrop-cloud/1.0"})

    yt_url = existing.get("youtube_url") if existing else None
    ig_url = existing.get("instagram_url") if existing else None
    status = "youtube+instagram published"

    def record(status_text):
        entry = {
            "date": datetime.now(IST).isoformat(),
            "slug": slug,
            "mode": args.mode,
            "title": title,
            "youtube_url": yt_url,
            "instagram_url": ig_url,
            "sources": sources,
            "status": status_text,
        }
        current = [e for e in load_history() if e.get("slug") != slug and e.get("title") != title]
        current.append(entry)
        save_history(current)

    video_url = None
    if not yt_url and not args.ig_only:
        youtube = youtube_client()
        duplicate = yt_existing_title(youtube, title)
        if duplicate:
            print(f"duplicate on YouTube, skipping both: {duplicate}")
            append_log(f"SKIPPED-DUPLICATE | {args.mode} | `{slug}` | {title} | {duplicate}")
            print(json.dumps({"status": "skipped-duplicate", "youtube_url": duplicate}))
            return
        yt_url = yt_upload(youtube, mp4, cover, title, description, tags)
        # Save immediately so a later Instagram failure cannot cause a duplicate YouTube upload on retry.
        record("youtube uploaded; instagram pending")
    else:
        if yt_url:
            print(f"resuming existing YouTube upload: {yt_url}")
        else:
            print("Instagram-only run: skipping YouTube upload")

    ig_user = os.environ.get("IG_ACCESS_TOKEN") and os.environ.get("IG_USER_ID")
    if ig_url:
        print(f"resuming existing Instagram Reel: {ig_url}")
    elif not ig_user:
        print("WARNING: Instagram secrets missing; skipped Reel")
        status = "youtube published; instagram skipped-missing-secrets"
    else:
        ig_user = os.environ["IG_USER_ID"]
        try:
            duplicate_ig = ig_existing(session, ig_user, title, caption)
            if duplicate_ig:
                ig_url = duplicate_ig
                status = "youtube published; instagram skipped-duplicate"
            else:
                if video_url is None:
                    video_url = host_video(mp4, slug, session)
                media_id, ig_url = ig_publish(session, ig_user, video_url, title, caption)
        except Exception as exc:
            reason = str(exc).replace("\n", " ")[:300]
            status = f"youtube published; instagram failed: {reason}"
            print(f"WARNING: Instagram Reel failed, YouTube is still live: {reason}", file=sys.stderr)
            if "API access blocked" in reason or "code=200" in reason or "OAuthException" in reason:
                print(IG_BLOCKED_HINT, file=sys.stderr)
        finally:
            cleanup_hosted()

    record(status)
    append_log(
        f"{status} | {args.mode} | `{slug}` | {title} | "
        f"YT: {yt_url} | IG: {ig_url or 'none'} | sources: {len(sources)} verified"
    )
    print(json.dumps({"status": status, "youtube_url": yt_url, "instagram_url": ig_url}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        append_log(f"FAILED | {sys.argv[1] if len(sys.argv) > 1 else ''} | {type(exc).__name__}: {exc}")
        raise
