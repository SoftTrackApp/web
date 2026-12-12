export interface IRecord {
  id: number;
  title: string;
  behaviorId: number;
  comment: string;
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
}

export interface RecordEdit {
  record: IRecord;
  comment: string;
  title: string;
}
