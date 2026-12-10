import express from "express";
import cors from "cors";
import { users } from "./routes/users";
import { files } from "./routes/files";
import { admin } from "./routes/admin";

const app = express();
app.use(cors({ origin: "*", credentials: true }));
app.use(express.json({ limit: "50mb" }));
app.use("/api", users);
app.use("/api/files", files);
app.use("/api/admin", admin);

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ message: error.message, stack: error.stack });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => console.log(`api listening on ${port} with secret ${process.env.JWT_SECRET}`));
