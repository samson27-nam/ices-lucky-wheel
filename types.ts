
export interface Contestant {
  id: string;
  name: string;
  className: string;
}

export interface PrizeCategory {
  id: string;
  name: string;
  remainingSpins: number;
}

export interface Winner {
  contestant: Contestant;
  prize: string;
  timestamp: number;
}
