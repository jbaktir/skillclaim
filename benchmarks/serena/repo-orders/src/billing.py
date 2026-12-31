"""Billing helpers."""

def tax_rate(country):
    return 0.2


def apply_discount(amount, pct):
    return amount * (1 - pct / 100)


def final_price(amount, pct):
    return apply_discount(amount, pct)
