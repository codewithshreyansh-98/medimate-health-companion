export const registrationHeaders=['User ID','Full name','Email','Signup method','Registration date','Account status'];
export type Registration={ user_id:string;full_name:string;email:string;signup_method:string;registered_at:string;account_status:string;sheet_row:number };
export function registrationValues(r:Registration) { return [r.user_id,r.full_name,r.email,r.signup_method,r.registered_at,r.account_status]; }
