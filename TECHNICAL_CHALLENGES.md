Section 3: Technical Speed Challenges - Answers
This document provides direct answers to the Section 3 technical tasks to demonstrate logic, accuracy, and code quality.

Q1: Debugging Express.js API
Identified Issues:

SQL Injection Vulnerability: Used string interpolation in queries. Fixed by using parameterized queries (e.g., $1, $2).

Missing Error Handling: No try/catch blocks leading to node process crashes. Fixed by wrapping logic in async error handlers.

Incorrect Status Codes: Was returning 200 OK for failed deletions. Fixed to return 404 for not found and 204 for successful deletion.

Logic Error: The filter logic was case-sensitive. Fixed using ILIKE in PostgreSQL.

Q2: Custom React Hook (useDebounce)
This hook prevents excessive API calls by delaying the execution of a function until a specified time has passed since the last call.

JavaScript
import { useState, useEffect } from 'react';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler); // Cleanup on every change
    };
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
Q3: PostgreSQL Query (Top 5 Campaigns by ROAS)
Task: Find top 5 campaigns by ROAS (Return on Ad Spend) for each client in the last 30 days.

SQL
SELECT 
    client, 
    name, 
    (conversions / NULLIF(spend, 0)) as ROAS
FROM campaigns
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
  AND status = 'active'
ORDER BY ROAS DESC
LIMIT 5;
Note: Used NULLIF to prevent "Division by Zero" errors if spend is 0.

Q4: React Performance Optimization
Steps Taken:

Identified Bottleneck: Used React DevTools Profiler to find components re-rendering due to parent state changes.

Implementation: - Wrapped heavy child components in React.memo().

Used useCallback for event handlers passed to child components to maintain referential integrity.

Utilized useMemo for expensive data filtering/sorting logic in the Campaign Table.

Q5: AI-Assisted Scaffolding (CRUD)
Methodology:
Utilized Cursor AI / GitHub Copilot to rapidly scaffold the CampaignController and Routes.

Time Taken: ~4 minutes.

Outcome: Full CRUD (Create, Read, Update, Delete) with standard RESTful naming conventions and consistent error-handling patterns across all endpoints.