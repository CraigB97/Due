export type User = {
  id: string;
  email: string;
  createdAt: string;
};

export type Session = {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
};
