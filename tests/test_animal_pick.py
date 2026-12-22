import os
from automation.animal_short import list_candidates, load_sources, pick


def test_pick_filters_and_orders():
    c = [("1" * 19, 5, 40, "a", "botfly kitten"), ("2" * 19, 9, 40, "a", "Bot fly larvae removed"),
         ("3" * 19, 99, 200, "a", "botfly"), ("4" * 19, 50, 30, "b", "tick on dog")]
    assert [x[0] for x in pick(c, used={"4" * 19})] == ["2" * 19, "1" * 19]


def test_pick_skips_unrelated_titles():
    c = [("1" * 19, 999, 40, "a", "Stealing pizza #sheltercat"), ("2" * 19, 1, 40, "a", "Cuterebra in a cat")]
    assert [x[0] for x in pick(c, used=set())] == ["2" * 19]


def test_load_sources_skips_comments(tmp_path):
    p = tmp_path / "s.txt"
    p.write_text("# x\ntanyaj828\n\n@bigfoot.monkey\n")
    assert load_sources(p) == ["tanyaj828", "bigfoot.monkey"]


def test_candidates_keep_cache_when_listing_fails(tmp_path):
    cache = tmp_path / "c.tsv"
    cache.write_text("6988137904593702149\t24100000\t42\ttanyaj828\tkitten\n")
    os.utime(cache, (0, 0))  # stale
    assert list_candidates(["tanyaj828"], cache, lister=lambda a: [])[0][0] == "6988137904593702149"
