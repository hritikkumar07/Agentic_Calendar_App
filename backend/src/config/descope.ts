import DescopeClient from '@descope/node-sdk'

const projectID = process.env.DESCOPE_PROJECT_ID;
const managementKey = process.env.DESCOPE_MANAGEMENT_KEY;

if(!projectID){
    console.warn("DESCOPE_PROJECT_ID is not set");
}

export const descopeClient = DescopeClient({
    projectId : projectID ?? "",
    managementKey : managementKey ?? "",
});


export const CALENDAR_CONNECTION_ID = process.env.DESCOPE_CALENDAR_ID ?? "google-calendar"

export const CALENDAR_CONNECTION_LABEL = "Google Calendar";