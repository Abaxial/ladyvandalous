#!/usr/bin/env bash
#
# Orchestrator Script for LadyVandalous Storefront
# 
# This script launches a pipeline of three AI agents to:
# 1. Implement the next unclaimed roadmap item
# 2. Review and test the implementation
# 3. Commit, document, and push to GitHub
#
# Usage: ./orchestrator.sh [INSTANCE_ID]
#   INSTANCE_ID: Optional unique identifier (defaults to random)

set -euo pipefail

# Configuration
MODEL="opencode/minimax-m2.1-free"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROADMAP_FILE="$PROJECT_DIR/openspec/ROADMAP.md"
LOG_DIR="$PROJECT_DIR/.orchestrator-logs"
STATUS_DIR="$PROJECT_DIR/.orchestrator-status"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)
INSTANCE_ID="${1:-$(cat /dev/urandom | tr -dc 'a-z0-9' | fold -w 6 | head -n 1)}"
STATUS_FILE="$STATUS_DIR/$INSTANCE_ID.status"

# Rate limit / backoff configuration
MAX_RETRIES=5
INITIAL_BACKOFF=60      # Start with 1 minute
MAX_BACKOFF=900         # Max 15 minutes
BACKOFF_MULTIPLIER=2    # Double each time

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Create directories
mkdir -p "$LOG_DIR"
mkdir -p "$STATUS_DIR"

# Status file management
update_status() {
    local phase="$1"
    local status="$2"
    local feature="${3:-}"
    local details="${4:-}"
    
    cat > "$STATUS_FILE" << EOF
INSTANCE_ID=$INSTANCE_ID
STARTED=$TIMESTAMP
UPDATED=$(date +%Y%m%d-%H%M%S)
PHASE=$phase
STATUS=$status
FEATURE=$feature
DETAILS=$details
PID=$$
RETRIES=${CURRENT_RETRIES:-0}
EOF
}

cleanup_status() {
    if [[ -f "$STATUS_FILE" ]]; then
        local current_status=$(grep "^STATUS=" "$STATUS_FILE" 2>/dev/null | cut -d= -f2 || echo "unknown")
        if [[ "$current_status" == "completed" ]]; then
            # Remove status file on successful completion
            rm -f "$STATUS_FILE"
        elif [[ "$current_status" != "failed" ]]; then
            # Mark as terminated if killed mid-run
            update_status "cleanup" "terminated"
        fi
    fi
}

# Initialize status
update_status "initializing" "starting"

log() {
    echo -e "${BLUE}[$INSTANCE_ID $(date '+%H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}[$INSTANCE_ID $(date '+%H:%M:%S')] SUCCESS:${NC} $1"
}

warn() {
    echo -e "${YELLOW}[$INSTANCE_ID $(date '+%H:%M:%S')] WARNING:${NC} $1"
}

error() {
    echo -e "${RED}[$INSTANCE_ID $(date '+%H:%M:%S')] ERROR:${NC} $1"
    update_status "error" "failed" "" "$1"
    exit 1
}

# Run opencode with retry and exponential backoff
run_with_backoff() {
    local prompt="$1"
    local log_file="$2"
    local phase_name="$3"
    local feature="${4:-}"
    
    local retry=0
    local backoff=$INITIAL_BACKOFF
    CURRENT_RETRIES=0
    
    while [[ $retry -lt $MAX_RETRIES ]]; do
        log "Running $phase_name (attempt $((retry + 1))/$MAX_RETRIES)..."
        update_status "$phase_name" "running" "$feature" "Attempt $((retry + 1))/$MAX_RETRIES"
        
        # Run opencode and capture exit code
        local exit_code=0
        opencode run -m "$MODEL" "$prompt" 2>&1 | tee "$log_file" || exit_code=$?
        
        # Check for rate limit errors in output
        if grep -qiE "rate.?limit|too many requests|429|quota|throttl" "$log_file" 2>/dev/null; then
            retry=$((retry + 1))
            CURRENT_RETRIES=$retry
            
            if [[ $retry -lt $MAX_RETRIES ]]; then
                warn "Rate limit detected. Backing off for ${backoff}s (retry $retry/$MAX_RETRIES)"
                update_status "$phase_name" "rate_limited" "$feature" "Waiting ${backoff}s, retry $retry/$MAX_RETRIES"
                sleep $backoff
                
                # Exponential backoff with cap
                backoff=$((backoff * BACKOFF_MULTIPLIER))
                [[ $backoff -gt $MAX_BACKOFF ]] && backoff=$MAX_BACKOFF
            else
                warn "Max retries reached due to rate limiting"
                return 1
            fi
        elif [[ $exit_code -ne 0 ]]; then
            # Non-rate-limit error
            warn "Command failed with exit code $exit_code"
            return $exit_code
        else
            # Success
            return 0
        fi
    done
    
    return 1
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
trap 'cleanup_config; cleanup_status' EXIT

# Phase 1: Implementation Agent
run_implementation_agent() {
    log "Starting Phase 1: Implementation Agent"
    update_status "phase1-implement" "running" "" "Finding next unclaimed item"
    
    local log_file="$LOG_DIR/$TIMESTAMP-$INSTANCE_ID-phase1-implement.log"
    
    local prompt="You are the Implementation Agent (Instance: $INSTANCE_ID). Your job is to:

1. Read openspec/ROADMAP.md and find the FIRST item with **Status:** pending
2. Check that all dependencies (if any) have **Status:** done
3. If dependencies are not met, find another pending item whose dependencies ARE met
4. IMPORTANT FOR PARALLEL EXECUTION: Before starting work, atomically change the status from \"pending\" to \"in_progress\" to claim the item. If another agent already claimed it (status is not pending), skip and find the next available item.
5. Once you find and claim a valid item to work on:
   a. Update the ROADMAP.md to change its status from \"pending\" to \"in_progress\" 
   b. Read the corresponding spec file at openspec/specs/{capability-name}/spec.md
   c. Implement the capability according to the spec requirements
   d. Make sure the implementation is complete and working
6. When done implementing, update ROADMAP.md status to \"review\"
7. Output a summary of what you implemented, including the capability name

IMPORTANT: 
- Do NOT commit any code - that happens in a later phase
- Do NOT skip items - work on them in order (respecting dependencies)
- Focus on getting working code that meets the spec requirements
- If this is the first item (A1 project-setup), create the project structure
- CLAIM items atomically to avoid conflicts with parallel orchestrators

Start by reading the ROADMAP.md file."

    cd "$PROJECT_DIR"
    
    if run_with_backoff "$prompt" "$log_file" "phase1-implement"; then
        # Try to extract the feature name from the log
        local feature=$(grep -oP '(?<=Capability:|capability:|Working on:)\s*\`?[\w-]+' "$log_file" | head -1 | tr -d '`' | xargs || echo "unknown")
        update_status "phase1-implement" "completed" "$feature" "Implementation done"
        success "Phase 1 complete. Feature: $feature. Logs at $log_file"
    else
        update_status "phase1-implement" "failed" "" "Implementation agent error"
        error "Implementation agent failed. Check logs at $log_file"
    fi
}

# Phase 2: Review & Test Agent  
run_review_agent() {
    log "Starting Phase 2: Review & Test Agent"
    
    # Get current feature from status
    local current_feature=$(grep "^FEATURE=" "$STATUS_FILE" 2>/dev/null | cut -d= -f2 || echo "unknown")
    update_status "phase2-review" "running" "$current_feature" "Reviewing and testing"
    
    local log_file="$LOG_DIR/$TIMESTAMP-$INSTANCE_ID-phase2-review.log"
    
    local prompt="You are the Review & Test Agent (Instance: $INSTANCE_ID). Your job is to:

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
7. Update the ROADMAP.md status to \"tested\"
8. Output a summary of what you reviewed and tested, including the capability name

IMPORTANT:
- Do NOT commit - that happens in the next phase
- Make sure tests actually pass before marking as tested
- Be thorough but practical

Start by reading the ROADMAP.md to find what needs review."

    cd "$PROJECT_DIR"
    
    if run_with_backoff "$prompt" "$log_file" "phase2-review" "$current_feature"; then
        update_status "phase2-review" "completed" "$current_feature" "Review and testing done"
        success "Phase 2 complete. Logs at $log_file"
    else
        update_status "phase2-review" "failed" "$current_feature" "Review agent error"
        error "Review agent failed. Check logs at $log_file"
    fi
}

# Phase 3: Commit & Document Agent
run_commit_agent() {
    log "Starting Phase 3: Commit & Document Agent"
    
    # Get current feature from status
    local current_feature=$(grep "^FEATURE=" "$STATUS_FILE" 2>/dev/null | cut -d= -f2 || echo "unknown")
    update_status "phase3-commit" "running" "$current_feature" "Committing and documenting"
    
    local log_file="$LOG_DIR/$TIMESTAMP-$INSTANCE_ID-phase3-commit.log"
    
    local prompt="You are the Commit & Document Agent (Instance: $INSTANCE_ID). Your job is to:

1. Read openspec/ROADMAP.md and find the item with **Status:** tested (or review/in_progress)
2. Review what was implemented by looking at git status and the changed files
3. Update any relevant documentation:
   a. Update README.md if it exists (or create a basic one)
   b. Add inline code comments if missing
   c. Update the spec if the implementation differs (with good reason)
4. Update ROADMAP.md:
   a. Change the status from \"tested\" to \"done\"
   b. Ensure the entry accurately reflects what was built
5. Create a git commit:
   a. Stage all relevant files (excluding .env, node_modules, __pycache__, etc.)
   b. Write a descriptive commit message explaining WHAT was built and WHY
   c. Reference the capability name in the commit message
6. Push to GitHub (to origin, current branch or main)
7. Output a summary of what was committed and pushed, including the capability name

IMPORTANT:
- Make sure to actually commit and push
- Use a clear, descriptive commit message
- Do not commit sensitive files or build artifacts

Start by reading the ROADMAP.md to see what needs to be committed."

    cd "$PROJECT_DIR"
    
    if run_with_backoff "$prompt" "$log_file" "phase3-commit" "$current_feature"; then
        update_status "phase3-commit" "completed" "$current_feature" "Committed and pushed"
        success "Phase 3 complete. Logs at $log_file"
    else
        update_status "phase3-commit" "failed" "$current_feature" "Commit agent error"
        error "Commit agent failed. Check logs at $log_file"
    fi
}

# Main execution
main() {
    echo ""
    echo "=============================================="
    echo "  LadyVandalous Storefront Orchestrator"
    echo "  Instance: $INSTANCE_ID"
    echo "=============================================="
    echo ""
    
    log "Project directory: $PROJECT_DIR"
    log "Model: $MODEL"
    log "Timestamp: $TIMESTAMP"
    log "Instance ID: $INSTANCE_ID"
    log "Status file: $STATUS_FILE"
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
    
    # Mark as fully completed
    local final_feature=$(grep "^FEATURE=" "$STATUS_FILE" 2>/dev/null | cut -d= -f2 || echo "unknown")
    update_status "completed" "completed" "$final_feature" "All phases finished successfully"
    
    echo "=============================================="
    success "All phases complete! Instance: $INSTANCE_ID"
    echo "=============================================="
    echo ""
    log "Logs available at: $LOG_DIR"
    echo ""
}

# Run main
main "$@"
