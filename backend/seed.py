#!/usr/bin/env python
"""Seed script for TaskForge demo data. Idempotent — safe to run multiple times."""

import os
import sys
from datetime import date, timedelta

import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "taskforge.settings.development")
sys.path.insert(0, os.path.dirname(__file__))
django.setup()

from django.utils import timezone
from apps.accounts.models import User, Team, TeamMembership
from apps.projects.models import Project, Board, Column
from apps.tasks.models import Task, Label, Subtask, Comment
from apps.sprints.models import Sprint, SprintTask, BurndownSnapshot, Retrospective
from apps.timetracking.models import TimeEntry

PASSWORD = "password123"


def get_or_create_user(email, username, display_name):
    user, created = User.objects.get_or_create(
        email=email,
        defaults={"username": username, "display_name": display_name},
    )
    if created:
        user.set_password(PASSWORD)
        user.save()
        print(f"  Created user: {display_name}")
    return user


def seed():
    print("Seeding TaskForge demo data...\n")

    # --- Users ---
    alice = get_or_create_user("alice@taskforge.dev", "alice", "Alice Chen")
    bob = get_or_create_user("bob@taskforge.dev", "bob", "Bob Martinez")
    carol = get_or_create_user("carol@taskforge.dev", "carol", "Carol Nguyen")
    dave = get_or_create_user("dave@taskforge.dev", "dave", "Dave Patel")

    # --- Team ---
    team, created = Team.objects.get_or_create(
        slug="taskforge-core",
        defaults={"name": "TaskForge Core", "owner": alice},
    )
    if created:
        print("  Created team: TaskForge Core")
    for user, role in [
        (alice, TeamMembership.Role.OWNER),
        (bob, TeamMembership.Role.ADMIN),
        (carol, TeamMembership.Role.MEMBER),
        (dave, TeamMembership.Role.MEMBER),
    ]:
        TeamMembership.objects.get_or_create(
            team=team, user=user, defaults={"role": role}
        )

    # --- Project ---
    project, created = Project.objects.get_or_create(
        team=team,
        slug="taskforge-v2",
        defaults={
            "name": "TaskForge v2.0",
            "description": "Next-generation project management platform with offline-first sync and real-time collaboration.",
            "created_by": alice,
        },
    )
    if created:
        print("  Created project: TaskForge v2.0")

    # --- Labels ---
    label_data = [
        ("Bug", "#ef4444"),
        ("Feature", "#3b82f6"),
        ("Enhancement", "#8b5cf6"),
        ("Docs", "#10b981"),
        ("Design", "#f59e0b"),
        ("Backend", "#6366f1"),
        ("Frontend", "#ec4899"),
    ]
    labels = {}
    for name, color in label_data:
        lbl, _ = Label.objects.get_or_create(
            project=project, name=name, defaults={"color": color}
        )
        labels[name] = lbl

    # --- Board & Columns ---
    board, created = Board.objects.get_or_create(
        project=project, name="Development", defaults={"position": 0}
    )
    if created:
        print("  Created board: Development")

    col_names = ["Backlog", "To Do", "In Progress", "Done"]
    columns = {}
    for i, name in enumerate(col_names):
        col, _ = Column.objects.get_or_create(
            board=board,
            name=name,
            defaults={"position": i, "wip_limit": 5 if name == "In Progress" else None},
        )
        columns[name] = col

    # --- Tasks ---
    if Task.objects.filter(column__board=board).exists():
        print("  Tasks already exist, skipping task creation.")
        tasks = list(Task.objects.filter(column__board=board))
    else:
        print("  Creating 17 tasks...")
        task_defs = [
            # Backlog
            ("Implement dark mode toggle", columns["Backlog"], "medium", alice, bob, 3, ["Frontend", "Enhancement"],
             "Add a toggle in settings to switch between light and dark themes."),
            ("Add keyboard shortcuts", columns["Backlog"], "low", alice, None, 2, ["Frontend", "Enhancement"],
             "Global keyboard shortcuts for common actions (N=new task, /=search)."),
            ("Email notification preferences", columns["Backlog"], "low", carol, None, 2, ["Backend", "Feature"],
             "Let users configure which events trigger email notifications."),
            ("Export board as CSV", columns["Backlog"], "low", alice, None, 1, ["Feature"],
             "Download all tasks on a board as a CSV file."),
            # To Do
            ("Fix drag-and-drop on mobile", columns["To Do"], "high", bob, carol, 5, ["Bug", "Frontend"],
             "Cards are hard to grab on touch devices. Need to increase touch target area."),
            ("Add label management page", columns["To Do"], "medium", alice, dave, 3, ["Frontend", "Feature"],
             "A page where users can create, edit, and delete project labels."),
            ("API rate limiting", columns["To Do"], "high", carol, bob, 3, ["Backend", "Enhancement"],
             "Add throttling to API endpoints to prevent abuse."),
            ("Sprint velocity report", columns["To Do"], "medium", dave, carol, 5, ["Feature", "Frontend"],
             "Show a velocity chart comparing story points completed per sprint."),
            # In Progress
            ("WebSocket reconnection handling", columns["In Progress"], "critical", bob, bob, 3, ["Bug", "Frontend"],
             "WebSocket drops on poor connections. Need exponential backoff and queue."),
            ("Optimize board query N+1", columns["In Progress"], "high", carol, carol, 5, ["Backend", "Enhancement"],
             "Board loading makes too many queries. Use select_related and prefetch_related."),
            ("User avatar upload", columns["In Progress"], "medium", alice, dave, 3, ["Feature", "Backend"],
             "Allow users to upload profile avatars instead of just URL."),
            ("Add subtask drag reordering", columns["In Progress"], "medium", dave, alice, 2, ["Frontend", "Enhancement"],
             "Allow reordering subtasks within a task via drag and drop."),
            # Done
            ("Set up CI pipeline", columns["Done"], "high", alice, alice, 3, ["Backend", "Enhancement"],
             "GitHub Actions pipeline for running tests on push."),
            ("Implement JWT auth flow", columns["Done"], "critical", bob, bob, 8, ["Backend", "Feature"],
             "Complete JWT authentication with access/refresh token rotation."),
            ("Build Kanban board UI", columns["Done"], "critical", carol, alice, 13, ["Frontend", "Feature"],
             "Core Kanban board with columns, cards, and basic drag-and-drop."),
            ("Design sprint planning view", columns["Done"], "high", dave, carol, 8, ["Frontend", "Design"],
             "Sprint backlog, active sprint with burndown chart."),
            ("Add offline sync engine", columns["Done"], "critical", alice, bob, 13, ["Frontend", "Backend", "Feature"],
             "IndexedDB storage with field-level conflict resolution and background sync."),
        ]

        tasks = []
        for i, (title, col, priority, reporter, assignee, points, lbl_names, desc) in enumerate(task_defs):
            t = Task.objects.create(
                column=col,
                title=title,
                description=desc,
                position=float(i % 5),
                assignee=assignee,
                reporter=reporter,
                priority=priority,
                story_points=points,
            )
            for ln in lbl_names:
                t.labels.add(labels[ln])
            tasks.append(t)

        # Subtasks for "WebSocket reconnection handling"
        ws_task = tasks[8]
        for j, st in enumerate([
            "Add exponential backoff to reconnect",
            "Queue messages during disconnect",
            "Show reconnecting indicator in UI",
            "Add automated reconnection tests",
        ]):
            Subtask.objects.create(task=ws_task, title=st, completed=j < 2, position=j)

        # Subtasks for "Build Kanban board UI"
        kanban_task = tasks[14]
        for j, st in enumerate([
            "Create Column component",
            "Create Card component",
            "Implement drag-and-drop",
            "Add card creation inline",
            "Style with UnoCSS",
        ]):
            Subtask.objects.create(task=kanban_task, title=st, completed=True, position=j)

        # Comments
        Comment.objects.create(task=ws_task, author=alice, body="This is P0 — users are losing changes on flaky connections.")
        Comment.objects.create(task=ws_task, author=bob, body="Working on it. The backoff is in place, now handling the message queue.")
        Comment.objects.create(task=tasks[9], author=carol, body="Found the N+1 — it's in the board serializer. Adding prefetch_related now.")
        Comment.objects.create(task=tasks[4], author=bob, body="Reproduced on iOS Safari. The touch target needs to be at least 44px.")
        Comment.objects.create(task=kanban_task, author=dave, body="Looks great! Ship it.")

    # --- Sprints ---
    today = date.today()
    sprint_defs = [
        ("Sprint 1 — Foundation", today - timedelta(days=28), today - timedelta(days=15), "completed",
         "Set up auth, project structure, and basic board UI."),
        ("Sprint 2 — Core Features", today - timedelta(days=14), today - timedelta(days=1), "completed",
         "Sprint planning, time tracking, and offline sync."),
        ("Sprint 3 — Polish", today, today + timedelta(days=13), "active",
         "Bug fixes, performance, and real-time collaboration."),
    ]

    sprints = []
    for name, start, end, status, goal in sprint_defs:
        s, created = Sprint.objects.get_or_create(
            project=project,
            name=name,
            defaults={"start_date": start, "end_date": end, "status": status, "goal": goal},
        )
        sprints.append(s)
        if created:
            print(f"  Created sprint: {name}")

    # Assign tasks to sprints (done tasks -> sprint 1&2, in-progress -> sprint 3)
    done_tasks = [t for t in tasks if t.column == columns["Done"]]
    ip_tasks = [t for t in tasks if t.column == columns["In Progress"]]

    for t in done_tasks[:3]:
        SprintTask.objects.get_or_create(sprint=sprints[0], task=t)
    for t in done_tasks[3:]:
        SprintTask.objects.get_or_create(sprint=sprints[1], task=t)
    for t in ip_tasks:
        SprintTask.objects.get_or_create(sprint=sprints[2], task=t)

    # Burndown snapshots for Sprint 1
    if not BurndownSnapshot.objects.filter(sprint=sprints[0]).exists():
        total = sum(t.story_points or 0 for t in done_tasks[:3])
        s1_start = sprints[0].start_date
        for day_offset in range(14):
            d = s1_start + timedelta(days=day_offset)
            completed = int(total * min(1.0, day_offset / 12))
            BurndownSnapshot.objects.create(
                sprint=sprints[0], date=d, total_points=total, completed_points=completed
            )
        print("  Created burndown snapshots for Sprint 1")

    # Burndown snapshots for Sprint 2
    if not BurndownSnapshot.objects.filter(sprint=sprints[1]).exists():
        total = sum(t.story_points or 0 for t in done_tasks[3:])
        s2_start = sprints[1].start_date
        for day_offset in range(14):
            d = s2_start + timedelta(days=day_offset)
            completed = int(total * min(1.0, day_offset / 11))
            BurndownSnapshot.objects.create(
                sprint=sprints[1], date=d, total_points=total, completed_points=completed
            )
        print("  Created burndown snapshots for Sprint 2")

    # Retrospective for completed sprints
    for s in sprints[:2]:
        Retrospective.objects.get_or_create(
            sprint=s,
            defaults={
                "went_well": "Team velocity improved. Good collaboration on code reviews.",
                "to_improve": "Need better estimation for complex tasks. More async communication.",
                "action_items": "Add story point poker to sprint planning. Set up daily async standups.",
            },
        )

    # --- Time Entries ---
    if not TimeEntry.objects.exists():
        now = timezone.now()
        time_data = [
            (bob, tasks[8], now - timedelta(hours=6), now - timedelta(hours=4), "Debugging WebSocket reconnection"),
            (bob, tasks[8], now - timedelta(hours=26), now - timedelta(hours=24, minutes=30), "Implementing backoff logic"),
            (carol, tasks[9], now - timedelta(hours=5), now - timedelta(hours=2), "Profiling N+1 queries"),
            (carol, tasks[9], now - timedelta(hours=29), now - timedelta(hours=27), "Adding prefetch_related"),
            (dave, tasks[11], now - timedelta(hours=4), now - timedelta(hours=2, minutes=30), "Subtask drag reorder prototype"),
            (dave, tasks[10], now - timedelta(hours=28), now - timedelta(hours=26), "Avatar upload S3 integration"),
            (alice, tasks[14], now - timedelta(days=5), now - timedelta(days=5) + timedelta(hours=4), "Final Kanban polish"),
            (alice, tasks[16], now - timedelta(days=3), now - timedelta(days=3) + timedelta(hours=6), "Sync engine testing"),
        ]
        for user, task, started, ended, desc in time_data:
            TimeEntry.objects.create(
                task=task, user=user, started_at=started, ended_at=ended, description=desc
            )
        print("  Created 8 time entries")

    print("\nSeed complete!")
    print(f"  Users: {User.objects.count()}")
    print(f"  Teams: {Team.objects.count()}")
    print(f"  Projects: {Project.objects.count()}")
    print(f"  Boards: {Board.objects.count()}")
    print(f"  Columns: {Column.objects.count()}")
    print(f"  Tasks: {Task.objects.filter(column__board=board).count()}")
    print(f"  Sprints: {Sprint.objects.count()}")
    print(f"  Time Entries: {TimeEntry.objects.count()}")


if __name__ == "__main__":
    seed()
