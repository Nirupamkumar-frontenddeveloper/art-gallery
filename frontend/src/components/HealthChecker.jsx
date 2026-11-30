import { useEffect } from "react";
import { API_URL } from "../context/productStore";

const HEALTH_CHECK_INTERVAL = 5 * 60 * 1000;
const HEALTH_URL = `${API_URL.replace(/\/api\/?$/, "")}/health`;

function HealthChecker() {
  useEffect(() => {
    let active = true;

    const checkBackendHealth = async () => {
      try {
        const response = await fetch(HEALTH_URL);
        if (!response.ok) {
          throw new Error(`Health check failed with status ${response.status}`);
        }
      } catch (error) {
        if (active) {
          console.error("Backend health check failed:", error);
        }
      }
    };

    checkBackendHealth();
    const intervalId = window.setInterval(
      checkBackendHealth,
      HEALTH_CHECK_INTERVAL,
    );

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return null;
}

export default HealthChecker;
