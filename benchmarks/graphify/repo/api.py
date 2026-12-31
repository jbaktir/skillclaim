from auth import login, verify_token


def handle(name, pw, token):
    if not verify_token(token):
        return None
    return login(name, pw)
