import { createContext } from "react";
import type { User } from "./types/request";

export const AccountContext = createContext<{
  user: User;
  setUser: (user: User) => void;
} | null>(null);