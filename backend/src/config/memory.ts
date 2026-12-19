import { LibSQLStore } from '@mastra/libsql'
import {memory} from '@mastra/memory';

const dbPath = resolve(process.cwd(),"mastra.db")

export const memoryStore = new LibSQLStore({
    id: 'meeting-assistant-memory',
    url: `file:${dbPath}`
})

export function createAgentMemory(){
    return new Memory({
        storage: memoryStore,
        lastMessages: 20,
        workingMemory:{
            enabled: true,
            scope: "resource",
            template: `# Meeting preferences
             - Timezone: 
             - Default meeting length (minutes)
             - Preferred meeting hours:
             - Usual invites:
             - Notes:
             `,
        },
    })
}