#!/usr/bin/env bash
#
# Status Script for LadyVandalous Orchestrators
#
# Shows the current status of all running/completed orchestrator instances
# and a summary of ROADMAP.md progress.
#
# Usage: ./status.sh [--watch] [--json]
#   --watch: Continuously refresh every 5 seconds
#   --json:  Output as JSON for programmatic use

set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATUS_DIR="$PROJECT_DIR/.orchestrator-status"
LOG_DIR="$PROJECT_DIR/.orchestrator-logs"
ROADMAP_FILE="$PROJECT_DIR/openspec/ROADMAP.md"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
BOLD='\033[1m'
DIM='\033[2m'
NC='\033[0m'

# Parse arguments
WATCH_MODE=false
JSON_MODE=false
for arg in "$@"; do
    case $arg in
        --watch|-w) WATCH_MODE=true ;;
        --json|-j) JSON_MODE=true ;;
    esac
done

# Get roadmap status counts
get_roadmap_stats() {
    if [[ ! -f "$ROADMAP_FILE" ]]; then
        echo "0 0 0 0 0 0"
        return
    fi
    
    local pending in_progress review tested done_count total
    pending=$(grep -c "\*\*Status:\*\* pending" "$ROADMAP_FILE" 2>/dev/null) || pending=0
    in_progress=$(grep -c "\*\*Status:\*\* in_progress" "$ROADMAP_FILE" 2>/dev/null) || in_progress=0
    review=$(grep -c "\*\*Status:\*\* review" "$ROADMAP_FILE" 2>/dev/null) || review=0
    tested=$(grep -c "\*\*Status:\*\* tested" "$ROADMAP_FILE" 2>/dev/null) || tested=0
    done_count=$(grep -c "\*\*Status:\*\* done" "$ROADMAP_FILE" 2>/dev/null) || done_count=0
    total=$((pending + in_progress + review + tested + done_count))
    
    echo "$pending $in_progress $review $tested $done_count $total"
}

# Get items currently being worked on
get_active_items() {
    if [[ ! -f "$ROADMAP_FILE" ]]; then
        return
    fi
    
    # Extract capability names for in_progress items
    grep -B5 "\*\*Status:\*\* in_progress" "$ROADMAP_FILE" 2>/dev/null | \
        grep "\*\*Capability:\*\*" | \
        sed 's/.*`\([^`]*\)`.*/\1/' || true
}

# Get items in review
get_review_items() {
    if [[ ! -f "$ROADMAP_FILE" ]]; then
        return
    fi
    
    grep -B5 "\*\*Status:\*\* review" "$ROADMAP_FILE" 2>/dev/null | \
        grep "\*\*Capability:\*\*" | \
        sed 's/.*`\([^`]*\)`.*/\1/' || true
}

# Get items being tested
get_tested_items() {
    if [[ ! -f "$ROADMAP_FILE" ]]; then
        return
    fi
    
    grep -B5 "\*\*Status:\*\* tested" "$ROADMAP_FILE" 2>/dev/null | \
        grep "\*\*Capability:\*\*" | \
        sed 's/.*`\([^`]*\)`.*/\1/' || true
}

# Check if a process is still running
is_process_running() {
    local pid="$1"
    if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
        return 0
    fi
    return 1
}

# Format duration
format_duration() {
    local started="$1"
    local now=$(date +%Y%m%d-%H%M%S)
    
    # Parse timestamps
    local start_epoch=$(date -d "${started:0:4}-${started:4:2}-${started:6:2} ${started:9:2}:${started:11:2}:${started:13:2}" +%s 2>/dev/null || echo "0")
    local now_epoch=$(date +%s)
    
    if [[ "$start_epoch" == "0" ]]; then
        echo "unknown"
        return
    fi
    
    local diff=$((now_epoch - start_epoch))
    
    if [[ $diff -lt 60 ]]; then
        echo "${diff}s"
    elif [[ $diff -lt 3600 ]]; then
        echo "$((diff / 60))m $((diff % 60))s"
    else
        echo "$((diff / 3600))h $((diff % 3600 / 60))m"
    fi
}

# Get status color
status_color() {
    local status="$1"
    case "$status" in
        running|in_progress) echo -e "${YELLOW}" ;;
        completed|done) echo -e "${GREEN}" ;;
        failed|error|terminated) echo -e "${RED}" ;;
        starting|initializing) echo -e "${CYAN}" ;;
        rate_limited) echo -e "${MAGENTA}" ;;
        *) echo -e "${NC}" ;;
    esac
}

# Get phase icon
phase_icon() {
    local phase="$1"
    case "$phase" in
        phase1*|implement*) echo "[1]" ;;
        phase2*|review*) echo "[2]" ;;
        phase3*|commit*) echo "[3]" ;;
        completed) echo "[*]" ;;
        initializing) echo "[~]" ;;
        error) echo "[!]" ;;
        *) echo "[-]" ;;
    esac
}

# Try to detect feature from log files
detect_feature_from_logs() {
    local instance_id="$1"
    local started="$2"
    
    # Find the most recent phase1 log file for this specific instance
    local log_file=$(ls -t "$LOG_DIR"/${started}-${instance_id}-phase1-implement.log 2>/dev/null | head -1)
    
    # Fallback to any recent log for this instance
    if [[ -z "$log_file" || ! -f "$log_file" ]]; then
        log_file=$(ls -t "$LOG_DIR"/*-${instance_id}-phase1-implement.log 2>/dev/null | head -1)
    fi
    
    if [[ -n "$log_file" && -f "$log_file" ]]; then
        # Look for the specific pattern where agent claims/changes status to in_progress
        # This is more reliable than just finding any capability mention
        local detected=$(grep -oE "changing.*status.*in_progress|claimed.*\`[a-z-]+\`|Working on:.*\`[a-z-]+\`|status from.*pending.*to.*in_progress.*\`[a-z-]+\`" "$log_file" 2>/dev/null | head -1 | grep -oE '[a-z]+-[a-z]+(-[a-z]+)?' | head -1)
        
        if [[ -n "$detected" ]]; then
            echo "$detected"
            return
        fi
        
        # Fallback: look for Edit to ROADMAP.md changing pending to in_progress
        # The FIRST capability mentioned after such an edit is likely the claimed one
        detected=$(grep -A2 "in_progress" "$log_file" 2>/dev/null | grep -oE "(data-models|api-core|frontend-shell|project-setup|product-catalog|shopping-cart|user-auth|stripe-integration|checkout|order-management|admin-dashboard|content-management|image-management|email-notifications|wishlist|product-reviews|discount-codes|search-discovery)" | head -1)
        
        if [[ -n "$detected" ]]; then
            echo "$detected"
            return
        fi
    fi
    
    echo ""
}

# Try to detect current activity from log files  
detect_activity_from_logs() {
    local instance_id="$1"
    
    # Find the most recent log file for this instance
    local log_file=$(ls -t "$LOG_DIR"/*-${instance_id}-*.log 2>/dev/null | head -1)
    
    if [[ -n "$log_file" && -f "$log_file" ]]; then
        # Get last meaningful line (skip empty lines)
        local last_activity=$(tail -20 "$log_file" 2>/dev/null | grep -v "^$" | grep -v "^\s*$" | tail -1 | head -c 50)
        if [[ -n "$last_activity" ]]; then
            echo "$last_activity"
            return
        fi
    fi
    
    echo ""
}

# Print orchestrator status table
print_orchestrator_status() {
    if [[ ! -d "$STATUS_DIR" ]] || [[ -z "$(ls -A "$STATUS_DIR" 2>/dev/null)" ]]; then
        echo -e "${DIM}No orchestrator instances found.${NC}"
        return
    fi
    
    # Get list of in_progress items from roadmap to help correlate
    local active_features=$(get_active_items | tr '\n' ' ')
    
    echo -e "${BOLD}ORCHESTRATOR INSTANCES${NC}"
    echo ""
    printf "%-8s %-7s %-15s %-12s %-18s %-8s %s\n" "ID" "PID" "PHASE" "STATUS" "FEATURE" "TIME" "DETAILS"
    echo "-------- ------- --------------- ------------ ------------------ -------- --------------------------------"
    
    for status_file in "$STATUS_DIR"/*.status; do
        [[ -f "$status_file" ]] || continue
        
        # Read status file
        local instance_id="" started="" phase="" status="" feature="" details="" pid=""
        while IFS='=' read -r key value; do
            case "$key" in
                INSTANCE_ID) instance_id="$value" ;;
                STARTED) started="$value" ;;
                PHASE) phase="$value" ;;
                STATUS) status="$value" ;;
                FEATURE) feature="$value" ;;
                DETAILS) details="$value" ;;
                PID) pid="$value" ;;
            esac
        done < "$status_file"
        
        # Check if process is actually running
        local actual_status="$status"
        if [[ "$status" == "running" ]] && ! is_process_running "$pid"; then
            actual_status="stale"
        fi
        
        # If feature is empty and status is running, try to detect from logs
        if [[ -z "$feature" && "$actual_status" == "running" ]]; then
            feature=$(detect_feature_from_logs "$instance_id" "$started")
        fi
        
        # If still empty, check if we can correlate with roadmap items
        # by looking at which items are in review/in_progress
        if [[ -z "$feature" && "$actual_status" == "running" ]]; then
            # Try scanning any log file for this instance for claimed feature
            local any_log=$(ls -t "$LOG_DIR"/*-${instance_id}-*.log 2>/dev/null | head -1)
            if [[ -n "$any_log" ]]; then
                feature=$(grep -oE "(data-models|api-core|frontend-shell|project-setup|product-catalog|shopping-cart|user-auth|stripe-integration|checkout|order-management|admin-dashboard|content-management|image-management|email-notifications|wishlist|product-reviews|discount-codes|search-discovery)" "$any_log" 2>/dev/null | sort | uniq -c | sort -rn | head -1 | awk '{print $2}')
            fi
        fi
        
        # If details is stale/generic and running, try to get recent activity
        if [[ "$actual_status" == "running" && ("$details" == "Finding next unclaimed item" || -z "$details") ]]; then
            local activity=$(detect_activity_from_logs "$instance_id")
            if [[ -n "$activity" ]]; then
                details="$activity"
            fi
        fi
        
        local duration=$(format_duration "$started")
        local color=$(status_color "$actual_status")
        local icon=$(phase_icon "$phase")
        
        # Truncate long values
        [[ ${#feature} -gt 16 ]] && feature="${feature:0:13}..."
        [[ ${#details} -gt 30 ]] && details="${details:0:27}..."
        [[ ${#phase} -gt 13 ]] && phase="${phase:0:10}..."
        
        printf "%-8s %-7s %-15s ${color}%-12s${NC} %-18s %-8s %s\n" \
            "$instance_id" "$pid" "$icon $phase" "$actual_status" "${feature:-—}" "$duration" "${details:-—}"
    done
    echo ""
}

# Print roadmap summary
print_roadmap_summary() {
    read -r pending in_progress review tested done_count total <<< "$(get_roadmap_stats)"
    
    echo -e "${BOLD}ROADMAP PROGRESS${NC}"
    echo ""
    
    # Progress bar
    local completed_pct=0
    [[ $total -gt 0 ]] && completed_pct=$((done_count * 100 / total))
    local bar_width=40
    local filled=$((completed_pct * bar_width / 100))
    local empty=$((bar_width - filled))
    
    printf "["
    [[ $filled -gt 0 ]] && printf "${GREEN}%${filled}s${NC}" | tr ' ' '='
    [[ $empty -gt 0 ]] && printf "%${empty}s" | tr ' ' '-'
    printf "] %d%% (%d/%d done)\n" "$completed_pct" "$done_count" "$total"
    echo ""
    
    # Status breakdown
    printf "  ${GREEN}Done:${NC}        %2d   " "$done_count"
    printf "  ${YELLOW}In Progress:${NC} %2d   " "$in_progress"
    printf "  ${CYAN}Review:${NC}      %2d\n" "$review"
    printf "  ${MAGENTA}Tested:${NC}      %2d   " "$tested"
    printf "  ${DIM}Pending:${NC}     %2d\n" "$pending"
    echo ""
    
    # Active items
    local active_items=$(get_active_items)
    local review_items=$(get_review_items)
    local tested_items=$(get_tested_items)
    
    if [[ -n "$active_items" ]]; then
        echo -e "${BOLD}Currently In Progress:${NC}"
        echo "$active_items" | while read -r item; do
            [[ -n "$item" ]] && echo -e "  ${YELLOW}->  ${item}${NC}"
        done
        echo ""
    fi
    
    if [[ -n "$review_items" ]]; then
        echo -e "${BOLD}Awaiting Review:${NC}"
        echo "$review_items" | while read -r item; do
            [[ -n "$item" ]] && echo -e "  ${CYAN}->  ${item}${NC}"
        done
        echo ""
    fi
    
    if [[ -n "$tested_items" ]]; then
        echo -e "${BOLD}Ready to Commit:${NC}"
        echo "$tested_items" | while read -r item; do
            [[ -n "$item" ]] && echo -e "  ${MAGENTA}->  ${item}${NC}"
        done
        echo ""
    fi
}

# Print recent logs
print_recent_logs() {
    if [[ ! -d "$LOG_DIR" ]] || [[ -z "$(ls -A "$LOG_DIR" 2>/dev/null)" ]]; then
        return
    fi
    
    echo -e "${BOLD}RECENT LOG FILES${NC}"
    echo ""
    ls -lt "$LOG_DIR"/*.log 2>/dev/null | head -5 | while read -r line; do
        local file=$(echo "$line" | awk '{print $NF}')
        local size=$(echo "$line" | awk '{print $5}')
        local date=$(echo "$line" | awk '{print $6, $7, $8}')
        local basename=$(basename "$file")
        echo -e "  ${DIM}$date${NC}  ${basename}  ${DIM}(${size} bytes)${NC}"
    done
    echo ""
}

# JSON output mode
print_json() {
    read -r pending in_progress review tested done_count total <<< "$(get_roadmap_stats)"
    
    echo "{"
    echo "  \"timestamp\": \"$(date -Iseconds)\","
    echo "  \"roadmap\": {"
    echo "    \"pending\": $pending,"
    echo "    \"in_progress\": $in_progress,"
    echo "    \"review\": $review,"
    echo "    \"tested\": $tested,"
    echo "    \"done\": $done_count,"
    echo "    \"total\": $total"
    echo "  },"
    echo "  \"orchestrators\": ["
    
    local first=true
    if [[ -d "$STATUS_DIR" ]]; then
        for status_file in "$STATUS_DIR"/*.status; do
            [[ -f "$status_file" ]] || continue
            
            [[ "$first" == "false" ]] && echo ","
            first=false
            
            echo "    {"
            while IFS='=' read -r key value; do
                echo "      \"$(echo "$key" | tr '[:upper:]' '[:lower:]')\": \"$value\","
            done < "$status_file"
            # Check if running
            local pid=$(grep "^PID=" "$status_file" | cut -d= -f2)
            local running="false"
            is_process_running "$pid" && running="true"
            echo "      \"running\": $running"
            echo -n "    }"
        done
    fi
    
    echo ""
    echo "  ]"
    echo "}"
}

# Main display function
display() {
    if $JSON_MODE; then
        print_json
        return
    fi
    
    clear
    echo ""
    echo -e "${BOLD}${BLUE}========================================${NC}"
    echo -e "${BOLD}${BLUE}  LadyVandalous Orchestrator Status${NC}"
    echo -e "${BOLD}${BLUE}========================================${NC}"
    echo -e "${DIM}  $(date '+%Y-%m-%d %H:%M:%S')${NC}"
    echo ""
    
    print_roadmap_summary
    print_orchestrator_status
    print_recent_logs
    
    if $WATCH_MODE; then
        echo -e "${DIM}Refreshing every 5 seconds. Press Ctrl+C to exit.${NC}"
    fi
}

# Main
if $WATCH_MODE; then
    while true; do
        display
        sleep 5
    done
else
    display
fi
