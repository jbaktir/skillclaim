from app.pricing import calculate_shipping


def test_calculate_shipping():
    assert calculate_shipping(100) == 5
