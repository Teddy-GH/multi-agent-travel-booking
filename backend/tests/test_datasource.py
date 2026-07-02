import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from src.services import datasource


class DatasourceTests(unittest.TestCase):
    def test_load_accepts_utf8_bom(self) -> None:
        with TemporaryDirectory() as tmpdir:
            path = Path(tmpdir)
            (path / "flights.json").write_bytes(b"\xef\xbb\xbf[{\"id\": 1}]")

            with patch.object(datasource, "_BASE", path):
                self.assertEqual(datasource.flights(), [{"id": 1}])


if __name__ == "__main__":
    unittest.main()
