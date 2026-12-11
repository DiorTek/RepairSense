
import type {
  RepairRequest,
  NewRequestInput,
  RequestStatus,
  Priority,
  Category,
} from "../types/request";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3001/api";

const SERVER_URL = API_URL.replace(/\/api\/?$/, "");

type DatabaseTicket = {
  ticket_id: number;
  user_id: number;
  title: string;
  full_name: string;
  role: string;
  department: string;
  location: string;
  description: string | null;
  category: string;
  category_id: number;
  priority_id: number;
  photo: string | null;
  status: string;
  created_at: string;
};

const STATUS_MAP: Record<string, RequestStatus> = {
  Pending: "pending",
  "In Progress": "progress",
  Resolved: "resolved",
};

const PRIORITY_MAP: Record<number, Priority> = {
  1: "Low",
  2: "Medium",
  3: "High",
};

// Convert database records into frontend objects
function mapTicket(ticket: DatabaseTicket): RepairRequest {
  return {
    id: String(ticket.ticket_id),
    user_id: String(ticket.user_id),
    title: ticket.title,
    fullName: ticket.full_name,
    role: ticket.role,
    department: ticket.department,
    location: ticket.location,
    description: ticket.description || "",
    category: ticket.category,
    category_id: String(ticket.category_id),
    priority_id: String(ticket.priority_id),
    priority: PRIORITY_MAP[ticket.priority_id] || "Low",
    status: STATUS_MAP[ticket.status] || "pending",
    photo: ticket.photo
      ? `${SERVER_URL}/uploads/${encodeURIComponent(ticket.photo)}`
      : "",
    createdAt: ticket.created_at,
  };
}

// Handle API errors
async function checkResponse(response: Response) {
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));

    throw new Error(
      data.error || `Request failed: ${response.status}`
    );
  }
}

// GET ALL REQUESTS
export async function getRequests(): Promise<RepairRequest[]> {
  const response = await fetch(`${API_URL}/requests`);

  await checkResponse(response);

  const data: DatabaseTicket[] = await response.json();

  return data.map(mapTicket);
}

// GET SINGLE REQUEST
export async function getRequest(
  id: string
): Promise<RepairRequest> {
  const response = await fetch(`${API_URL}/requests/${id}`);

  await checkResponse(response);

  const data: DatabaseTicket = await response.json();

  return mapTicket(data);
}

// GET CATEGORIES
export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_URL}/categories`);

  await checkResponse(response);

  return response.json();
}

// CREATE REQUEST
export async function createRequest(
  input: NewRequestInput,
  userId: string
): Promise<RepairRequest> {
  const formData = new FormData();

  formData.append("title", input.title);
  formData.append("description", input.description);
  formData.append("location", input.location);
  formData.append("category_id", input.category_id);
  formData.append("priority_id", input.priority_id);
  formData.append("user_id", userId);
  formData.append("status", "Pending");

  if (input.photo) {
    formData.append("photo", input.photo);
  }

  const response = await fetch(`${API_URL}/requests`, {
    method: "POST",
    body: formData,
  });

  await checkResponse(response);

  const data: DatabaseTicket = await response.json();

  return mapTicket(data);
}

// DELETE REQUEST
export async function deleteRequest(
  id: string
): Promise<void> {
  const response = await fetch(`${API_URL}/requests/${id}`, {
    method: "DELETE",
  });

  await checkResponse(response);
}
