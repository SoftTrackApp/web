export interface IRecord {
  id: number;
  title: string;
  creatorId?: string | null;
  behaviorId: number;
  comment: string | null;
  createdAt: string;
}

export interface RecordsResponse {
  content: IRecord[];
}

export interface RecordCreate {
  title: string;
  receiverId: string;
  behaviorId: number;
  comment?: string;
  sessionId?: string;
}

export interface RecordEdit {
  record: IRecord;
  comment: string;
  title: string;
  sessionId?: string;
}
