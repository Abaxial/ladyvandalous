#!/usr/bin/env bash
#
# Orchestrator Script for LadyVandalous Storefront
# 
# This script launches a pipeline of three AI agents to:
# 1. Implement the next unclaimed roadmap item
# 2. Review and test the implementation
# 3. Commit, document, and push to GitHub
#

set -euo pipefail

# Configuration
MODEL="opencode/minimax-m2.1-free"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROADMAP_FILE="$PROJECT_DIR/openspec/ROADMAP.md"
LOG_DIR="$PROJECT_DIR/.orchestrator-logs"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Create log directory
mkdir -p "$LOG_DIR"

log() {
    echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}[$(date '+%H:%M:%S')] SUCCESS:${NC} $1"
}

warn() {
    echo -e "${YELLOW}[$(date '+%H:%M:%S')] WARNING:${NC} $1"
}

error() {
    echo -e "${RED}[$(date '+%H:%M:%S')] ERROR:${NC} $1"
    exit 1
}

# Create a temporary opencode config with all permissions allowed
setup_permissive_config() {
    local config_file="$PROJECT_DIR/opencode.json"
    
    # Check if config already exists
    if [[ -f "$config_file" ]]; then
        # Backup existing config
        cp "$config_file" "$config_file.backup.$TIMESTAMP"
        log "Backed up existing opencode.json"
    fi
    
    # Create permissive config
    cat > "$config_file" << 'EOF'
{
  "$schema": "https://opencode.ai/config.json",
  "permission": {
    "*": "allow",
    "external_directory": "allow",
    "doom_loop": "ask"
  }
}
EOF
    log "Created permissive opencode.json config"
}

# Restore original config if it existed
cleanup_config() {
    local config_file="$PROJECT_DIR/opencode.json"
    local backup_file="$config_file.backup.$TIMESTAMP"
    
    if [[ -f "$backup_file" ]]; then
        mv "$backup_file" "$config_file"
        log "Restored original opencode.json"
    fi
}

# Trap to ensure cleanup on exit
trap cleanup_config EXIT

# Phase 1: Implementation Agent
run_implementation_agent() {
    log "Starting Phase 1: Implementation Agent"
    
    local log_file="$LOG_DIR/$TIMESTAMP-phase1-implement.log"
    
    local prompt='You are the Implementation Agent. Your job is to:

1. Read openspec/ROADMAP.md and find the FIRST item with **Status:** pending
2. Check that all dependencies (if any) have **Status:** done
3. If dependencies are not met, find another pending item whose dependencies ARE met
4. Once you find a valid item to work on:
   a. Update the ROADMAP.md to change its status from "pending" to "in_progress"
   b. Read the corresponding spec file at openspec/specs/{capability-name}/spec.md
   c. Implement the capability according to the spec requirements
   d. Make sure the implementation is complete and working
5. When done implementing, update ROADMAP.md status to "review"
6. Output a summary of what you implemented

IMPORTANT: 
- Do NOT commit any code - that happens in a later phase
- Do NOT skip items - work on them in order (respecting dependencies)
- Focus on getting working code that meets the spec requirements
- If this is the first item (A1 project-setup), create the project structure

Start by reading the ROADMAP.md file.'

    cd "$PROJECT_DIR"
    
    log "Running implementation agent (this may take a while)..."
    opencode run -m "$MODEL" "$prompt" 2>&1 | tee "$log_file"
    
    if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
        error "Implementation agent failed. Check logs at $log_file"
    fi
    
    success "Phase 1 complete. Logs at $log_file"
}

# Phase 2: Review & Test Agent  
run_review_agent() {
    log "Starting Phase 2: Review & Test Agent"
    
    local log_file="$LOG_DIR/$TIMESTAMP-phase2-review.log"
    
    local prompt='You are the Review & Test Agent. Your job is to:

1. Read openspec/ROADMAP.md and find the item with **Status:** review (or in_progress if no review status)
2. Read the corresponding spec at openspec/specs/{capability-name}/spec.md
3. Review the implementation:
   a. Check that all requirements in the spec are implemented
   b. Check code quality and best practices
   c. Look for bugs, security issues, or missing error handling
4. Fix any issues you find in the code
5. Write tests for the implementation:
   a. For Python: use pytest, create tests in a tests/ directory
   b. For TypeScript/React: use Vitest or Jest
   c. Cover the scenarios defined in the spec
6. Run the tests and fix any failures
7. Update the ROADMAP.md status to "tested"
8. Output a summary of what you reviewed and tested

IMPORTANT:
- Do NOT commit - that happens in the next phase
- Make sure tests actually pass before marking as tested
- Be thorough but practical

Start by reading the ROADMAP.md to find what needs review.'

    cd "$PROJECT_DIR"
    
    log "Running review & test agent (this may take a while)..."
    opencode run -m "$MODEL" "$prompt" 2>&1 | tee "$log_file"
    
    if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
        error "Review agent failed. Check logs at $log_file"
    fi
    
    success "Phase 2 complete. Logs at $log_file"
}

# Phase 3: Commit & Document Agent
run_commit_agent() {
    log "Starting Phase 3: Commit & Document Agent"
    
    local log_file="$LOG_DIR/$TIMESTAMP-phase3-commit.log"
    
    local prompt='You are the Commit & Document Agent. Your job is to:

1. Read openspec/ROADMAP.md and find the item with **Status:** tested (or review/in_progress)
2. Review what was implemented by looking at git status and the changed files
3. Update any relevant documentation:
   a. Update README.md if it exists (or create a basic one)
   b. Add inline code comments if missing
   c. Update the spec if the implementation differs (with good reason)
4. Update ROADMAP.md:
   a. Change the status from "tested" to "done"
   b. Ensure the entry accurately reflects what was built
5. Create a git commit:
   a. Stage all relevant files (excluding .env, node_modules, __pycache__, etc.)
   b. Write a descriptive commit message explaining WHAT was built and WHY
   c. Reference the capability name in the commit message
6. Push to GitHub (to origin, current branch or main)
7. Output a summary of what was committed and pushed

IMPORTANT:
- Make sure to actually commit and push
- Use a clear, descriptive commit message
- Do not commit sensitive files or build artifacts

Start by reading the ROADMAP.md to see what needs to be committed.'

    cd "$PROJECT_DIR"
    
    log "Running commit & document agent (this may take a while)..."
    opencode run -m "$MODEL" "$prompt" 2>&1 | tee "$log_file"
    
    if [[ ${PIPESTATUS[0]} -ne 0 ]]; then
        error "Commit agent failed. Check logs at $log_file"
    fi
    
    success "Phase 3 complete. Logs at $log_file"
}

# Main execution
main() {
    echo ""
    echo "=============================================="
    echo "  LadyVandalous Storefront Orchestrator"
    echo "=============================================="
    echo ""
    
    log "Project directory: $PROJECT_DIR"
    log "Model: $MODEL"
    log "Timestamp: $TIMESTAMP"
    echo ""
    
    # Verify roadmap exists
    if [[ ! -f "$ROADMAP_FILE" ]]; then
        error "ROADMAP.md not found at $ROADMAP_FILE"
    fi
    
    # Setup permissive config
    setup_permissive_config
    
    # Run the three phases
    run_implementation_agent
    echo ""
    
    run_review_agent
    echo ""
    
    run_commit_agent
    echo ""
    
    echo "=============================================="
    success "All phases complete!"
    echo "=============================================="
    echo ""
    log "Logs available at: $LOG_DIR"
    echo ""
}

# Run main
main "$@"
