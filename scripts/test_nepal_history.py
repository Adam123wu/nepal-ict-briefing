import json
from pathlib import Path
from datetime import date
import tempfile
import unittest

from preserve_nepal_history import preserve


class HistoryTest(unittest.TestCase):
    def test_opportunities_only_count_explicit_commercial_events(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'config').mkdir()
            report = {
                'windowStart': '2026-12-12',
                'windowEnd': '2026-12-25',
                'issue': 'W51-52',
                'countries': {'np': {'sections': [{'items': [
                    {'id': 'analysis-only', 'opportunity': 'Analysis text', 'isCommercialOpportunity': False},
                    {'id': 'commercial', 'opportunity': 'Verified opportunity', 'isCommercialOpportunity': True},
                    {'id': 'unflagged', 'opportunity': 'Analysis without a commercial flag'},
                    {'id': 'empty', 'isCommercialOpportunity': False},
                ]}]}},
            }
            (root / 'config/nepal-report.json').write_text(json.dumps(report))
            path = root / 'config/history-reports.json'
            path.write_text('[]')

            self.assertTrue(preserve(root, date(2026, 12, 26)))
            history = json.loads(path.read_text())
            self.assertEqual(history[0]['stats']['news'], 4)
            self.assertEqual(history[0]['stats']['opportunities'], 1)
            before = path.read_bytes()
            self.assertFalse(preserve(root, date(2026, 12, 27)))
            self.assertEqual(before, path.read_bytes())

    def test_due_and_immutable(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / 'config').mkdir()
            report = {
                'windowStart': '2026-09-05',
                'windowEnd': '2026-09-18',
                'issue': 'W37-38',
                'period': '中文',
                'periodEn': 'English',
                'countries': {'np': {'sections': []}},
            }
            (root / 'config/nepal-report.json').write_text(json.dumps(report))
            path = root / 'config/history-reports.json'
            path.write_text('[]')

            self.assertFalse(preserve(root, date(2026, 9, 18)))
            self.assertTrue(preserve(root, date(2026, 9, 19)))
            before = path.read_bytes()
            self.assertFalse(preserve(root, date(2026, 10, 3)))
            self.assertEqual(before, path.read_bytes())

            history = json.loads(path.read_text())
            self.assertEqual(history[0]['status'], '历史完整期，共 0 条核验事件。')
            self.assertEqual(history[0]['periodEn'], 'English')
            self.assertEqual(history[0]['period'], '中文')
