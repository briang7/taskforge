import json
import logging
from celery import shared_task
from pywebpush import webpush, WebPushException

logger = logging.getLogger(__name__)


@shared_task
def send_push_notification(user_id, title, body, task_id=None):
    from .models import PushSubscription, Notification

    # Create in-app notification
    Notification.objects.create(
        user_id=user_id,
        title=title,
        body=body,
        task_id=task_id,
    )

    # Send web push to all subscriptions
    subscriptions = PushSubscription.objects.filter(user_id=user_id)
    payload = json.dumps({"title": title, "body": body, "task_id": task_id})

    for sub in subscriptions:
        try:
            webpush(
                subscription_info={
                    "endpoint": sub.endpoint,
                    "keys": {"p256dh": sub.p256dh, "auth": sub.auth},
                },
                data=payload,
                vapid_private_key="",  # Set via environment in production
                vapid_claims={"sub": "mailto:admin@taskforge.dev"},
            )
        except WebPushException:
            logger.warning(f"Failed to push to {sub.endpoint}")
        except Exception:
            pass
