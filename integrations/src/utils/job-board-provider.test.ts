import {it,expect,vi} from 'vitest';
import {publishVerifiedJob,officialJobBoards} from './job-board-provider';
it('does not post through an unverified official connection',async()=>{
 const postJob=vi.fn();await expect(publishVerifiedJob({id:'test',verifyConnection:async()=>({verified:false,reason:'Partner access required'}),postJob},{roleId:'job',title:'Engineer',description:'Job',location:'Remote'})).rejects.toThrow('Partner access required');expect(postJob).not.toHaveBeenCalled();
});
it('does not represent any unconnected board as live',()=>expect(officialJobBoards.map(b=>b.status)).toEqual(['disconnected','disconnected','disconnected']));