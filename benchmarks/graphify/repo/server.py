from api import handle


def serve(name, pw, token):
    return {"ok": bool(handle(name, pw, token))}
