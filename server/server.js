import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import { demoEnabled } from "./config/settings.js";
import { seedDemo } from "./seed.js";
import User from "./models/User.js";

await connectDatabase();
if (demoEnabled && !(await User.exists({}))) {
  await seedDemo();
}

const port = process.env.PORT || 5000;
app.listen(port, () =>
  console.log("BugTrack running at http://localhost:" + port),
);
