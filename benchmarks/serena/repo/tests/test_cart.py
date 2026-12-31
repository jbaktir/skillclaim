from src.cart import total
from src.api import price_with_tax


def test_total():
    assert total(100) == 120


def test_price_with_tax():
    assert price_with_tax(50) == 60
