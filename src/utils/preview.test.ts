import test from 'node:test';
import assert from 'node:assert/strict';
import {backendEnabled, PREVIEW_MESSAGE, createAppointmentAtomic, lookupAppointmentByCode, updatePublicAppointmentByCode, submitSugestao, voteAvaliacao} from '../services/preview';
test('disabled backend fails closed, never reports fake success',async()=>{assert.equal(backendEnabled,false);const calls=[()=>createAppointmentAtomic({} as never,'portal'),()=>lookupAppointmentByCode('test'),()=>updatePublicAppointmentByCode('test',{status:'cancelado'}),()=>submitSugestao('Outro','test'),()=>voteAvaliacao('test',true)];for(const fn of calls)await assert.rejects(fn,{message:PREVIEW_MESSAGE});});
