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


from automation.animal_short import description, kind, recent_kinds


def test_kind_reads_animal_and_parasite():
    assert kind("Bot fly removal out of a stray kitten nose") == ("kucing", "larva")
    assert kind("A Chihuahua has a tick removed from its belly") == ("anjing", "kutu")
    assert kind("Removing mangoworms from this furbaby feet #Cat") == ("kucing", "ulat")
    assert kind("Botfly Removal from a Squirrel")[0] == "lainnya"


def test_pick_avoids_the_same_kind_as_the_last_upload():
    c = [("1" * 19, 99, 40, "a", "botfly kitten"), ("2" * 19, 5, 40, "a", "tick on dog")]
    assert pick(c, used=set(), recent=[("kucing", "larva")])[0][0] == "2" * 19
    assert pick(c, used=set(), recent=[])[0][0] == "1" * 19  # no history: most viewed


def test_recent_kinds_newest_first_from_animal_uploads_only():
    import json
    cands = [("7" + "1" * 18, 1, 40, "a", "tick on dog"), ("7" + "2" * 18, 1, 40, "b", "botfly kitten")]
    lines = [json.dumps({"title": "x", "description": "Sumber video TikTok @a: 7" + "1" * 18}),
             json.dumps({"title": "Idealis #3", "description": "Sumber video TikTok @idealis92: 7" + "3" * 18}),
             json.dumps({"title": "y", "description": "Sumber video TikTok @b: 7" + "2" * 18})]
    assert recent_kinds(lines, cands) == [("anjing", "kutu"), ("kucing", "larva")]


def test_description_hashtag_follows_the_animal():
    assert "#anjing" in description("Anjing", "a", "1") and "#kucing" not in description("Anjing", "a", "1")


def test_kitten_rescuer_account_counts_as_cat_when_title_is_cut():
    assert kind("Bot fly larvae removed from a 2 p...", "kellykurtzhals") == ("kucing", "larva")


def test_candidates_drop_accounts_removed_from_the_list(tmp_path):
    cache = tmp_path / "c.tsv"
    cache.write_text("7111111111111111111\t9\t40\tbombervids\ttick\n7222222222222222222\t1\t40\ttanyaj828\tbotfly\n")
    assert [c[3] for c in list_candidates(["tanyaj828"], cache, lister=lambda a: [])] == ["tanyaj828"]
