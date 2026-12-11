function retryable(error) {
  return ["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "08001", "08006", "57P03"].includes(error.code) ||
    error.name === "TimeoutError" ||
    ["timeout exceeded when trying to connect", "Connection terminated due to connection timeout", "Connection terminated unexpectedly"].includes(error.message);
}

export function createDirectoryQuery(pool) {
  return async (sql, values) => {
    let client;
    try {
      client = await pool.connect();
    } catch (error) {
      if (!retryable(error)) {
        console.error("Supplier directory: database connection failed");
        throw error;
      }
      console.warn("Supplier directory: retrying database connection");
      try {
        client = await pool.connect();
      } catch (retryError) {
        console.error("Supplier directory: database connection retry failed");
        throw retryError;
      }
    }
    try {
      const result = await client.query(sql, values);
      client.release();
      return result;
    } catch (error) {
      client.release(error);
      console.error("Supplier directory: database query failed");
      throw error;
    }
  };
}
