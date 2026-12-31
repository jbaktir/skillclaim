from app.pricing import calculate_shipping


def checkout_total(amount, express=False):
    return amount + calculate_shipping(amount, express)
