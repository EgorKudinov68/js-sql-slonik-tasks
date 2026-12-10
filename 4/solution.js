import { createPool, sql } from "slonik";
import { databaseUrl } from "./database.js";

// BEGIN (write your solution here)
export default async (user, roomNumber, price) => {
  const pool = await createPool(databaseUrl);

  try {
    await pool.transaction(async (trx) => {

      const userResult = await trx.query(sql.unsafe`
        INSERT INTO users (username, phone)
        VALUES (${user.username}, ${user.phone})
        RETURNING id
      `);

      const userId = userResult.rows[0].id;

      const roomResult = await trx.query(sql.unsafe`
        SELECT id FROM rooms
        WHERE room_number = ${roomNumber}
        AND status = 'free'
        FOR UPDATE
      `);

      if (roomResult.rows.length === 0) {
        throw new Error('Комната недоступна');
      }

      const roomId = roomResult.rows[0].id;

      await trx.query(sql.unsafe`
        UPDATE rooms
        SET status = 'reserved'
        WHERE id = ${roomId}
      `);

      await trx.query(sql.unsafe`
        INSERT INTO orders (user_id, room_id, price)
        VALUES (${userId}, ${roomId}, ${price})
      `);

    });
  } finally {
    await pool.end();
  }
};
// END
