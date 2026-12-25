from automation.music import IDEALIS_ROTATION, MOODS, bed, fetch


def test_every_mood_has_a_link():
    assert len(MOODS) == 17 and all(u.startswith("https://vt.tiktok.com/") for u, _ in MOODS.values())
    assert set(IDEALIS_ROTATION) <= set(MOODS)


def test_unknown_mood_gives_no_music(tmp_path):
    assert fetch("tidak-ada", tmp_path) is None


def test_bed_filter_names_its_output():
    f = bed(3, 30, "[key]", "mus")
    assert f.startswith("[3:a]") and f.endswith("[mus]") and "atrim=0:30.00" in f
