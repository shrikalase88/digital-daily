export type Plan="free"|"pro"|"b2b";
export interface EntitlementState{plan:Plan;status:"active"|"waitlist"|"pilot"|"none";source:"local-preview"|"server";features:string[]}
export const PLAN_FEATURES:Record<Plan,string[]>={free:["briefing","pulse","saved-device"],pro:["briefing","pulse","saved-sync","alerts","audio","archive","ad-free"],b2b:["widget","api","custom-mix","sla","support"]};
// Server is source of truth once auth+billing exist. Until then never grant paid features from client state alone.
export function resolveEntitlements(server?:Partial<EntitlementState>|null):EntitlementState{
 if(server?.source==="server"&&server.plan&&server.status==="active") return {plan:server.plan,status:"active",source:"server",features:PLAN_FEATURES[server.plan]};
 return {plan:"free",status:"none",source:"local-preview",features:PLAN_FEATURES.free};
}
export const CHECKOUT_CONFIGURED=Boolean(process.env.NEXT_PUBLIC_CHECKOUT_URL);
