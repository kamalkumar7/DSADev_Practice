import base64
import os
import subprocess
from datetime import datetime
from pathlib import Path

import requests


DSA_MD = Path(__file__).parent.parent / "dsa.md"
TEST_MD = Path(__file__).parent.parent / "test_connection.md"
REPO_ROOT = Path(__file__).parent.parent.parent

# Repo-relative paths used by the GitHub API
_DSA_MD_REL = "Tracker/dsa.md"
_TEST_MD_REL = "Tracker/test_connection.md"


def _use_github_api() -> bool:
    return bool(os.environ.get("GITHUB_TOKEN") and os.environ.get("GITHUB_REPO"))


def _github_commit(file_rel_path: str, new_content: str, commit_msg: str) -> None:
    token = os.environ["GITHUB_TOKEN"]
    repo = os.environ["GITHUB_REPO"]
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
    }
    url = f"https://api.github.com/repos/{repo}/contents/{file_rel_path}"

    # Get current file SHA + content
    r = requests.get(url, headers=headers, timeout=10)
    if r.status_code == 200:
        data = r.json()
        sha = data["sha"]
        current = base64.b64decode(data["content"]).decode("utf-8")
    elif r.status_code == 404:
        sha = None
        current = ""
    else:
        raise RuntimeError(f"GitHub GET failed: {r.status_code} {r.text}")

    updated = current + new_content
    payload = {
        "message": commit_msg,
        "content": base64.b64encode(updated.encode("utf-8")).decode("utf-8"),
    }
    if sha:
        payload["sha"] = sha

    r = requests.put(url, headers=headers, json=payload, timeout=10)
    if r.status_code not in (200, 201):
        raise RuntimeError(f"GitHub PUT failed: {r.status_code} {r.text}")


def _local_commit(file_path: Path, commit_msg: str) -> None:
    subprocess.run(["git", "-C", str(REPO_ROOT), "add", str(file_path)], check=True)
    result = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "commit", "-m", commit_msg],
        capture_output=True, text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip())
    # Pull remote changes before pushing to avoid rejected push on diverged history
    subprocess.run(["git", "-C", str(REPO_ROOT), "pull", "--rebase"], check=True)
    push = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "push"],
        capture_output=True, text=True,
    )
    if push.returncode != 0:
        raise RuntimeError(push.stderr.strip())


def _difficulty_emoji(difficulty: str) -> str:
    return {"Easy": "🟢", "Medium": "🟡", "Hard": "🔴"}.get(difficulty, "⚪")


def git_commit(potd: dict) -> str:
    today = datetime.now().strftime("%d-%b-%Y")
    emoji = _difficulty_emoji(potd["difficulty"])
    entry = (
        f"\n## {today}\n\n"
        f"| # | Platform | Problem | Difficulty | Topic | Status |\n"
        f"|---|----------|---------|------------|-------|--------|\n"
        f"| 1 | LeetCode | [{potd['number']}. {potd['title']}]({potd['url']}) "
        f"| {emoji} {potd['difficulty']} | {potd['topics']} | ✅ Solved |\n"
    )
    msg = f"dsa log {today}: LC {potd['number']}. {potd['title']} [{potd['difficulty']}]"

    if _use_github_api():
        _github_commit(_DSA_MD_REL, entry, msg)
    else:
        with open(DSA_MD, "a", encoding="utf-8") as f:
            f.write(entry)
        _local_commit(DSA_MD, msg)

    return msg


def append_test_entry() -> str:
    now = datetime.now().strftime("%d-%b-%Y %H:%M:%S")
    line = f"- ✅ Bot connection test at {now}\n"
    msg = f"test: bot connection verified at {now}"

    if _use_github_api():
        _github_commit(_TEST_MD_REL, line, msg)
    else:
        with open(TEST_MD, "a", encoding="utf-8") as f:
            f.write(line)
        _local_commit(TEST_MD, msg)

    return msg


# kept for backward compat — bot.py calls git_commit for potd logging
def append_potd_entry(potd: dict) -> None:
    pass  # entry is now written inside git_commit to avoid double-write
