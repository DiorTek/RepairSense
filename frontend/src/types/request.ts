export type RequestStatus = "pending" | "progress" | "resolved";

export type Priority = "Low" | "Medium" | "High";

// "history" is a sidebar view, not a real ticket status
export type NavFilter = "all" | "ticket-progress" | "history";

export type RepairRequest = {
  id: string;
  title: string;
  fullName: string;
  role: string;
  department: string;
  location: string;
  description: string;
  category: string;
  priority: Priority;
  photo: string;
  status: RequestStatus;
  createdAt: string;
};

export type NewRequestInput = Omit<RepairRequest, "id" | "status" | "createdAt">;