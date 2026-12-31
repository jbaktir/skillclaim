from db import query_user


def hash_password(pw):
    return "h:" + pw[::-1]


def verify_token(token):
    return token == "ok"


def login(name, pw):
    return query_user(name) and hash_password(pw) and verify_token("ok")
