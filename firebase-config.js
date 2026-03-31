// ═══════════════════════════════════════════════════
//  RescueFlow — Firebase + MongoDB Atlas Config
//  Replace placeholder values with your actual keys
// ═══════════════════════════════════════════════════

// ── FIREBASE CONFIG ──
// Go to: Firebase Console → Project Settings → Your apps → SDK setup
const FIREBASE_CONFIG = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// ── MONGODB ATLAS CONFIG ──
// MongoDB Atlas Data API (REST endpoint) — enable in Atlas UI → Data API
// Go to: Atlas → Data API → Enable → Copy URL Endpoint
const MONGO_CONFIG = {
  // Atlas Data API base URL
  baseUrl: "https://data.mongodb-api.com/app/YOUR_APP_ID/endpoint/data/v1",
  // Generate API key in Atlas → Data API → API Keys
  apiKey: "YOUR_MONGODB_DATA_API_KEY",
  // Your Atlas cluster, database, and collections
  cluster: "Cluster0",
  database: "rescueflow",
  collections: {
    users: "users",
    oxygenSuppliers: "oxygen_suppliers",
    bloodSuppliers: "blood_suppliers",
    requests: "requests",
    allocations: "allocations"
  }
};

// ── MONGO API HELPERS ──
async function mongoFind(collection, filter = {}, sort = {}) {
  const res = await fetch(`${MONGO_CONFIG.baseUrl}/action/find`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": MONGO_CONFIG.apiKey
    },
    body: JSON.stringify({
      dataSource: MONGO_CONFIG.cluster,
      database: MONGO_CONFIG.database,
      collection: MONGO_CONFIG.collections[collection] || collection,
      filter,
      sort
    })
  });
  const data = await res.json();
  return data.documents || [];
}

async function mongoInsertOne(collection, document) {
  const res = await fetch(`${MONGO_CONFIG.baseUrl}/action/insertOne`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": MONGO_CONFIG.apiKey
    },
    body: JSON.stringify({
      dataSource: MONGO_CONFIG.cluster,
      database: MONGO_CONFIG.database,
      collection: MONGO_CONFIG.collections[collection] || collection,
      document: { ...document, createdAt: new Date().toISOString() }
    })
  });
  return await res.json();
}

async function mongoUpdateOne(collection, filter, update) {
  const res = await fetch(`${MONGO_CONFIG.baseUrl}/action/updateOne`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": MONGO_CONFIG.apiKey
    },
    body: JSON.stringify({
      dataSource: MONGO_CONFIG.cluster,
      database: MONGO_CONFIG.database,
      collection: MONGO_CONFIG.collections[collection] || collection,
      filter,
      update: { $set: { ...update, updatedAt: new Date().toISOString() } }
    })
  });
  return await res.json();
}

async function mongoDeleteOne(collection, filter) {
  const res = await fetch(`${MONGO_CONFIG.baseUrl}/action/deleteOne`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": MONGO_CONFIG.apiKey
    },
    body: JSON.stringify({
      dataSource: MONGO_CONFIG.cluster,
      database: MONGO_CONFIG.database,
      collection: MONGO_CONFIG.collections[collection] || collection,
      filter
    })
  });
  return await res.json();
}

// ── SESSION HELPERS ──
function saveSession(user) {
  sessionStorage.setItem("rf_user", JSON.stringify(user));
}
function getSession() {
  try { return JSON.parse(sessionStorage.getItem("rf_user")); } catch { return null; }
}
function clearSession() {
  sessionStorage.removeItem("rf_user");
}
function requireAuth() {
  const user = getSession();
  if (!user) { window.location.href = "login.html"; return null; }
  return user;
}
