export interface User {
  id: string
  username: string
  email: string
}

export interface Member {
  id: string
  user: User
  role: 'admin' | 'member'
  joinedAt?: string
}

export interface ItineraryDay {
  id: string
  dayNumber: number
  title: string
  description?: string
  location?: string
  altitudeM?: number
}

export interface GearItem {
  id: string
  name: string
  quantity: number
  isPacked: boolean
  claimedBy?: User | null
}

export interface Expense {
  id: string
  description: string
  amount: string
  paidBy: User
  splitAmong: User[]
  createdAt: string
}

export interface Expedition {
  id: string
  title: string
  destination: string
  startDate: string
  endDate: string
  inviteToken: string
  createdBy: User
  members: Member[]
  itinerary: ItineraryDay[]
  gearList: GearItem[]
  expenses: Expense[]
}