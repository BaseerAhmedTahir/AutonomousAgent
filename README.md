# Autonomous Agent System

An intelligent, self-correcting autonomous agent that helps users achieve career goals through automated GitHub contributions, social media engagement, and strategic planning.

## Overview

This hackathon project demonstrates a production-ready autonomous agent system with:

- **Self-Correcting Architecture**: Implements Reflexion pattern for learning from failures
- **Multi-Agent Orchestration**: Hybrid CrewAI + LangGraph for robust task execution
- **Multimodal GUI Automation**: Fallback system when APIs fail
- **Real-Time Monitoring**: Beautiful web dashboard with live task tracking
- **Floating Widget**: Cross-platform desktop agent for screen automation

## Key Features

### 1. Goal-Oriented Planning
- Create high-level goals like "Get a job at a FAANG company"
- Agent automatically generates detailed roadmaps
- Breaks down complex goals into executable tasks

### 2. GitHub Automation
- Analyzes profile and suggests improvements
- Creates portfolio projects with documentation
- Automates daily commits for contribution streaks
- Reviews and refactors code with self-reflection

### 3. Social Media Automation
- **API-First Strategy**: Fast, reliable posting when possible
- **GUI Fallback**: Intelligent pivot when APIs fail
- **Self-Reflection**: Learns from failures and adapts
- Supports Twitter, LinkedIn, and Facebook

### 4. Floating Agent Widget
- Always-visible desktop widget
- Grants screen access permissions
- Executes tasks requiring GUI interaction
- Real-time status and logging

## Architecture Highlights

### Resilient Cognitive Architecture
```
User Goal → Planner Agent → Task Queue → Executor Agents
                                              ↓
                                    [Reflexion Loop]
                                    Act → Evaluate → Reflect → Retry
```

### API-to-GUI Fallback Demo
```
Task: Post to LinkedIn
  ↓
Try: LinkedIn API → FAIL (API restrictions)
  ↓
Reflect: "API unavailable for personal profiles"
  ↓
Pivot: Multimodal GUI Agent → SUCCESS
  ↓
Result: Posted using computer vision + automation
```

## Tech Stack

### Frontend (Web Dashboard)
- React + TypeScript
- Tailwind CSS for modern UI
- Supabase for real-time data
- Lucide React for icons

### Backend (Agent System)
- Python for agent logic
- PySimpleGUI for floating widget
- PyAutoGUI for GUI automation
- GitPython for GitHub operations
- Tweepy for Twitter API

### Database & Functions
- Supabase PostgreSQL with RLS
- Edge Functions for orchestration
- Real-time subscriptions

## Setup Instructions

### Prerequisites
- Node.js 18+
- Python 3.9+
- Supabase account

### 1. Web Dashboard Setup

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Add your Supabase credentials to .env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# Start development server
npm run dev
```

### 2. Python Backend Setup

```bash
cd agent_backend

# Install dependencies
pip install -r requirements.txt

# Run the floating widget
python floating_widget.py
```

### 3. Grant Permissions

#### macOS
1. System Settings > Privacy & Security > Accessibility
2. Add Terminal/Python to the list
3. Enable the checkbox

#### Windows
1. Right-click the Python script
2. Select "Run as administrator"

## Database Schema

The system uses Supabase with the following tables:

- **agent_goals**: High-level user goals with roadmaps
- **agent_tasks**: Individual tasks with status tracking
- **agent_memory**: Agent observations and reflections
- **github_repos**: Repository tracking and analysis
- **social_posts**: Social media post history
- **user_preferences**: API credentials and settings

All tables have Row Level Security (RLS) enabled for data protection.

## Usage

### Creating a Goal

1. Click "New Goal" in the dashboard
2. Select a template:
   - Get a Job
   - Build Portfolio
   - Grow Community
   - Custom Goal
3. Describe your goal in detail
4. Agent generates a roadmap automatically

### Starting Automation

1. Select a goal from the dashboard
2. Click "Start Agent"
3. Tasks execute automatically with real-time updates
4. Monitor progress in the task list

### GUI Automation

1. Grant permissions when prompted
2. Floating widget appears on screen
3. Agent takes control for tasks requiring GUI
4. User confirms actions before execution

## Demo Scenarios

### Demo 1: Self-Correcting Code Agent
Shows Reflexion pattern fixing bugs through iterative improvement:

1. Agent analyzes buggy code
2. Generates fix attempt
3. Tests code → fails
4. Reflects on error
5. Retries with improved approach
6. Success after 2-3 iterations

### Demo 2: API-to-GUI Fallback
Shows intelligent strategy pivoting:

1. User: "Post my GitHub project to LinkedIn"
2. Agent attempts LinkedIn API → fails
3. Agent reflects: "API restricted for personal profiles"
4. Agent pivots to GUI automation
5. Floating widget activates
6. Visual detection finds UI elements
7. Automated posting succeeds

## Security & Privacy

- All API credentials stored securely in Supabase
- Row Level Security prevents unauthorized access
- GUI automation requires explicit user permission
- User confirmation required for critical actions
- No data leaves your control

## Future Enhancements

- Integration with more platforms (GitHub Actions, Discord, Slack)
- Advanced computer vision using Fuyu-8B or CogAgent
- Multi-step planning with LATS (Language Agent Tree Search)
- Webhook integration for real-time triggers
- Mobile app for remote monitoring

## Hackathon Pitch

This project demonstrates:

1. **Technical Depth**: Hybrid architecture combining multiple frameworks
2. **Real-World Value**: Solves actual pain points (job hunting, portfolio building)
3. **Innovation**: Self-correcting agents with intelligent fallbacks
4. **Polish**: Beautiful UI with real-time monitoring
5. **Scalability**: Production-ready architecture with proper security

## License

MIT License - built for learning and innovation

## Credits

Built with insights from cutting-edge research:
- Reflexion (Shinn et al., 2023)
- ReAct (Yao et al., 2023)
- LATS (Zhou et al., 2023)
- CrewAI, LangGraph, AutoGen frameworks
