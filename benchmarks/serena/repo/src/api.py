from src.cart import calc_tax


def price_with_tax(amount):
    return amount + calc_tax(amount)
