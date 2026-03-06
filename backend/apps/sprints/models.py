from django.db import models
from apps.projects.models import Project
from apps.tasks.models import Task


class Sprint(models.Model):
    class Status(models.TextChoices):
        PLANNING = "planning"
        ACTIVE = "active"
        COMPLETED = "completed"

    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="sprints")
    name = models.CharField(max_length=100)
    goal = models.TextField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PLANNING)

    def __str__(self):
        return self.name


class SprintTask(models.Model):
    sprint = models.ForeignKey(Sprint, on_delete=models.CASCADE, related_name="sprint_tasks")
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="sprint_tasks")
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["sprint", "task"]


class BurndownSnapshot(models.Model):
    sprint = models.ForeignKey(Sprint, on_delete=models.CASCADE, related_name="burndown")
    date = models.DateField()
    total_points = models.IntegerField()
    completed_points = models.IntegerField()

    class Meta:
        unique_together = ["sprint", "date"]


class Retrospective(models.Model):
    sprint = models.OneToOneField(Sprint, on_delete=models.CASCADE, related_name="retrospective")
    went_well = models.TextField(blank=True)
    to_improve = models.TextField(blank=True)
    action_items = models.TextField(blank=True)
