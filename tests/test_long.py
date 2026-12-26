import json

from automation.long_compilation import chapters, compilation_ids, pick


def test_pick_counts_down_to_the_most_viewed():
    vids = [("1", 10, 60, ""), ("2", 50, 60, ""), ("3", 30, 60, ""), ("4", 99, 10, ""), ("5", 70, 60, "")]
    assert [v[0] for v in pick(vids, {"5"}, 2)] == ["3", "2"]


def test_only_earlier_compilations_count_as_used():
    lines = [json.dumps({"title": "Top 15 Tantangan Logika Idealis Paling Susah", "description": "x 7111111111111111111"}),
             json.dumps({"title": "Tes? 3 Tantangan Logika Idealis #9", "description": "7222222222222222222"})]
    assert compilation_ids(lines) == ({"7111111111111111111"}, 1)


def test_chapters_start_at_zero():
    assert chapters([0, 65.4], ["#2 A", "#1 B"]) == "0:00 #2 A\n1:05 #1 B"
