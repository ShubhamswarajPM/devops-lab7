const express = require("express");

const app = express();

app.get("/", (_request, response) => {
  response.send("DevOps Lab 7 - CI/CD Pipeline Successful");
});

app.get("/health", (_request, response) => {
  response.json({ status: "healthy" });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
  });
}

module.exports = app;
