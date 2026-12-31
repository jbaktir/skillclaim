"""Shipping price helpers."""

from decimal import Decimal

STANDARD_RATE = Decimal("0.05")


class ShippingPolicy:
    """Policy for standard shipping."""

    @staticmethod
    def apply(amount):
        return Decimal(str(amount)) * STANDARD_RATE


def calculate_shipping(amount, express=False):
    base = ShippingPolicy.apply(amount)
    if express:
        return base * 2
    return base
