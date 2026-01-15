<!-- OPENSPEC:START -->
# OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->

# Orchestrator Usage

## Spawning Multiple Orchestrators

When spawning multiple orchestrators in parallel, **stagger them by 20 seconds each** to avoid race conditions when claiming tasks from the ROADMAP. This ensures each orchestrator has time to claim and mark its task before the next one starts.

```bash
# Correct: Staggered spawning
for i in 1 2 3 4; do
  nohup ./orchestrator.sh "orch-$i" > ".orchestrator-logs/orch-$i-stdout.log" 2>&1 &
  sleep 20
done

# Incorrect: All at once (may cause duplicate task claims)
for i in 1 2 3 4; do
  nohup ./orchestrator.sh "orch-$i" > ".orchestrator-logs/orch-$i-stdout.log" 2>&1 &
done
```

## Monitoring

Use `./status.sh` to monitor orchestrator progress:
- `./status.sh` - One-time status check
- `./status.sh --watch` - Continuous refresh every 5 seconds
- `./status.sh --json` - JSON output for programmatic use

## Cleanup

Orchestrators automatically remove their status files on successful completion. If killed mid-run, they leave a `terminated` status. To reset:

```bash
# Kill all running orchestrators
for f in .orchestrator-status/*.status; do
  pid=$(grep "^PID=" "$f" | cut -d= -f2)
  kill "$pid" 2>/dev/null
done

# Clear status files
rm .orchestrator-status/*.status

# Reset any in_progress items in ROADMAP back to pending
sed -i 's/\*\*Status:\*\* in_progress/**Status:** pending/' openspec/ROADMAP.md
```