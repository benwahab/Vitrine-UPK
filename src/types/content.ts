export type Confirmed<T> = { value: T; confirmed: true };
export type Pending = { value: null; confirmed: false };
export type Fact<T> = Confirmed<T> | Pending;

export type SolutionModule = {
  title: string;
  description: string;
};

export type Activity = {
  title: string;
  description: string;
  highlights: string[];
};

export type ProjectStatus = "en-production" | "en-cours" | "conceptuel";

export type Project = {
  slug: string;
  name: string;
  summary: string;
  goal: string;
  problem: string;
  solution: string;
  status: ProjectStatus;
  link?: { label: string; href: string };
};

export type NewsItem = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  body: string[];
};
