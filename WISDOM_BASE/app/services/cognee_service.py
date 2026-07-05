import asyncio

import cognee

from config import (
    COGNEE_BASE_URL,
    COGNEE_API_KEY,
)


class CogneeService:

    def __init__(self):
        self.connected = False

    async def connect(self):
        if not self.connected:
            await asyncio.wait_for(
                cognee.serve(
                    url=COGNEE_BASE_URL,
                    api_key=COGNEE_API_KEY,
                ),
                timeout=30,
            )
            self.connected = True

    async def save_memory(self, memory: str):
        await self.connect()
        await asyncio.wait_for(cognee.remember(memory), timeout=60)

    async def recall(self, query: str):
        await self.connect()

        results = await asyncio.wait_for(
            cognee.recall(query_text=query),
            timeout=60,
        )

        return results
