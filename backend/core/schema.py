import graphene
import graphql_jwt
from graphene_django import DjangoObjectType
from django.contrib.auth.models import User
from django.db import models as db_models
from graphql_jwt.decorators import login_required
from .models import Expedition, Member, ItineraryDay, GearItem, Expense


# ── Types ──────────────────────────────────────────────────────────────────

class UserType(DjangoObjectType):
    class Meta:
        model = User
        fields = ("id", "username", "email")


class ExpeditionType(DjangoObjectType):
    class Meta:
        model = Expedition
        fields = ("id", "title", "destination", "start_date", "end_date",
                  "invite_token", "created_by", "members", "itinerary",
                  "gear_list", "expenses", "created_at")


class MemberType(DjangoObjectType):
    class Meta:
        model = Member
        fields = ("id", "user", "role", "joined_at")


class ItineraryDayType(DjangoObjectType):
    class Meta:
        model = ItineraryDay
        fields = ("id", "day_number", "title", "description", "location", "altitude_m")


class GearItemType(DjangoObjectType):
    class Meta:
        model = GearItem
        fields = ("id", "name", "quantity", "is_packed", "claimed_by")


class ExpenseType(DjangoObjectType):
    class Meta:
        model = Expense
        fields = ("id", "description", "amount", "paid_by", "split_among", "created_at")


# ── Queries ────────────────────────────────────────────────────────────────

class Query(graphene.ObjectType):
    my_expeditions = graphene.List(ExpeditionType)
    expedition = graphene.Field(ExpeditionType, id=graphene.ID(required=True))
    expedition_by_invite = graphene.Field(ExpeditionType, token=graphene.String(required=True))
    me = graphene.Field(UserType)

    @login_required
    def resolve_my_expeditions(self, info):
        user = info.context.user
        member_ids = Member.objects.filter(user=user).values_list('expedition_id', flat=True)
        return Expedition.objects.filter(
            db_models.Q(created_by=user) | db_models.Q(id__in=member_ids)
        ).distinct()

    @login_required
    def resolve_expedition(self, info, id):
        try:
            return Expedition.objects.get(pk=id)
        except Expedition.DoesNotExist:
            return None

    def resolve_expedition_by_invite(self, info, token):
        try:
            return Expedition.objects.get(invite_token=token)
        except Expedition.DoesNotExist:
            return None

    @login_required
    def resolve_me(self, info):
        return info.context.user


# ── Mutations ──────────────────────────────────────────────────────────────

class RegisterUser(graphene.Mutation):
    class Arguments:
        username = graphene.String(required=True)
        email    = graphene.String(required=True)
        password = graphene.String(required=True)

    user = graphene.Field(UserType)

    def mutate(self, info, username, email, password):
        if User.objects.filter(username=username).exists():
            raise Exception("Username already taken")
        user = User.objects.create_user(username=username, email=email, password=password)
        return RegisterUser(user=user)


class CreateExpedition(graphene.Mutation):
    class Arguments:
        title       = graphene.String(required=True)
        destination = graphene.String(required=True)
        start_date  = graphene.Date(required=True)
        end_date    = graphene.Date(required=True)

    expedition = graphene.Field(ExpeditionType)

    @login_required
    def mutate(self, info, title, destination, start_date, end_date):
        expedition = Expedition.objects.create(
            title=title, destination=destination,
            start_date=start_date, end_date=end_date,
            created_by=info.context.user,
        )
        Member.objects.create(expedition=expedition, user=info.context.user, role='admin')
        return CreateExpedition(expedition=expedition)


class JoinExpedition(graphene.Mutation):
    class Arguments:
        token = graphene.String(required=True)

    expedition = graphene.Field(ExpeditionType)

    @login_required
    def mutate(self, info, token):
        try:
            expedition = Expedition.objects.get(invite_token=token)
        except Expedition.DoesNotExist:
            raise Exception("Invalid invite link")
        Member.objects.get_or_create(expedition=expedition, user=info.context.user)
        return JoinExpedition(expedition=expedition)


class AddItineraryDay(graphene.Mutation):
    class Arguments:
        expedition_id = graphene.ID(required=True)
        day_number    = graphene.Int(required=True)
        title         = graphene.String(required=True)
        description   = graphene.String()
        location      = graphene.String()
        altitude_m    = graphene.Int()

    day = graphene.Field(ItineraryDayType)

    @login_required
    def mutate(self, info, expedition_id, day_number, title,
               description="", location="", altitude_m=None):
        expedition = Expedition.objects.get(pk=expedition_id)
        day = ItineraryDay.objects.create(
            expedition=expedition, day_number=day_number,
            title=title, description=description,
            location=location, altitude_m=altitude_m,
        )
        return AddItineraryDay(day=day)


class AddGearItem(graphene.Mutation):
    class Arguments:
        expedition_id = graphene.ID(required=True)
        name          = graphene.String(required=True)
        quantity      = graphene.Int()

    gear_item = graphene.Field(GearItemType)

    @login_required
    def mutate(self, info, expedition_id, name, quantity=1):
        expedition = Expedition.objects.get(pk=expedition_id)
        item = GearItem.objects.create(expedition=expedition, name=name, quantity=quantity)
        return AddGearItem(gear_item=item)


class ClaimGearItem(graphene.Mutation):
    class Arguments:
        gear_item_id = graphene.ID(required=True)

    gear_item = graphene.Field(GearItemType)

    @login_required
    def mutate(self, info, gear_item_id):
        item = GearItem.objects.get(pk=gear_item_id)
        item.claimed_by = info.context.user
        item.save()
        return ClaimGearItem(gear_item=item)


class UnclaimGearItem(graphene.Mutation):
    class Arguments:
        gear_item_id = graphene.ID(required=True)

    gear_item = graphene.Field(GearItemType)

    @login_required
    def mutate(self, info, gear_item_id):
        item = GearItem.objects.get(pk=gear_item_id)
        item.claimed_by = None
        item.save()
        return UnclaimGearItem(gear_item=item)


class AddExpense(graphene.Mutation):
    class Arguments:
        expedition_id = graphene.ID(required=True)
        description   = graphene.String(required=True)
        amount        = graphene.Float(required=True)
        split_among   = graphene.List(graphene.ID, required=True)

    expense = graphene.Field(ExpenseType)

    @login_required
    def mutate(self, info, expedition_id, description, amount, split_among):
        expedition = Expedition.objects.get(pk=expedition_id)
        expense = Expense.objects.create(
            expedition=expedition, description=description,
            amount=amount, paid_by=info.context.user,
        )
        expense.split_among.set(User.objects.filter(pk__in=split_among))
        return AddExpense(expense=expense)


class Mutation(graphene.ObjectType):
    register_user      = RegisterUser.Field()
    token_auth         = graphql_jwt.ObtainJSONWebToken.Field()
    verify_token       = graphql_jwt.Verify.Field()
    refresh_token      = graphql_jwt.Refresh.Field()
    create_expedition  = CreateExpedition.Field()
    join_expedition    = JoinExpedition.Field()
    add_itinerary_day  = AddItineraryDay.Field()
    add_gear_item      = AddGearItem.Field()
    claim_gear_item    = ClaimGearItem.Field()
    unclaim_gear_item  = UnclaimGearItem.Field()
    add_expense        = AddExpense.Field()