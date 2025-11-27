export interface Member {
  id: string;
  name: string;
  isSettled: boolean; // True if the user has "paid up" their debts
}

export interface MemberGroup {
  id: string;
  name: string;
  memberIds: string[];
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  payerId: string; // The person who paid initially
  involvedMemberIds: string[]; // Who needs to split this bill
  date: number;
}

export interface Settlement {
  from: string; // Member ID
  to: string;   // Member ID
  amount: number;
}

export interface GroupSummary {
  totalSpent: number;
  memberBalances: Record<string, number>; // + means receive, - means owe
}