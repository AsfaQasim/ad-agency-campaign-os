
-- ============================================================
-- Top 5 Campaigns by ROAS for Each Client (Last 30 Days)
-- ============================================================
-- Uses a window function (RANK) to rank campaigns per client.
-- ROAS = Revenue / Spend (only where spend > 0 to avoid division by zero).

WITH campaign_roas AS (
    SELECT
        c.id                                AS campaign_id,
        c.name                              AS campaign_name,
        cl.id                               AS client_id,
        cl.name                             AS client_name,
        SUM(dm.spend)                       AS total_spend,
        SUM(dm.revenue)                     AS total_revenue,
        ROUND(SUM(dm.revenue) / NULLIF(SUM(dm.spend), 0), 2) AS roas,
        RANK() OVER (
            PARTITION BY cl.id
            ORDER BY SUM(dm.revenue) / NULLIF(SUM(dm.spend), 0) DESC
        ) AS rank
    FROM campaigns c
    JOIN clients cl          ON cl.id = c.client_id
    JOIN daily_metrics dm    ON dm.campaign_id = c.id
    WHERE dm.date >= CURRENT_DATE - INTERVAL '30 days'
      AND c.status IN ('active', 'completed')
    GROUP BY c.id, c.name, cl.id, cl.name
    HAVING SUM(dm.spend) > 0
)
SELECT
    client_name,
    campaign_name,
    total_spend,
    total_revenue,
    roas
FROM campaign_roas
WHERE rank <= 5
ORDER BY client_name, roas DESC;
