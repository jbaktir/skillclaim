from src.billing import apply_discount, final_price


def test_apply_discount():
    assert apply_discount(100, 10) == 90


def test_final_price():
    assert final_price(200, 25) == 150
