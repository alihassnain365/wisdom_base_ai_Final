from dataclasses import dataclass
from datetime import datetime


@dataclass
class Memory:
    title: str
    content: str
    subject: str
    created_at: datetime