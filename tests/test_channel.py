from automation.channel import ids_from_descriptions, last_number

L = ['{"title":"3 Tantangan Logika Idealis #7 🤯","description":"Sumber video TikTok @idealis92: 7509665708083514680 7570933820573125906"}',
     '{"title":"Ngeri! Larva di Leher Kucing 😱","description":"Sumber video TikTok @tanyaj828: 6988137904593702149"}']


def test_used_ids_from_descriptions():
    assert {"7509665708083514680", "7570933820573125906"} <= ids_from_descriptions(L)


def test_used_ids_include_old_6_prefix():
    assert "6988137904593702149" in ids_from_descriptions(L)


def test_last_number():
    assert last_number(L) == 7
