import pytest
from automation.animal_short import description, upload


def test_upload_failure_exits_nonzero(tmp_path):
    with pytest.raises(SystemExit):
        upload(tmp_path / "x.mp4", "t", "d", cmd=["false"])


def test_description_has_source():
    assert description("Kucing", "tanyaj828", "6988137904593702149").endswith(
        "Sumber video TikTok @tanyaj828: 6988137904593702149")
