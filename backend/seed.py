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
from apps.notifications.models import Notification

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
    eve = get_or_create_user("eve@taskforge.dev", "eve", "Eve Wilson")
    frank = get_or_create_user("frank@taskforge.dev", "frank", "Frank Kim")

    all_users = [alice, bob, carol, dave, eve, frank]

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
        (eve, TeamMembership.Role.MEMBER),
        (frank, TeamMembership.Role.MEMBER),
    ]:
        TeamMembership.objects.get_or_create(
            team=team, user=user, defaults={"role": role}
        )

    # =============================================
    # PROJECT 1: TaskForge v2.0
    # =============================================
    project1, created = Project.objects.get_or_create(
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

    # --- Labels for Project 1 ---
    label_data = [
        ("Bug", "#ef4444"),
        ("Feature", "#3b82f6"),
        ("Enhancement", "#8b5cf6"),
        ("Docs", "#10b981"),
        ("Design", "#f59e0b"),
        ("Backend", "#6366f1"),
        ("Frontend", "#ec4899"),
        ("DevOps", "#14b8a6"),
        ("Security", "#f97316"),
        ("Performance", "#06b6d4"),
    ]
    labels = {}
    for name, color in label_data:
        lbl, _ = Label.objects.get_or_create(
            project=project1, name=name, defaults={"color": color}
        )
        labels[name] = lbl

    # --- Board 1: Development ---
    board1, created = Board.objects.get_or_create(
        project=project1, name="Development", defaults={"position": 0}
    )
    if created:
        print("  Created board: Development")

    col_names = ["Backlog", "To Do", "In Progress", "In Review", "Done"]
    columns = {}
    for i, name in enumerate(col_names):
        col, _ = Column.objects.get_or_create(
            board=board1,
            name=name,
            defaults={"position": i, "wip_limit": 5 if name == "In Progress" else (3 if name == "In Review" else None)},
        )
        columns[name] = col

    # --- Board 2: Design ---
    board2, created = Board.objects.get_or_create(
        project=project1, name="Design", defaults={"position": 1}
    )
    if created:
        print("  Created board: Design")
    design_cols = {}
    for i, name in enumerate(["Ideas", "In Design", "Review", "Approved"]):
        col, _ = Column.objects.get_or_create(
            board=board2, name=name, defaults={"position": i}
        )
        design_cols[name] = col

    # --- Board 3: Bugs ---
    board3, created = Board.objects.get_or_create(
        project=project1, name="Bug Triage", defaults={"position": 2}
    )
    if created:
        print("  Created board: Bug Triage")
    bug_cols = {}
    for i, name in enumerate(["Reported", "Confirmed", "Fixing", "Resolved"]):
        col, _ = Column.objects.get_or_create(
            board=board3, name=name, defaults={"position": i}
        )
        bug_cols[name] = col

    today = date.today()

    # --- Tasks for Development board ---
    if not Task.objects.filter(column__board=board1).exists():
        print("  Creating tasks for Development board...")
        dev_tasks_defs = [
            # Backlog (6)
            ("Implement dark mode toggle", columns["Backlog"], "medium", alice, bob, 3, ["Frontend", "Enhancement"],
             "Add a toggle in settings to switch between light and dark themes.", today + timedelta(days=14)),
            ("Add keyboard shortcuts", columns["Backlog"], "low", alice, None, 2, ["Frontend", "Enhancement"],
             "Global keyboard shortcuts for common actions (N=new task, /=search).", None),
            ("Email notification preferences", columns["Backlog"], "low", carol, None, 2, ["Backend", "Feature"],
             "Let users configure which events trigger email notifications.", None),
            ("Export board as CSV", columns["Backlog"], "low", alice, None, 1, ["Feature"],
             "Download all tasks on a board as a CSV file.", None),
            ("Add Markdown support in descriptions", columns["Backlog"], "medium", dave, None, 3, ["Frontend", "Enhancement"],
             "Parse and render Markdown in task descriptions and comments.", None),
            ("Implement task templates", columns["Backlog"], "low", alice, None, 5, ["Feature", "Backend"],
             "Allow teams to create reusable task templates for recurring work.", None),
            # To Do (6)
            ("Fix drag-and-drop on mobile", columns["To Do"], "high", bob, carol, 5, ["Bug", "Frontend"],
             "Cards are hard to grab on touch devices. Need to increase touch target area.", today + timedelta(days=3)),
            ("Add label management page", columns["To Do"], "medium", alice, dave, 3, ["Frontend", "Feature"],
             "A page where users can create, edit, and delete project labels.", today + timedelta(days=7)),
            ("API rate limiting", columns["To Do"], "high", carol, bob, 3, ["Backend", "Security"],
             "Add throttling to API endpoints to prevent abuse.", today + timedelta(days=5)),
            ("Sprint velocity report", columns["To Do"], "medium", dave, carol, 5, ["Feature", "Frontend"],
             "Show a velocity chart comparing story points completed per sprint.", today + timedelta(days=10)),
            ("Add bulk task operations", columns["To Do"], "medium", bob, eve, 5, ["Frontend", "Backend"],
             "Select multiple tasks and move, assign, or delete them at once.", today + timedelta(days=8)),
            ("Implement search with filters", columns["To Do"], "high", alice, frank, 8, ["Feature", "Frontend"],
             "Full-text search across tasks with filter chips for priority, label, assignee.", today + timedelta(days=6)),
            # In Progress (4)
            ("WebSocket reconnection handling", columns["In Progress"], "critical", bob, bob, 3, ["Bug", "Frontend"],
             "WebSocket drops on poor connections. Need exponential backoff and queue.", today + timedelta(days=1)),
            ("Optimize board query N+1", columns["In Progress"], "high", carol, carol, 5, ["Backend", "Performance"],
             "Board loading makes too many queries. Use select_related and prefetch_related.", today + timedelta(days=2)),
            ("User avatar upload", columns["In Progress"], "medium", alice, dave, 3, ["Feature", "Backend"],
             "Allow users to upload profile avatars instead of just URL.", today + timedelta(days=4)),
            ("Add subtask drag reordering", columns["In Progress"], "medium", dave, alice, 2, ["Frontend", "Enhancement"],
             "Allow reordering subtasks within a task via drag and drop.", today + timedelta(days=3)),
            # In Review (3)
            ("Add activity log to tasks", columns["In Review"], "medium", eve, eve, 5, ["Feature", "Backend"],
             "Track and display a history of changes on each task.", today),
            ("Implement board permissions", columns["In Review"], "high", frank, frank, 5, ["Backend", "Security"],
             "Role-based access control for boards — viewer, editor, admin.", today),
            ("Add due date reminders", columns["In Review"], "medium", carol, alice, 3, ["Feature", "Backend"],
             "Send notification when a task is due within 24 hours.", today + timedelta(days=1)),
            # Done (8)
            ("Set up CI pipeline", columns["Done"], "high", alice, alice, 3, ["Backend", "DevOps"],
             "GitHub Actions pipeline for running tests on push.", today - timedelta(days=10)),
            ("Implement JWT auth flow", columns["Done"], "critical", bob, bob, 8, ["Backend", "Feature"],
             "Complete JWT authentication with access/refresh token rotation.", today - timedelta(days=14)),
            ("Build Kanban board UI", columns["Done"], "critical", carol, alice, 13, ["Frontend", "Feature"],
             "Core Kanban board with columns, cards, and basic drag-and-drop.", today - timedelta(days=7)),
            ("Design sprint planning view", columns["Done"], "high", dave, carol, 8, ["Frontend", "Design"],
             "Sprint backlog, active sprint with burndown chart.", today - timedelta(days=5)),
            ("Add offline sync engine", columns["Done"], "critical", alice, bob, 13, ["Frontend", "Backend", "Feature"],
             "IndexedDB storage with field-level conflict resolution and background sync.", today - timedelta(days=3)),
            ("Set up Docker Compose", columns["Done"], "medium", bob, bob, 2, ["DevOps"],
             "Local development environment with PostgreSQL, Redis, and hot-reload.", today - timedelta(days=20)),
            ("Create project settings page", columns["Done"], "medium", eve, eve, 3, ["Frontend", "Feature"],
             "Settings page for project name, description, and danger zone.", today - timedelta(days=6)),
            ("Implement comment threading", columns["Done"], "medium", frank, carol, 5, ["Feature", "Frontend"],
             "Nested replies on task comments with @mentions.", today - timedelta(days=4)),
        ]

        dev_tasks = []
        for i, (title, col, priority, reporter, assignee, points, lbl_names, desc, due) in enumerate(dev_tasks_defs):
            t = Task.objects.create(
                column=col, title=title, description=desc,
                position=float(i % 8), assignee=assignee, reporter=reporter,
                priority=priority, story_points=points, due_date=due,
            )
            for ln in lbl_names:
                t.labels.add(labels[ln])
            dev_tasks.append(t)

        # Subtasks
        ws_task = dev_tasks[12]  # WebSocket reconnection
        for j, (st, done) in enumerate([
            ("Add exponential backoff to reconnect", True),
            ("Queue messages during disconnect", True),
            ("Show reconnecting indicator in UI", False),
            ("Add automated reconnection tests", False),
        ]):
            Subtask.objects.create(task=ws_task, title=st, completed=done, position=j)

        kanban_task = dev_tasks[21]  # Build Kanban board UI
        for j, st in enumerate([
            "Create Column component", "Create Card component",
            "Implement drag-and-drop", "Add card creation inline",
            "Style with UnoCSS", "Add column reordering",
        ]):
            Subtask.objects.create(task=kanban_task, title=st, completed=True, position=j)

        sync_task = dev_tasks[24]  # Offline sync engine
        for j, (st, done) in enumerate([
            ("Design sync protocol", True), ("Implement IndexedDB schema", True),
            ("Build push/pull endpoints", True), ("Add conflict detection", True),
            ("Build conflict resolution UI", True), ("Write sync tests", False),
        ]):
            Subtask.objects.create(task=sync_task, title=st, completed=done, position=j)

        avatar_task = dev_tasks[14]  # User avatar upload
        for j, (st, done) in enumerate([
            ("Add file upload endpoint", True), ("Resize images server-side", False),
            ("Update user profile UI", False),
        ]):
            Subtask.objects.create(task=avatar_task, title=st, completed=done, position=j)

        # Comments
        Comment.objects.create(task=ws_task, author=alice, body="This is P0 — users are losing changes on flaky connections.")
        Comment.objects.create(task=ws_task, author=bob, body="Working on it. The backoff is in place, now handling the message queue.")
        Comment.objects.create(task=ws_task, author=carol, body="Can we add a visual indicator while reconnecting? Users think the app is broken.")
        Comment.objects.create(task=dev_tasks[13], author=carol, body="Found the N+1 — it's in the board serializer. Adding prefetch_related now.")
        Comment.objects.create(task=dev_tasks[13], author=alice, body="Nice catch. Can you add a test that asserts query count?")
        Comment.objects.create(task=dev_tasks[6], author=bob, body="Reproduced on iOS Safari. The touch target needs to be at least 44px.")
        Comment.objects.create(task=dev_tasks[6], author=carol, body="I'll handle this. Also need to test on Android Chrome.")
        Comment.objects.create(task=kanban_task, author=dave, body="Looks great! Ship it.")
        Comment.objects.create(task=kanban_task, author=alice, body="Merged! Great work everyone.")
        Comment.objects.create(task=dev_tasks[16], author=eve, body="Activity log is recording all field changes now. Ready for review.")
        Comment.objects.create(task=dev_tasks[17], author=frank, body="Added viewer/editor/admin roles. Needs a migration.")
        Comment.objects.create(task=dev_tasks[17], author=alice, body="Looks good. Can you add a test for permission denied on viewer?")
        Comment.objects.create(task=dev_tasks[11], author=frank, body="Search is tricky — should we use PostgreSQL full-text or add Elasticsearch?")
        Comment.objects.create(task=dev_tasks[11], author=alice, body="Start with PG full-text. We can add Elasticsearch later if needed.")
    else:
        print("  Dev board tasks already exist, skipping.")
        dev_tasks = list(Task.objects.filter(column__board=board1).order_by("id"))

    # --- Tasks for Design board ---
    if not Task.objects.filter(column__board=board2).exists():
        print("  Creating tasks for Design board...")
        design_defs = [
            ("Redesign onboarding flow", design_cols["Ideas"], "medium", alice, eve, 5, ["Design"],
             "New user onboarding is confusing. Need a guided wizard.", None),
            ("Mobile responsive overhaul", design_cols["Ideas"], "high", dave, None, 8, ["Design", "Frontend"],
             "Many pages don't work well below 768px. Full responsive audit.", None),
            ("New notification center design", design_cols["In Design"], "medium", eve, eve, 3, ["Design", "Frontend"],
             "Slide-out panel with grouped notifications and quick actions.", today + timedelta(days=5)),
            ("Dashboard widget system", design_cols["In Design"], "low", alice, dave, 8, ["Design", "Feature"],
             "Customizable dashboard with draggable widget cards.", None),
            ("Card detail redesign", design_cols["Review"], "high", carol, alice, 5, ["Design", "Frontend"],
             "Wider modal with tabbed sections: details, activity, attachments.", today + timedelta(days=2)),
            ("Sprint board color coding", design_cols["Approved"], "low", dave, carol, 2, ["Design"],
             "Color-code sprint tasks by status: on track (green), at risk (yellow), blocked (red).", today - timedelta(days=2)),
        ]
        for i, (title, col, priority, reporter, assignee, points, lbl_names, desc, due) in enumerate(design_defs):
            t = Task.objects.create(
                column=col, title=title, description=desc,
                position=float(i), assignee=assignee, reporter=reporter,
                priority=priority, story_points=points, due_date=due,
            )
            for ln in lbl_names:
                t.labels.add(labels[ln])

    # --- Tasks for Bug Triage board ---
    if not Task.objects.filter(column__board=board3).exists():
        print("  Creating tasks for Bug Triage board...")
        bug_defs = [
            ("Sidebar flickers on route change", bug_cols["Reported"], "medium", carol, None, 1, ["Bug", "Frontend"],
             "Sidebar briefly collapses and re-expands when navigating between pages.", None),
            ("Stale token causes infinite redirect", bug_cols["Reported"], "high", bob, None, 2, ["Bug", "Backend"],
             "If refresh token expires while on a page, the app gets stuck in a redirect loop.", None),
            ("Time entries show wrong timezone", bug_cols["Confirmed"], "medium", dave, dave, 2, ["Bug", "Backend"],
             "All times display in UTC regardless of user's timezone setting.", today + timedelta(days=4)),
            ("Column WIP limit not enforced", bug_cols["Confirmed"], "low", alice, None, 1, ["Bug", "Frontend"],
             "Can drag more cards into a column than its WIP limit allows.", None),
            ("Board crashes with 100+ tasks", bug_cols["Fixing"], "critical", bob, bob, 5, ["Bug", "Performance"],
             "Board becomes unresponsive when a column has more than 100 tasks. Need virtualization.", today + timedelta(days=2)),
            ("Drag ghost image offset on Firefox", bug_cols["Fixing"], "medium", carol, carol, 2, ["Bug", "Frontend"],
             "The drag preview image is offset by ~50px on Firefox. Works fine in Chrome.", today + timedelta(days=3)),
            ("Sprint dates overlap validation missing", bug_cols["Resolved"], "low", dave, dave, 1, ["Bug", "Backend"],
             "API allows creating sprints with overlapping date ranges.", today - timedelta(days=3)),
            ("Comment markdown XSS vulnerability", bug_cols["Resolved"], "critical", frank, frank, 2, ["Bug", "Security"],
             "Raw HTML in comments is not sanitized. Fixed with DOMPurify.", today - timedelta(days=5)),
        ]
        for i, (title, col, priority, reporter, assignee, points, lbl_names, desc, due) in enumerate(bug_defs):
            t = Task.objects.create(
                column=col, title=title, description=desc,
                position=float(i), assignee=assignee, reporter=reporter,
                priority=priority, story_points=points, due_date=due,
            )
            for ln in lbl_names:
                t.labels.add(labels[ln])

    # =============================================
    # PROJECT 2: TaskForge Mobile
    # =============================================
    project2, created = Project.objects.get_or_create(
        team=team,
        slug="taskforge-mobile",
        defaults={
            "name": "TaskForge Mobile",
            "description": "Native mobile companion app for iOS and Android using React Native.",
            "created_by": bob,
        },
    )
    if created:
        print("  Created project: TaskForge Mobile")

    mob_board, created = Board.objects.get_or_create(
        project=project2, name="Sprint Board", defaults={"position": 0}
    )
    if created:
        print("  Created board: Sprint Board (Mobile)")
    mob_cols = {}
    for i, name in enumerate(["Backlog", "To Do", "In Progress", "Done"]):
        col, _ = Column.objects.get_or_create(
            board=mob_board, name=name, defaults={"position": i}
        )
        mob_cols[name] = col

    mob_labels = {}
    for name, color in [("iOS", "#007aff"), ("Android", "#3ddc84"), ("Shared", "#8b5cf6"), ("UI", "#ec4899")]:
        lbl, _ = Label.objects.get_or_create(
            project=project2, name=name, defaults={"color": color}
        )
        mob_labels[name] = lbl

    if not Task.objects.filter(column__board=mob_board).exists():
        print("  Creating tasks for Mobile project...")
        mob_defs = [
            ("Set up React Native project", mob_cols["Done"], "high", bob, bob, 3, ["Shared"],
             "Initialize RN project with TypeScript, navigation, and state management.", today - timedelta(days=12)),
            ("Implement auth screens", mob_cols["Done"], "high", carol, carol, 5, ["Shared", "UI"],
             "Login, register, forgot password screens with form validation.", today - timedelta(days=8)),
            ("Build task list view", mob_cols["In Progress"], "high", eve, eve, 5, ["Shared", "UI"],
             "Scrollable task list with pull-to-refresh and priority indicators.", today + timedelta(days=3)),
            ("Add push notification support", mob_cols["In Progress"], "medium", frank, frank, 5, ["iOS", "Android"],
             "Firebase Cloud Messaging for both platforms.", today + timedelta(days=5)),
            ("Implement offline storage", mob_cols["To Do"], "critical", alice, alice, 8, ["Shared"],
             "SQLite-based offline cache with sync to API.", today + timedelta(days=10)),
            ("Build board view with gestures", mob_cols["To Do"], "high", bob, dave, 8, ["Shared", "UI"],
             "Horizontal scrolling columns with swipe-to-move cards.", today + timedelta(days=7)),
            ("iOS-specific haptic feedback", mob_cols["Backlog"], "low", carol, None, 2, ["iOS"],
             "Add haptic feedback on drag, complete, and delete actions.", None),
            ("Android widget for quick add", mob_cols["Backlog"], "low", dave, None, 3, ["Android"],
             "Home screen widget to quickly add a task.", None),
            ("Biometric authentication", mob_cols["Backlog"], "medium", frank, None, 3, ["iOS", "Android"],
             "Face ID / fingerprint login support.", None),
            ("Dark mode support", mob_cols["To Do"], "medium", eve, eve, 3, ["Shared", "UI"],
             "Follow system theme and allow manual toggle.", today + timedelta(days=8)),
        ]
        for i, (title, col, priority, reporter, assignee, points, lbl_names, desc, due) in enumerate(mob_defs):
            t = Task.objects.create(
                column=col, title=title, description=desc,
                position=float(i), assignee=assignee, reporter=reporter,
                priority=priority, story_points=points, due_date=due,
            )
            for ln in lbl_names:
                t.labels.add(mob_labels[ln])

    # =============================================
    # PROJECT 3: TaskForge Docs
    # =============================================
    project3, created = Project.objects.get_or_create(
        team=team,
        slug="taskforge-docs",
        defaults={
            "name": "TaskForge Docs",
            "description": "User documentation, API reference, and developer guides.",
            "created_by": carol,
        },
    )
    if created:
        print("  Created project: TaskForge Docs")

    docs_board, created = Board.objects.get_or_create(
        project=project3, name="Content", defaults={"position": 0}
    )
    if created:
        print("  Created board: Content (Docs)")
    docs_cols = {}
    for i, name in enumerate(["Draft", "Writing", "Review", "Published"]):
        col, _ = Column.objects.get_or_create(
            board=docs_board, name=name, defaults={"position": i}
        )
        docs_cols[name] = col

    docs_labels = {}
    for name, color in [("Guide", "#3b82f6"), ("API", "#6366f1"), ("Tutorial", "#10b981"), ("FAQ", "#f59e0b")]:
        lbl, _ = Label.objects.get_or_create(
            project=project3, name=name, defaults={"color": color}
        )
        docs_labels[name] = lbl

    if not Task.objects.filter(column__board=docs_board).exists():
        print("  Creating tasks for Docs project...")
        docs_defs = [
            ("Getting Started guide", docs_cols["Published"], "high", carol, carol, 5, ["Guide"],
             "Step-by-step guide for new users: create account, join team, first board.", today - timedelta(days=10)),
            ("API authentication reference", docs_cols["Published"], "high", frank, frank, 3, ["API"],
             "Document JWT flow, token refresh, and error codes.", today - timedelta(days=8)),
            ("Board management tutorial", docs_cols["Review"], "medium", dave, dave, 3, ["Tutorial"],
             "How to create boards, columns, WIP limits, and swimlanes.", today + timedelta(days=2)),
            ("Offline sync deep dive", docs_cols["Writing"], "medium", alice, alice, 5, ["Guide"],
             "Explain how offline sync works, conflict resolution, and best practices.", today + timedelta(days=5)),
            ("REST API reference", docs_cols["Writing"], "high", frank, frank, 8, ["API"],
             "Full endpoint documentation with request/response examples.", today + timedelta(days=7)),
            ("FAQ page", docs_cols["Draft"], "low", carol, None, 2, ["FAQ"],
             "Common questions about billing, team limits, and data export.", None),
            ("Sprint planning tutorial", docs_cols["Draft"], "medium", dave, None, 3, ["Tutorial"],
             "How to plan sprints, manage backlog, and use burndown charts.", None),
        ]
        for i, (title, col, priority, reporter, assignee, points, lbl_names, desc, due) in enumerate(docs_defs):
            t = Task.objects.create(
                column=col, title=title, description=desc,
                position=float(i), assignee=assignee, reporter=reporter,
                priority=priority, story_points=points, due_date=due,
            )
            for ln in lbl_names:
                t.labels.add(docs_labels[ln])

    # =============================================
    # SPRINTS (for Project 1)
    # =============================================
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
            project=project1, name=name,
            defaults={"start_date": start, "end_date": end, "status": status, "goal": goal},
        )
        sprints.append(s)
        if created:
            print(f"  Created sprint: {name}")

    # Assign tasks to sprints
    done_tasks = [t for t in dev_tasks if t.column == columns.get("Done")]
    ip_tasks = [t for t in dev_tasks if t.column == columns.get("In Progress")]
    review_tasks = [t for t in dev_tasks if t.column == columns.get("In Review")]

    for t in done_tasks[:4]:
        SprintTask.objects.get_or_create(sprint=sprints[0], task=t)
    for t in done_tasks[4:]:
        SprintTask.objects.get_or_create(sprint=sprints[1], task=t)
    for t in ip_tasks + review_tasks:
        SprintTask.objects.get_or_create(sprint=sprints[2], task=t)

    # Burndown snapshots
    for idx, sprint in enumerate(sprints[:2]):
        if not BurndownSnapshot.objects.filter(sprint=sprint).exists():
            tasks_in = list(SprintTask.objects.filter(sprint=sprint).select_related("task"))
            total = sum((st.task.story_points or 0) for st in tasks_in)
            for day_offset in range(14):
                d = sprint.start_date + timedelta(days=day_offset)
                progress = min(1.0, day_offset / (11 + idx))
                BurndownSnapshot.objects.create(
                    sprint=sprint, date=d, total_points=total,
                    completed_points=int(total * progress),
                )
            print(f"  Created burndown snapshots for {sprint.name}")

    # Retrospectives
    for s in sprints[:2]:
        Retrospective.objects.get_or_create(
            sprint=s,
            defaults={
                "went_well": "Team velocity improved. Good collaboration on code reviews. CI/CD pipeline caught 3 bugs before merge.",
                "to_improve": "Need better estimation for complex tasks. More async communication. Code review turnaround time.",
                "action_items": "Add story point poker to sprint planning. Set up daily async standups. Create review SLA of 24h.",
            },
        )

    # =============================================
    # TIME ENTRIES
    # =============================================
    if TimeEntry.objects.count() < 10:
        now = timezone.now()
        time_data = [
            (bob, dev_tasks[12], now - timedelta(hours=6), now - timedelta(hours=4), "Debugging WebSocket reconnection"),
            (bob, dev_tasks[12], now - timedelta(hours=26), now - timedelta(hours=24, minutes=30), "Implementing backoff logic"),
            (bob, dev_tasks[12], now - timedelta(hours=50), now - timedelta(hours=48), "Initial WebSocket investigation"),
            (carol, dev_tasks[13], now - timedelta(hours=5), now - timedelta(hours=2), "Profiling N+1 queries"),
            (carol, dev_tasks[13], now - timedelta(hours=29), now - timedelta(hours=27), "Adding prefetch_related"),
            (dave, dev_tasks[15], now - timedelta(hours=4), now - timedelta(hours=2, minutes=30), "Subtask drag reorder prototype"),
            (dave, dev_tasks[14], now - timedelta(hours=28), now - timedelta(hours=26), "Avatar upload endpoint"),
            (alice, dev_tasks[21], now - timedelta(days=5), now - timedelta(days=5) + timedelta(hours=4), "Final Kanban polish"),
            (alice, dev_tasks[24], now - timedelta(days=3), now - timedelta(days=3) + timedelta(hours=6), "Sync engine testing"),
            (alice, dev_tasks[24], now - timedelta(days=4), now - timedelta(days=4) + timedelta(hours=3), "Conflict resolution logic"),
            (eve, dev_tasks[16], now - timedelta(hours=8), now - timedelta(hours=5), "Activity log implementation"),
            (eve, dev_tasks[16], now - timedelta(hours=32), now - timedelta(hours=29), "Activity log data model"),
            (frank, dev_tasks[17], now - timedelta(hours=7), now - timedelta(hours=4), "Permission middleware"),
            (frank, dev_tasks[17], now - timedelta(hours=31), now - timedelta(hours=28), "Role-based access design"),
            (carol, dev_tasks[18], now - timedelta(hours=10), now - timedelta(hours=8), "Due date reminder cron job"),
        ]
        TimeEntry.objects.all().delete()
        for user, task, started, ended, desc in time_data:
            TimeEntry.objects.create(
                task=task, user=user, started_at=started, ended_at=ended, description=desc
            )
        print(f"  Created {len(time_data)} time entries")

    # =============================================
    # NOTIFICATIONS
    # =============================================
    if not Notification.objects.exists():
        Notification.objects.bulk_create([
            Notification(user=alice, title="New comment on WebSocket task", body="Bob: Working on the backoff logic now.", task_id=dev_tasks[12].id if len(dev_tasks) > 12 else None),
            Notification(user=alice, title="Sprint 3 started", body="Sprint 3 — Polish is now active.", read=True),
            Notification(user=alice, title="Review requested", body="Eve requested your review on 'Activity log'.", task_id=dev_tasks[16].id if len(dev_tasks) > 16 else None),
            Notification(user=alice, title="Task assigned to you", body="You've been assigned 'Add subtask drag reordering'.", task_id=dev_tasks[15].id if len(dev_tasks) > 15 else None),
            Notification(user=bob, title="Comment on your task", body="Alice: This is P0 — users are losing changes.", task_id=dev_tasks[12].id if len(dev_tasks) > 12 else None),
            Notification(user=bob, title="Sprint 3 started", body="Sprint 3 — Polish is now active.", read=True),
            Notification(user=carol, title="Task completed", body="'Build Kanban board UI' has been moved to Done.", read=True),
            Notification(user=carol, title="New assignment", body="You've been assigned 'Fix drag-and-drop on mobile'.", task_id=dev_tasks[6].id if len(dev_tasks) > 6 else None),
        ])
        print("  Created 8 notifications")

    # =============================================
    # SUMMARY
    # =============================================
    print("\nSeed complete!")
    print(f"  Users:        {User.objects.count()}")
    print(f"  Teams:        {Team.objects.count()}")
    print(f"  Projects:     {Project.objects.count()}")
    print(f"  Boards:       {Board.objects.count()}")
    print(f"  Columns:      {Column.objects.count()}")
    print(f"  Tasks:        {Task.objects.count()}")
    print(f"  Labels:       {Label.objects.count()}")
    print(f"  Subtasks:     {Subtask.objects.count()}")
    print(f"  Comments:     {Comment.objects.count()}")
    print(f"  Sprints:      {Sprint.objects.count()}")
    print(f"  Time Entries: {TimeEntry.objects.count()}")
    print(f"  Notifications:{Notification.objects.count()}")


if __name__ == "__main__":
    seed()
