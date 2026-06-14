import graphene
import core.schema

schema = graphene.Schema(
    query=core.schema.Query,
    mutation=core.schema.Mutation,
)