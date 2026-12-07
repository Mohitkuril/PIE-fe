export type OfficialJobPosting = {roleId:string;title:string;description:string;location:string};
export interface OfficialJobBoardProvider {
  readonly id:string;
  verifyConnection():Promise<{verified:boolean;reason?:string}>;
  postJob(job:OfficialJobPosting):Promise<{externalId:string;url:string}>;
}
// No adapter is installed until the chosen provider grants official posting access.
export const officialJobBoards:readonly {id:string;name:string;status:'disconnected';blocker:string}[]=[
 {id:'linkedin',name:'LinkedIn',status:'disconnected',blocker:'Approved job-posting partner access and a connected employer account required'},
 {id:'naukri',name:'Naukri',status:'disconnected',blocker:'Official employer integration agreement and credentials required'},
 {id:'indeed',name:'Indeed',status:'disconnected',blocker:'Approved employer/ATS partner access and credentials required'},
];
export async function publishVerifiedJob(provider:OfficialJobBoardProvider,job:OfficialJobPosting){
 const result=await provider.verifyConnection();if(!result.verified)throw new Error(result.reason??'Official connection not verified');return provider.postJob(job);
}