from automation.daily_compilation import youtube_title


def info(*types, guess=False):
    return {"challenge": "TANPA HARUS TUMPAH AIRNYA?", "events": [{"t": 1, "type": t, **({"guess": True} if guess else {})} for t in types]}


def test_title_says_idealis_lost_when_challengers_won():
    t = youtube_title([info("success"), info("money"), info("fail")], 14)
    assert t.startswith("Idealis Kalah 2x!") and t.endswith("Tantangan Logika Idealis #14 🤯")


def test_title_when_everyone_failed():
    assert youtube_title([info("fail"), info("fail"), info("fail")], 3).startswith("Semua Gagal! Idealis Menang Telak")


def test_guessed_outcome_makes_no_claim():
    t = youtube_title([info("success", guess=True)] * 3, 5)
    assert "Kalah" not in t and "Menang" not in t and len(t) <= 100


from automation.daily_compilation import teaser_at


def test_single_challenge_failed_title():
    assert youtube_title([info("fail")], 21).startswith("Gagal! Idealis Menang 😎")


def test_single_challenge_lost_title():
    assert youtube_title([info("money")], 21).startswith("Idealis Kalah! 😭")


def test_teaser_shows_the_payoff_moment():
    parts = [[0, 8], [40, 60]]
    # last success/money moment wins, starting a little before it
    assert teaser_at({"parts": parts, "events": [{"t": 45, "type": "fail"}, {"t": 55, "type": "money"}]}) == 54.4
    # no events: near the end of the last part
    assert teaser_at({"parts": parts, "events": []}) == 57.0
