from src.billing import final_price


def order_total(amount, pct=10):
    return final_price(amount, pct)
