"""What is already on the YouTube channel, read back from the channel itself: the TikTok IDs written into
video descriptions and the last "Idealis #N". Scheduled sessions cannot push to GitHub, so this is the
only state that survives between runs."""
import json, pathlib, re, subprocess, sys

UPLOADER = pathlib.Path(__file__).resolve().parent.parent / ".claude/skills/youtube-uploader/scripts"
TIKTOK_ID = re.compile(r"\b([67]\d{18})\b")  # older TikTok IDs start with 6


def read_channel():
    """One JSON line {"title", "description"} per upload, from channel-state.js."""
    r = subprocess.run(["node", "channel-state.js"], cwd=UPLOADER, capture_output=True, text=True)
    if r.returncode:
        sys.exit("Could not read channel state; nothing uploaded. " + r.stderr[-300:])
    return r.stdout.splitlines()


def ids_from_descriptions(lines):
    used = set()
    for line in lines:
        used |= set(TIKTOK_ID.findall(json.loads(line)["description"]))
    return used


def last_number(lines):
    nums = [int(m.group(1)) for line in lines if (m := re.search(r"Idealis #(\d+)", json.loads(line)["title"]))]
    return max(nums, default=0)
