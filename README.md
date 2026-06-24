# LeadFlow CRM

This is a Node.js + Express CRM lead management app with a React frontend served from `public/`.

## Deploying Online

### 1. Prepare your environment
- Ensure the `MONGO_URI` and `PORT` variables are set in the deployment provider.
- `MONGO_URI` should point to a MongoDB Atlas cluster or other MongoDB instance.

### Environment variables
Create a `.env` file in the project root with values like:
```env
MONGO_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority"
PORT=5000
ADMIN_EMAIL=admin@leadflow.com
ADMIN_PASSWORD=leadflow123
```
- Escape special characters in the password using URL encoding.
- Example: `@` becomes `%40`, so `pass@word` becomes `pass%40word`.
- The app connects to MongoDB from the backend using `mongoose` in `server.js`.
- Do not connect MongoDB directly from the React frontend.

### 2. Recommended providers
- Vercel: use a Docker deployment or a custom `server.js` deployment.
- Render: easiest for Node + MongoDB.
- Fly.io: good for full-stack Node apps.

### 3. Deploy on Render
1. Create a new Web Service.
2. Connect your Git repository.
3. Set the build command:
   ```sh
   npm install
   ```
4. Set the start command:
   ```sh
   npm start
   ```
5. Add environment variables:
   - `MONGO_URI`
   - `PORT` (optional)

### 4. Local run
```sh
npm install
npm start
```

### 5. Notes
- The frontend is static in `public/` and served by Express.
- For production, use a MongoDB database and keep `.env` secret.
