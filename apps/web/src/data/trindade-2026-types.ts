export type ContestRoleBase = {
  name: string;
  group: string;
  workload: string;
  salary: string;
  vacancies: number;
  ac: number;
  pcd: number;
  vacancyPage: number;
  requirementsPage: number;
  requirements: string;
  areas?: { name: string; ac: number; pcd: number; vacancies: number }[];
};

export type ContestRole = ContestRoleBase & {
  fee: string;
  exam: string;
  specialStages: string[];
  notes: string[];
};
