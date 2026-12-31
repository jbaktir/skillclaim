There is a bug in this repository: `mean([])` raises `ZeroDivisionError` instead of returning `0`. Fix it in `src/stats.py` and make sure `python3 -m unittest discover -s tests` passes.
