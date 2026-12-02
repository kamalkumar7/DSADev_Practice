import subprocess
from datetime import datetime
from pathlib import Path


DSA_MD = Path(__file__).parent.parent / "dsa.md"
REPO_ROOT = Path(__file__).parent.parent.parent


def _difficulty_emoji(difficulty: str) -> str:
    return {"Easy": "🟢", "Medium": "🟡", "Hard": "🔴"}.get(difficulty, "⚪")


def append_potd_entry(potd: dict) -> None:
    today = datetime.now().strftime("%d-%b-%Y")
    emoji = _difficulty_emoji(potd["difficulty"])
    entry = (
        f"\n## {today}\n\n"
        f"| # | Platform | Problem | Difficulty | Topic | Status |\n"
        f"|---|----------|---------|------------|-------|--------|\n"
        f"| 1 | LeetCode | [{potd['number']}. {potd['title']}]({potd['url']}) "
        f"| {emoji} {potd['difficulty']} | {potd['topics']} | ✅ Solved |\n"
    )
    with open(DSA_MD, "a", encoding="utf-8") as f:
        f.write(entry)


def git_commit(potd: dict) -> str:
    today = datetime.now().strftime("%d-%b-%Y")
    msg = f"dsa log {today}: LC {potd['number']}. {potd['title']} [{potd['difficulty']}]"

    subprocess.run(["git", "-C", str(REPO_ROOT), "add", str(DSA_MD)], check=True)
    result = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "commit", "-m", msg],
        capture_output=True, text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip())

    push = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "push"],
        capture_output=True, text=True,
    )
    if push.returncode != 0:
        raise RuntimeError(push.stderr.strip())

    return msg
