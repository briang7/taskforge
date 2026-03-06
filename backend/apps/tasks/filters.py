import django_filters
from .models import Task


class TaskFilter(django_filters.FilterSet):
    board = django_filters.NumberFilter(field_name="column__board_id")
    assignee = django_filters.NumberFilter(field_name="assignee_id")
    label = django_filters.NumberFilter(field_name="labels__id")
    priority = django_filters.ChoiceFilter(choices=Task.Priority.choices)
    due_before = django_filters.DateFilter(field_name="due_date", lookup_expr="lte")
    sprint = django_filters.NumberFilter(field_name="sprint_tasks__sprint_id")

    class Meta:
        model = Task
        fields = ["column", "assignee", "priority"]
