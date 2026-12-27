// rc_header.js - Xoa header cache de ep RevenueCat tra full JSON body (200 OK)
const headers = Object.assign({}, $request.headers);
for (const k of Object.keys(headers)) {
  const low = k.toLowerCase();
  if (low === "x-revenuecat-etag" || low === "if-none-match" || low === "if-modified-since") {
    delete headers[k];
  }
}
$done({ headers });
