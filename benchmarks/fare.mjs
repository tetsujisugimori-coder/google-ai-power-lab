export function monthlyFare(csv) {
  const [header, ...rows] = csv.trim().split(/\r?\n/u);
  if (header !== "route,trips,unit_yen" || !rows.length) {
    throw new Error("Expected at least one fare row and the standard header");
  }
  const routes = new Set();
  let total = 0;
  for (const row of rows) {
    const [route, tripsText, unitText, ...extra] = row.split(",");
    if (!/^[a-z][a-z0-9-]*$/u.test(route) || routes.has(route) || extra.length ||
        !/^\d+$/u.test(tripsText ?? "") || !/^\d+$/u.test(unitText ?? "")) {
      throw new Error("Invalid fare row");
    }
    const trips = Number(tripsText);
    const unit = Number(unitText);
    if (!Number.isSafeInteger(trips) || !Number.isSafeInteger(unit) ||
        !Number.isSafeInteger(total + trips * unit)) {
      throw new Error("Fare exceeds the supported integer range");
    }
    routes.add(route);
    total += trips * unit;
  }
  return total;
}
