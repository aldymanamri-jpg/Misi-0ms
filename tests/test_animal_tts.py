from automation.animal_short import tts_body


def test_tts_request_has_only_the_narration():
    # the backup TTS model reads any instruction aloud, so the request may hold the narration alone
    text = "Anak kucing ini kesakitan. Tulis di komentar!"
    body = tts_body(text)
    assert body["contents"][0]["parts"] == [{"text": text}]


from automation.animal_short import place


def test_place_pulls_lines_earlier_when_the_end_is_tight():
    # 23.5 s clip, last line asked for 22 s but lasts 2.5 s: it must move earlier, not be dropped
    at = place([0, 5, 10, 15, 20, 22], [3.9, 3.1, 3.1, 2.8, 2.9, 2.5], 23.5)
    assert at is not None and at[-1] + 2.5 <= 23.5 - 0.3
    assert all(at[i] + d + 0.2 <= at[i + 1] + 1e-9 for i, d in enumerate([3.9, 3.1, 3.1, 2.8, 2.9]))


def test_place_gives_up_when_speech_is_longer_than_clip():
    assert place([0, 1], [10, 10], 15) is None
