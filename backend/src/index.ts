import { createServer } from "node:http";
import { app } from "./app";
import { attachSocket } from "./config/socket";

const port = Number(process.env.PORT ?? 3001);
const server = createServer(app);
attachSocket(server);
server.listen(port, () => console.log(`API + WebSocket listening on http://localhost:${port}`));
