export type UserType = 'INDIVIDUAL' | 'BUSINESS' | 'ORGANIZATION' | 'NGO_COMMUNITY_GROUP'

export type Category =
  | 'FURNITURE' | 'WOOD' | 'PAINT' | 'CONSTRUCTION_MATERIALS' | 'CARDBOARD_PACKAGING'
  | 'OFFICE_SUPPLIES' | 'ELECTRICAL' | 'HOUSEHOLD' | 'STATIONERY' | 'TILES' | 'METAL'
  | 'PLASTIC' | 'OTHER'

export type Condition = 'NEW' | 'LIKE_NEW' | 'GOOD' | 'USED'

export type OfferType = 'FREE' | 'BORROW'

export type RentalPeriod = 'HOUR' | 'DAY' | 'WEEK'

export type MaterialStatus = 'AVAILABLE' | 'UNAVAILABLE'

export type RequestStatus = 'REQUESTED' | 'ACCEPTED' | 'DECLINED' | 'COMPLETED' | 'BORROWED' | 'RETURN_REQUESTED' | 'RETURNED'

export type FulfillmentType = 'MEETUP' | 'DELIVERY'

export interface AuthUser {
  token: string
  userId: number
  name: string
  email: string
  userType: UserType
  location: string
}

export interface Material {
  id: number
  ownerId: number
  ownerName: string
  name: string
  category: Category
  description: string
  quantity: number
  unit: string
  condition: Condition
  location: string
  pickupPreference: string
  offerType: OfferType
  rentalPeriod: RentalPeriod | null
  amount: number | null
  imageUrl: string | null
  status: MaterialStatus
  createdAt: string
  updatedAt: string
  possibleUses: string[]
}

export interface Requirement {
  id: number
  userId: number
  material: string
  category: Category
  quantity: number
  unit: string
  minimumCondition: Condition
  location: string
  description: string
  createdAt: string
}

export interface MatchResult {
  id: number
  material: Material
  score: number
  materialCompatible: boolean
  quantityAvailable: boolean
  conditionSuitable: boolean
  nearby: boolean
}

export interface RequestItem {
  id: number
  materialId: number
  materialName: string
  ownerId: number
  ownerName: string
  requesterId: number
  requesterName: string
  quantity: number
  offerType: OfferType
  rentalDuration: number | null
  rentalPeriod: RentalPeriod | null
  totalAmount: number | null
  dueAt: string | null
  fulfillmentType: FulfillmentType
  fulfillmentDetails: string
  status: RequestStatus
  createdAt: string
  updatedAt: string
}

export interface NotificationItem {
  id: number
  message: string
  type: string
  isRead: boolean
  createdAt: string
}

export interface Profile {
  id: number
  name: string
  email: string
  userType: UserType
  location: string
  itemsGiven: number
  itemsReceived: number
  successfulExchanges: number
}

export interface DashboardStats {
  activeListings: number
  requests: number
  completed: number
  saved: number
}
