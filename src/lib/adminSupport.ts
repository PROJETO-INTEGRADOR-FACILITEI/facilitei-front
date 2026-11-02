import type { AccountStatus } from "../types/api";

export const reportedUserAction = (status: AccountStatus) =>
  status === "SUSPENDED"
    ? { suspended: false, label: "Reativar conta" }
    : { suspended: true, label: "Suspender conta" };
