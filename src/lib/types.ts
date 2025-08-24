
export type Tournament = {
  id: string;
  name: string;
  prizePool: number;
  entryFee: number;
  format: string;
  date: string;
  imageUrl: string;
  imageHint: string;
  category: string;
  isLive?: boolean;
  perKill: number;
  map: string;
  slots: number;
  filledSlots: number;
  participants?: Participant[]; // Add this for client-side use
  roomId?: string;
  password?: string;
  winners?: {
    firstPlace?: string;
    firstPlaceUid?: string;
    firstPlacePrize?: number;
    secondPlace?: string;
    secondPlaceUid?: string;
    secondPlacePrize?: number;
    thirdPlace?: string;
    thirdPlaceUid?: string;
    thirdPlacePrize?: number;
  };
};

export type Participant = {
  userId: string;
  slotNumber: number;
  inGameName: string;
};

export type User = {
  id: string;
  fullName: string;
  inGameName: string;
  uid: string;
  mobileNo: string;
  password?: string;
  referralCode: string;
  winnings: number;
  funds: number;
  matchesWon: number;
  status: 'active' | 'pending' | 'blocked';
  createdAt: string;
  profilePicture?: string;
  referredBy?: string;
};

export type LeaderboardEntry = {
  rank: number;
  playerName: string;
  points: number;
};

export type Transaction = {
  id: string;
  userId: string;
  type:
    | 'deposit'
    | 'withdraw'
    | 'convert'
    | 'entry_fee'
    | 'win'
    | 'share_sent'
    | 'share_received'
    | 'admin_grant'
    | 'referral_bonus';
  amount: number;
  date: string;
  details?: string;
  status: 'pending' | 'approved' | 'rejected';
  processed?: boolean;
  user?: User; // Optional: Used in transaction lists
};

export type Referral = {
  id: string;
  referrerId: string;
  referrerInfo: {
    fullName: string;
    mobileNo: string;
    inGameName: string;
    uid: string;
  };
  newUserId: string;
  newUserInfo: {
    fullName: string;
    inGameName: string;
    mobileNo: string;
    uid: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  approvedAt?: string;
  rejectedAt?: string;
};

export type Notification = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
};

export type ChatMessage = {
  role: 'user' | 'model';
  content: string;
};

export type SupportTicket = {
  id: string;
  userId: string;
  userInfo: {
    fullName:string;
    mobileNo: string;
  };
  messages: ChatMessage[];
  status: 'open' | 'closed';
  createdAt: string;
  updatedAt: string;
};

export type AppSettings = {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  apkLink: string;
};
