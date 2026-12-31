USERS = {"ada": "h:ada"}


def connect():
    return USERS


def query_user(name):
    return USERS.get(name)
