from datetime import datetime, timedelta
from collections import defaultdict
from typing import Tuple
import threading

lock = threading.Lock()


class RateLimiter:
    def __init__(self, max_attempts: int = 5, window_minutes: int = 15):
        self.max_attempts = max_attempts
        self.window_minutes = window_minutes
        self.attempts: dict[str, list[datetime]] = defaultdict(list)

    def record_attempt(self, identifier: str) -> Tuple[bool, int]:
        now = datetime.utcnow()
        window_start = now - timedelta(minutes=self.window_minutes)

        with lock:
            self.attempts[identifier] = [
                t for t in self.attempts[identifier] if t > window_start
            ]

            is_locked = len(self.attempts[identifier]) >= self.max_attempts

            if not is_locked:
                self.attempts[identifier].append(now)

            remaining = max(0, self.max_attempts - len(self.attempts[identifier]))

            return is_locked, remaining

    def get_lockout_remaining(self, identifier: str) -> int:
        now = datetime.utcnow()
        window_start = now - timedelta(minutes=self.window_minutes)

        with lock:
            if identifier not in self.attempts:
                return 0

            valid_attempts = [t for t in self.attempts[identifier] if t > window_start]
            if len(valid_attempts) < self.max_attempts:
                return 0

            oldest_attempt = min(valid_attempts)
            lockout_end = oldest_attempt + timedelta(minutes=self.window_minutes)
            remaining = (lockout_end - now).total_seconds()

            return max(0, int(remaining))


rate_limiter = RateLimiter(max_attempts=5, window_minutes=15)
