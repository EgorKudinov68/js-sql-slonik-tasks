import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
const solution = async (articles) => {
  const pool = await createPool(databaseUrl);

  try {
    const ids = [];

    for (const article of articles) {
      const result = await pool.query(sql.unsafe`
        INSERT INTO articles (title, description)
        VALUES (${article.title}, ${article.description})
        RETURNING id
      `);

      ids.push(result.rows[0].id);
    }

    return ids;
  } finally {
    await pool.end();
  }
};

export default solution;
// END
