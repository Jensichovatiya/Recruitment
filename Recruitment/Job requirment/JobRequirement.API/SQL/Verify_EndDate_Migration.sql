-- Run this in SQL Server Management Studio to verify EndDate columns and SP updates

-- 1. Verify EndDate columns were added to all 5 tables
SELECT TABLE_NAME, COLUMN_NAME, DATA_TYPE, IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE COLUMN_NAME = 'EndDate'
  AND TABLE_NAME IN (
    'Tracket_Master_Appointment',
    'Todo',
    'Tracket_Master_Onboarding',
    'Tracket_Master_Deadline',
    'Tracket_Master_Meeting',
    'Tracket_Master_Interview'   -- already existed
  )
ORDER BY TABLE_NAME;
-- Expected: 6 rows (all 5 new + Interview)

-- 2. Quick smoke test: create a 3-day Todo and verify EndDate saves
EXEC USP_AddEditTodo @JsonData = N'{
  "title": "Test Multi-Day Todo",
  "todoDate": "2026-06-10T00:00:00",
  "endDate":  "2026-06-12T23:59:59",
  "startTime": "09:00",
  "endTime": "17:00",
  "isAllDay": true,
  "isMultiDay": true,
  "repeatPattern": "None",
  "priority": "High",
  "description": "EndDate migration test",
  "userActionBy": "MigrationTest"
}';

-- 3. Verify calendar SP returns it spanning 3 days
EXEC usp_GetCalendarEvents
  @StartDate  = '2026-06-01',
  @EndDate    = '2026-06-30',
  @Categories = 'todo';
