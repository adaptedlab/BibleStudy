import express from "express";
import serverless from "serverless-http";
import { registerApiRoutes } from "../../server/routes";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

let isInitialized = false;
let initPromise: Promise<void> | null = null;

async function initApp() {
  await registerApiRoutes(app);
}

export const handler = async (event: any, context: any) => {
  if (!isInitialized) {
    if (!initPromise) {
      initPromise = initApp();
    }
    await initPromise;
    isInitialized = true;
  }
  
  const serverlessHandler = serverless(app);
  return serverlessHandler(event, context);
};
