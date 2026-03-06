from channels.generic.websocket import AsyncJsonWebsocketConsumer


class BoardConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.board_id = self.scope["url_route"]["kwargs"]["board_id"]
        self.group_name = f"board_{self.board_id}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

        user = self.scope["user"]
        if hasattr(user, "id"):
            await self.channel_layer.group_send(self.group_name, {
                "type": "presence_join",
                "user": {
                    "id": user.id,
                    "display_name": getattr(user, "display_name", ""),
                    "avatar": getattr(user, "avatar", ""),
                },
            })

    async def disconnect(self, code):
        user = self.scope["user"]
        if hasattr(user, "id"):
            await self.channel_layer.group_send(self.group_name, {
                "type": "presence_leave",
                "user_id": user.id,
            })
        await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def receive_json(self, content):
        if content.get("type") == "presence.heartbeat":
            pass

    async def card_moved(self, event):
        await self.send_json(event)

    async def card_updated(self, event):
        await self.send_json(event)

    async def card_created(self, event):
        await self.send_json(event)

    async def card_deleted(self, event):
        await self.send_json(event)

    async def column_updated(self, event):
        await self.send_json(event)

    async def presence_join(self, event):
        await self.send_json({"type": "presence.join", **event})

    async def presence_leave(self, event):
        await self.send_json({"type": "presence.leave", **event})
