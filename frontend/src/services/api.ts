import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
});

export type { ActionItem, Decision, Risk, Meeting };

interface ActionItem {
  id: string;
  task: string;
  owner: string;
  due_date: string | null;
  priority: string | null;
  meeting_id: string;
}

interface Decision {
  id: string;
  decision: string;
  meeting_id: string;
}

interface Risk {
  id: string;
  description: string;
  meeting_id: string;
}

interface Meeting {
  id: string;
  title: string;
  summary: string;
  transcript: string;
  created_at: string;
  action_items: ActionItem[];
  decisions: Decision[];
  risks: Risk[];
}

export const getMeetings = () => api.get<Meeting[]>('/api/meetings/');
export const getMeeting = (id: string) => api.get<Meeting>(`/api/meetings/${id}`);
export const uploadMeeting = (formData: FormData) =>
  api.post<{ status: string; meeting_id: string }>('/api/meetings/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const deleteMeeting = (id: string) => api.delete(`/api/meetings/${id}`);

export default api;
