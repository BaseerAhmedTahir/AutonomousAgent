# Autonomous Agent Backend

This is the Python backend for the Autonomous Agent system, providing GUI automation capabilities and agent execution logic.

## Features

### 1. Floating Widget (`floating_widget.py`)
- Always-on-top, draggable widget for agent control
- Automatic permission detection and setup for macOS/Windows
- Real-time status monitoring and logging
- Cross-platform support

### 2. GUI Automation (`gui_automation.py`)
- Screen element detection using OS accessibility APIs
- Visual fallback using computer vision
- Social media automation (LinkedIn, Facebook, Twitter)
- Cross-platform mouse/keyboard control

### 3. GitHub Agent (`github_agent.py`)
- Profile analysis with recommendations
- Automated project creation with README, tests, and documentation
- Daily commit automation for contribution streaks
- Code review and refactoring with self-reflection
- Integration with GitHub REST API

### 4. Social Media Agent (`social_media_agent.py`)
- API-first approach with GUI fallback
- Twitter API integration
- Intelligent fallback for LinkedIn/Facebook (API restrictions)
- Self-reflection on failures with strategic pivoting
- Post scheduling and community engagement

## Installation

```bash
cd agent_backend
pip install -r requirements.txt
```

## Usage

### Running the Floating Widget

```bash
python floating_widget.py
```

The widget will:
1. Check for required permissions
2. Guide you through granting access (one-time setup)
3. Monitor for tasks from the web dashboard
4. Execute automation tasks

### Permissions Setup

#### macOS
1. System Settings > Privacy & Security > Accessibility
2. Add Terminal or Python to the list
3. Enable the checkbox

#### Windows
1. Run the script as Administrator
2. Right-click > "Run as administrator"

## Architecture

### Multi-Agent System
The backend implements a hybrid CrewAI + LangGraph architecture:

- **High-Level Planning**: CrewAI manages goal decomposition
- **Task Execution**: LangGraph handles stateful, self-correcting workflows
- **GUI Fallback**: Multimodal automation when APIs fail

### Reflexion Pattern
Tasks that fail are automatically:
1. Logged with error details
2. Reflected upon using self-critique
3. Retried with improved strategy (up to 3 attempts)

### API-to-GUI Fallback
For social media platforms with API restrictions:
1. Attempt API-based posting first (fast, reliable)
2. On failure, reflect on the error
3. Automatically pivot to GUI automation
4. Complete the task using computer vision and mouse/keyboard control

## Integration with Web Dashboard

The Python backend integrates with the React dashboard via:
- Supabase database for task state
- Edge Functions for orchestration
- Real-time task status updates

## Demo Scenarios

### Demo 1: Self-Correcting Code Agent
Shows Reflexion architecture fixing buggy code through iterative self-critique.

### Demo 2: API-to-GUI Fallback
Shows intelligent pivoting from failed LinkedIn API to successful GUI automation.

## Environment Variables

Create a `.env` file:
```
GITHUB_TOKEN=your_github_token
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
```

## Security Notes

- GitHub tokens require `repo` scope
- Twitter credentials need OAuth 1.0a flow
- GUI automation requires explicit user permission grants
- All sensitive operations require user confirmation
