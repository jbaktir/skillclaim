import unittest
from src.stats import mean


class TestStats(unittest.TestCase):
    def test_mean_of_values(self):
        self.assertEqual(mean([2, 4, 6]), 4)
    def test_mean_of_negative(self):
        self.assertEqual(mean([-2, 2]), 0)


if __name__ == "__main__":
    unittest.main()
