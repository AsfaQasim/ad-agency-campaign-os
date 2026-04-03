const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// ─── GET /api/campaigns ───────────────────────
// Supports ?status, ?platform, ?search, ?sort, ?order, ?page, ?limit
// Automatically excludes soft-deleted rows (deleted_at IS NULL)
async function getAll(req, res, next) {
  try {
    const {
      status, platform, search,
      sort = 'created_at', order = 'DESC',
      page = 1, limit = 20,
    } = req.query;

    const offset = (page - 1) * limit;
    const conditions = ['c.deleted_at IS NULL'];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`c.status = $${params.length}`);
    }
    if (platform) {
      params.push(platform);
      conditions.push(`c.platform = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(c.name ILIKE $${params.length} OR cl.name ILIKE $${params.length})`);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;

    // Whitelist sortable columns
    const sortable = ['name', 'status', 'budget', 'spend', 'roas', 'created_at', 'start_date'];
    const sortCol = sortable.includes(sort) ? sort : 'created_at';
    const sortDir = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    params.push(limit, offset);
    const dataQuery = `
      SELECT c.*, cl.name AS client_name,
             CASE WHEN c.spend > 0 THEN ROUND(c.revenue / c.spend, 2) ELSE 0 END AS roas
      FROM campaigns c
      LEFT JOIN clients cl ON cl.id = c.client_id
      ${where}
      ORDER BY ${sortCol === 'roas' ? 'roas' : `c.${sortCol}`} ${sortDir}
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const { rows } = await pool.query(dataQuery, params);

    const countParams = params.slice(0, params.length - 2);
    const { rows: countRows } = await pool.query(
      `SELECT COUNT(*) FROM campaigns c LEFT JOIN clients cl ON cl.id = c.client_id ${where}`,
      countParams
    );

    res.json({
      data: rows,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: Number(countRows[0].count),
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/campaigns/:id ───────────────────
async function getById(req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT c.*, cl.name AS client_name,
              CASE WHEN c.spend > 0 THEN ROUND(c.revenue / c.spend, 2) ELSE 0 END AS roas
       FROM campaigns c
       LEFT JOIN clients cl ON cl.id = c.client_id
       WHERE c.id = $1 AND c.deleted_at IS NULL`,
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Campaign not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/campaigns ──────────────────────
async function create(req, res, next) {
  try {
    const { client_id, name, platform, budget, start_date, end_date, status } = req.body;

    if (!name || !platform || !budget || !start_date) {
      return res.status(400).json({ error: 'name, platform, budget, and start_date are required.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO campaigns (client_id, name, platform, budget, start_date, end_date, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [client_id, name, platform, budget, start_date, end_date || null, status || 'draft', req.user.id]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

// ─── PUT /api/campaigns/:id ───────────────────
async function update(req, res, next) {
  try {
    const { name, platform, budget, spend, status, start_date, end_date } = req.body;

    const { rows } = await pool.query(
      `UPDATE campaigns SET
         name       = COALESCE($1, name),
         platform   = COALESCE($2, platform),
         budget     = COALESCE($3, budget),
         spend      = COALESCE($4, spend),
         status     = COALESCE($5, status),
         start_date = COALESCE($6, start_date),
         end_date   = COALESCE($7, end_date),
         updated_at = NOW()
       WHERE id = $8 AND deleted_at IS NULL
       RETURNING *`,
      [name, platform, budget, spend, status, start_date, end_date, req.params.id]
    );

    if (!rows.length) return res.status(404).json({ error: 'Campaign not found' });

    // ── Budget alert via WebSocket ──
    const campaign = rows[0];
    if (campaign.budget > 0) {
      const pct = (campaign.spend / campaign.budget) * 100;
      if (pct >= 90) {
        const io = req.app.get('io');
        io.emit('budget:alert', {
          campaignId: campaign.id,
          campaignName: campaign.name,
          spendPct: pct.toFixed(1),
          message: `"${campaign.name}" has consumed ${pct.toFixed(1)}% of its budget!`,
          severity: pct >= 100 ? 'critical' : 'warning',
          timestamp: new Date().toISOString(),
        });
      }
    }

    res.json(campaign);
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/campaigns/:id (Soft Delete) ──
async function remove(req, res, next) {
  try {
    const { rows } = await pool.query(
      `UPDATE campaigns SET deleted_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id, name`,
      [req.params.id]
    );

    if (!rows.length) return res.status(404).json({ error: 'Campaign not found' });
    res.json({ message: `Campaign "${rows[0].name}" soft-deleted successfully.`, id: rows[0].id });
  } catch (err) {
    next(err);
  }
}

// ─── PATCH /api/campaigns/:id/restore ─────────
async function restore(req, res, next) {
  try {
    const { rows } = await pool.query(
      `UPDATE campaigns SET deleted_at = NULL, updated_at = NOW()
       WHERE id = $1 AND deleted_at IS NOT NULL
       RETURNING *`,
      [req.params.id]
    );

    if (!rows.length) return res.status(404).json({ error: 'No deleted campaign found with that ID' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, getById, create, update, remove, restore };
