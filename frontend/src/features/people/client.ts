import { api } from "@/shared/api/client";
import { createPeopleClient } from "./contracts";

export const client = createPeopleClient(api);
