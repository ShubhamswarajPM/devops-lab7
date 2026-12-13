const request = require("supertest");
const app = require("./app");

describe("application endpoints", () => {
  test("GET / displays the CI/CD success message", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toBe("DevOps Lab 7 - CI/CD Pipeline Successful");
  });

  test("GET /health returns a healthy status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "healthy" });
  });
});
