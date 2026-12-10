import { apiRequest } from "./supabase";

export type WorkspaceIdea = {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  groupId: string;
  tagIds: string[];
};

export async function listWorkspaceIdeas(): Promise<WorkspaceIdea[]> {
  const result = await apiRequest<{ success: boolean; ideas: WorkspaceIdea[] }>("/api/ideas");
  return Array.isArray(result.ideas) ? result.ideas : [];
}

export async function createWorkspaceIdea(idea: WorkspaceIdea): Promise<WorkspaceIdea> {
  const result = await apiRequest<{ success: boolean; idea: WorkspaceIdea }>("/api/ideas", {
    method: "POST",
    body: JSON.stringify(idea),
  });
  return result.idea;
}

export async function updateWorkspaceIdea(idea: WorkspaceIdea): Promise<WorkspaceIdea> {
  const result = await apiRequest<{ success: boolean; idea: WorkspaceIdea }>("/api/ideas", {
    method: "PUT",
    body: JSON.stringify(idea),
  });
  return result.idea;
}

export async function deleteWorkspaceIdea(id: string): Promise<void> {
  await apiRequest<{ success: boolean }>("/api/ideas?id=" + encodeURIComponent(id), {
    method: "DELETE",
  });
}
