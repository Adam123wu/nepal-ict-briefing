import hashlib
import json
import os
import subprocess
import sys
import unittest
from analyze_nepal_deepseek import ROOT, packet, parse_item_ids, validate


class AnalysisTests(unittest.TestCase):
    def setUp(self):
        self.source = {'items': [{'id': 'a', 'links': [{'url': 'https://nta.gov.np/a'}]}]}
        fields = {k: 'Evidence-specific assessment' for k in ('change', 'customerImpact', 'competition', 'nextAction', 'uncertainty')}
        self.result = {'items': [{'id': 'a', 'evidenceUrls': ['https://nta.gov.np/a'], 'zh': fields.copy(), 'en': fields.copy()}]}

    def test_valid(self):
        self.assertEqual(validate(self.result, self.source), self.result)

    def test_invented_source(self):
        self.result['items'][0]['evidenceUrls'] = ['https://example.com/fake']
        with self.assertRaises(ValueError):
            validate(self.result, self.source)

    def test_missing_translation(self):
        del self.result['items'][0]['en']['change']
        with self.assertRaises(ValueError):
            validate(self.result, self.source)

    def test_wrong_id(self):
        self.result['items'][0]['id'] = 'invented'
        with self.assertRaises(ValueError):
            validate(self.result, self.source)

    def test_input_allowlist(self):
        report = {'issue': 'test', 'countries': {'np': {'sections': [{'items': [{'id': 'a', 'secret': 'private'}]}]}}}
        self.assertNotIn('secret', packet(report)['items'][0])

    def test_real_report_has_evidence(self):
        source = packet(json.loads((ROOT / 'config/nepal-report.json').read_text()))
        for item in source['items']:
            self.assertTrue(item['links'])
            self.assertTrue(all(link['url'].startswith('https://') for link in item['links']))

    def test_selection_preserves_report_order_and_allowlist(self):
        report = {'issue': 'test', 'countries': {'np': {'sections': [{'items': [
            {'id': 'a', 'secret': 'private'}, {'id': 'b'}, {'id': 'c'}]}]}}}
        first = packet(report, parse_item_ids(' c, a '))
        second = packet(report, parse_item_ids('a,c'))
        self.assertEqual([i['id'] for i in first['items']], ['a', 'c'])
        self.assertEqual(first, second)
        self.assertNotIn('secret', first['items'][0])
        digest = lambda value: hashlib.sha256(json.dumps(value, ensure_ascii=False).encode()).hexdigest()
        self.assertEqual(digest(first), digest(second))
        self.assertNotEqual(digest(first), digest(packet(report)))

    def test_selection_rejects_empty_duplicate_and_unknown_ids(self):
        report = {'issue': 'test', 'countries': {'np': {'sections': [{'items': [{'id': 'a'}]}]}}}
        for raw in ('', 'a,', ',a', 'a, ,b', 'a,a', 'a, a'):
            with self.subTest(value=raw), self.assertRaises(ValueError):
                parse_item_ids(raw)
        for ids in ([], ['a', 'a'], ['a', 'missing'], ['']):
            with self.subTest(ids=ids), self.assertRaises(ValueError):
                packet(report, ids)
        self.assertIsNone(parse_item_ids(None))

    def test_validate_result_against_selected_packet(self):
        report = {'issue': 'test', 'countries': {'np': {'sections': [{'items': [
            {'id': 'a', 'links': [{'url': 'https://nta.gov.np/a'}]},
            {'id': 'b', 'links': [{'url': 'https://nta.gov.np/b'}]}]}]}}}
        selected = packet(report, ['a'])
        self.assertEqual(validate(self.result, selected), self.result)
        self.result['items'][0]['id'] = 'b'
        with self.assertRaises(ValueError):
            validate(self.result, selected)

    def test_cli_dry_run_and_environment_selection(self):
        report = json.loads((ROOT / 'config/nepal-report.json').read_text())
        item_id = packet(report)['items'][0]['id']
        env = {**os.environ, 'REVIEWED_ITEM_IDS': item_id}
        env.pop('DEEPSEEK_API_KEY', None)
        cmd = [sys.executable, str(ROOT / 'scripts/analyze_nepal_deepseek.py'), '--dry-run']
        result = subprocess.run(cmd, env=env, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('Ready: 1 reviewed items', result.stdout)
        result = subprocess.run(cmd + ['--item-ids', ''], env=env, capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('must not be empty', result.stderr)
