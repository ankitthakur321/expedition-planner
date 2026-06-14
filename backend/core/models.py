import uuid
from django.db import models
from django.contrib.auth.models import User


class Expedition(models.Model):
    title = models.CharField(max_length=200)
    destination = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField()
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='expeditions')
    invite_token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Member(models.Model):
    ROLE_CHOICES = [('admin', 'Admin'), ('member', 'Member')]
    expedition = models.ForeignKey(Expedition, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='memberships')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='member')
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('expedition', 'user')


class ItineraryDay(models.Model):
    expedition = models.ForeignKey(Expedition, on_delete=models.CASCADE, related_name='itinerary')
    day_number = models.PositiveIntegerField()
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    location = models.CharField(max_length=200, blank=True)
    altitude_m = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        ordering = ['day_number']
        unique_together = ('expedition', 'day_number')


class GearItem(models.Model):
    expedition = models.ForeignKey(Expedition, on_delete=models.CASCADE, related_name='gear_list')
    name = models.CharField(max_length=100)
    quantity = models.PositiveIntegerField(default=1)
    is_packed = models.BooleanField(default=False)
    claimed_by = models.ForeignKey(
        User, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='claimed_gear'
    )


class Expense(models.Model):
    expedition = models.ForeignKey(Expedition, on_delete=models.CASCADE, related_name='expenses')
    description = models.CharField(max_length=200)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    paid_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='paid_expenses')
    split_among = models.ManyToManyField(User, related_name='shared_expenses')
    created_at = models.DateTimeField(auto_now_add=True)