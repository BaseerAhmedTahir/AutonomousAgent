import sys
import unittest
from pathlib import Path
from unittest.mock import patch, Mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from github_agent import GitHubAgent


class TestReporting(unittest.TestCase):
    @patch('github_agent.subprocess.run')
    def test_executes_tests(self, run):
        run.return_value = Mock(returncode=0)
        agent = GitHubAgent.__new__(GitHubAgent)
        self.assertEqual(agent.test_code('.') ['status'], 'success')
        self.assertEqual(run.call_args.args[0], [sys.executable, '-m', 'pytest'])

    @patch('github_agent.subprocess.run')
    def test_failure_not_reported_as_success(self, run):
        run.return_value = Mock(returncode=1, stderr='failure', stdout='')
        agent = GitHubAgent.__new__(GitHubAgent)
        self.assertEqual(agent.test_code('.')['status'], 'failed')
