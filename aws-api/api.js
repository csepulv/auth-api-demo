const ApiBuilder = require("claudia-api-builder");
const api = new ApiBuilder();

api.get(
  "/no-auth",
  request => {
    return {message: "Open for All!"};
  },
  { apiKeyRequired: true }
);

api.get(
  "/require-auth",
  request => {
    return {message: "You're past the velvet rope!"};
  },
  { apiKeyRequired: true, authorizationType: "AWS_IAM" }
);

// Node.js 24 Lambda rejects callback-style handlers, and claudia-api-builder's
// proxyRouter replies via context.done. Wrap it in a promise so the deployed
// handler name (api.proxyRouter) stays the same.
const callbackRouter = api.proxyRouter;
api.proxyRouter = (event, context) =>
  new Promise((resolve, reject) => {
    const done = (error, result) => (error ? reject(error) : resolve(result));
    callbackRouter(event, Object.assign(Object.create(context), { done }));
  });

module.exports = api;
