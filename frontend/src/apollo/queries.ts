import { gql } from '@apollo/client'

export const LOGIN = gql`
  mutation Login($username: String!, $password: String!) {
    tokenAuth(username: $username, password: $password) {
      token
    }
  }
`

export const REGISTER = gql`
  mutation Register($username: String!, $email: String!, $password: String!) {
    registerUser(username: $username, email: $email, password: $password) {
      user {
        id
        username
        email
      }
    }
  }
`

export const ME = gql`
  query Me {
    me {
      id
      username
      email
    }
  }
`

export const MY_EXPEDITIONS = gql`
  query MyExpeditions {
    myExpeditions {
      id
      title
      destination
      startDate
      endDate
      inviteToken
      members {
        id
        user { username }
        role
      }
    }
  }
`

export const GET_EXPEDITION = gql`
  query GetExpedition($id: ID!) {
    expedition(id: $id) {
      id
      title
      destination
      startDate
      endDate
      inviteToken
      createdBy { username }
      members {
        id
        user { id username }
        role
      }
      itinerary {
        id
        dayNumber
        title
        description
        location
        altitudeM
      }
      gearList {
        id
        name
        quantity
        isPacked
        claimedBy { id username }
      }
      expenses {
        id
        description
        amount
        paidBy { id username }
        splitAmong { id username }
        createdAt
      }
    }
  }
`

export const CREATE_EXPEDITION = gql`
  mutation CreateExpedition(
    $title: String!
    $destination: String!
    $startDate: Date!
    $endDate: Date!
  ) {
    createExpedition(
      title: $title
      destination: $destination
      startDate: $startDate
      endDate: $endDate
    ) {
      expedition {
        id
        title
      }
    }
  }
`

export const JOIN_EXPEDITION = gql`
  mutation JoinExpedition($token: String!) {
    joinExpedition(token: $token) {
      expedition {
        id
        title
      }
    }
  }
`

export const ADD_GEAR_ITEM = gql`
  mutation AddGearItem($expeditionId: ID!, $name: String!, $quantity: Int) {
    addGearItem(expeditionId: $expeditionId, name: $name, quantity: $quantity) {
      gearItem {
        id
        name
        quantity
        isPacked
        claimedBy { id username }
      }
    }
  }
`

export const CLAIM_GEAR_ITEM = gql`
  mutation ClaimGearItem($gearItemId: ID!) {
    claimGearItem(gearItemId: $gearItemId) {
      gearItem {
        id
        claimedBy { id username }
      }
    }
  }
`

export const UNCLAIM_GEAR_ITEM = gql`
  mutation UnclaimGearItem($gearItemId: ID!) {
    unclaimGearItem(gearItemId: $gearItemId) {
      gearItem {
        id
        claimedBy { id username }
      }
    }
  }
`

export const ADD_ITINERARY_DAY = gql`
  mutation AddItineraryDay(
    $expeditionId: ID!
    $dayNumber: Int!
    $title: String!
    $description: String
    $location: String
    $altitudeM: Int
  ) {
    addItineraryDay(
      expeditionId: $expeditionId
      dayNumber: $dayNumber
      title: $title
      description: $description
      location: $location
      altitudeM: $altitudeM
    ) {
      day {
        id
        dayNumber
        title
        location
        altitudeM
      }
    }
  }
`

export const ADD_EXPENSE = gql`
  mutation AddExpense(
    $expeditionId: ID!
    $description: String!
    $amount: Float!
    $splitAmong: [ID]!
  ) {
    addExpense(
      expeditionId: $expeditionId
      description: $description
      amount: $amount
      splitAmong: $splitAmong
    ) {
      expense {
        id
        description
        amount
        paidBy { username }
      }
    }
  }
`