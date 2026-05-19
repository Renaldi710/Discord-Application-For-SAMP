const mysql = require('mysql2/promise');

let pool;

function initPool(config) {
  pool = mysql.createPool({
    host: config.host || 'localhost',
    user: config.user || 'root',
    password: config.password || '',
    database: config.database || 'gurp',
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
  });
  return pool;
}

function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initPool() first.');
  }
  return pool;
}

// ====== playerucp queries ======

async function findUcp(ucpName) {
  const [rows] = await getPool().query(
    'SELECT ID, UCP, Password, salt, extrac, verification_code FROM playerucp WHERE UCP = ?',
    [ucpName]
  );
  return rows[0] || null;
}

async function createUcp(ucpName, hashedPass, salt, code) {
  const [result] = await getPool().query(
    'INSERT INTO playerucp (Password, salt, UCP, extrac, verification_code) VALUES (?, ?, ?, 0, ?)',
    [hashedPass, salt, ucpName, code]
  );
  return result.insertId;
}

async function updatePassword(ucpName, hashedPass, salt) {
  await getPool().query(
    'UPDATE playerucp SET Password = ?, salt = ? WHERE UCP = ?',
    [hashedPass, salt, ucpName]
  );
}

async function updateVerificationCode(ucpName, code) {
  await getPool().query(
    'UPDATE playerucp SET verification_code = ? WHERE UCP = ?',
    [code, ucpName]
  );
}

async function clearVerificationCode(ucpName) {
  await getPool().query(
    'UPDATE playerucp SET verification_code = NULL WHERE UCP = ?',
    [ucpName]
  );
}

async function deleteUcp(ucpName) {
  await getPool().query('DELETE FROM playerucp WHERE UCP = ?', [ucpName]);
}

// ====== players queries ======

async function getCharactersByUcp(ucpName) {
  const [rows] = await getPool().query(
    'SELECT reg_id, username, level, vip, admin, faction, job, money, bmoney FROM players WHERE ucp = ? ORDER BY reg_id ASC',
    [ucpName]
  );
  return rows;
}

async function findPlayerByName(username) {
  const [rows] = await getPool().query(
    'SELECT reg_id, username, ucp, level, money, bmoney FROM players WHERE username = ? LIMIT 1',
    [username]
  );
  return rows[0] || null;
}

async function getPlayerCountByUcp(ucpName) {
  const [rows] = await getPool().query(
    'SELECT COUNT(*) as count FROM players WHERE ucp = ?',
    [ucpName]
  );
  return rows[0].count;
}

// ====== ucp_reclaims queries ======

async function createReclaimRequest(ucpName, discordId, reason) {
  const [result] = await getPool().query(
    'INSERT INTO ucp_reclaims (ucp_name, discord_id, reason, status, created_at) VALUES (?, ?, ?, "pending", NOW())',
    [ucpName, discordId, reason]
  );
  return result.insertId;
}

// ====== ucp_refunds queries ======

async function createRefundRequest(ucpName, discordId, reason) {
  const [result] = await getPool().query(
    'INSERT INTO ucp_refunds (ucp_name, discord_id, reason, status, created_at) VALUES (?, ?, ?, "pending", NOW())',
    [ucpName, discordId, reason]
  );
  return result.insertId;
}

async function deleteUcpWithCleanup(ucpName) {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();

    // Delete all characters first (foreign key may not be set)
    await connection.query('DELETE FROM players WHERE ucp = ?', [ucpName]);

    // Delete the UCP
    await connection.query('DELETE FROM playerucp WHERE UCP = ?', [ucpName]);

    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  initPool,
  getPool,
  findUcp,
  createUcp,
  updatePassword,
  updateVerificationCode,
  clearVerificationCode,
  deleteUcp,
  deleteUcpWithCleanup,
  getCharactersByUcp,
  findPlayerByName,
  getPlayerCountByUcp,
  createReclaimRequest,
  createRefundRequest
};
