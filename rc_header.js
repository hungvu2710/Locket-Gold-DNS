// rc_header.js - Xoa header cache de ep RevenueCat & Firebase Remote Config tra full JSON body (200 OK)
const url = $request.url || "";
const headers = Object.assign({}, $request.headers);

for (const k of Object.keys(headers)) {
  const low = k.toLowerCase();
  if (
    low === "x-revenuecat-etag" ||
    low === "x-rc-last-refresh-time" ||
    low === "if-none-match" ||
    low === "if-modified-since"
  ) {
    delete headers[k];
  }
}

if (url.includes("firebaseremoteconfig.googleapis.com") && typeof $request.body === "string" && $request.body) {
  try {
    const reqObj = JSON.parse($request.body);
    if (reqObj && reqObj.appInstanceIdToken) {
      // Giu nguyen body, chi dam bao khong bi cache ETag
    }
  } catch (e) {}
}

$done({ headers });
