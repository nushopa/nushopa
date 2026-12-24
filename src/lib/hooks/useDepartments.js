import { useEffect, useState } from "react";
import axiosClient from "../axiosClient";

// Live departments rarely change, so one module-level copy is shared by the
// department bar on every page.
let cachedDepartments = null;

export function useDepartments() {
  const [departments, setDepartments] = useState(cachedDepartments ?? []);
  const [loading, setLoading] = useState(!cachedDepartments);

  useEffect(() => {
    if (cachedDepartments) return undefined;
    let cancelled = false;
    axiosClient
      .get("department", { timeout: 10000 })
      .then((response) => {
        const list = Array.isArray(response.data?.departments)
          ? response.data.departments.filter(Boolean)
          : [];
        cachedDepartments = list;
        if (!cancelled) setDepartments(list);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { departments, loading };
}
