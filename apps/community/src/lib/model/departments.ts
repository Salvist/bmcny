export const departments = [
  "PAW and AVL", "User and Floor Manager", "Content", "Youth and Kids", "Multimedia", "Online",
] as const;
export type Department = typeof departments[number];

export const departmentFrom = (value: string | null): Department =>
  (departments as readonly string[]).includes(value ?? "") ? value as Department : departments[0];
