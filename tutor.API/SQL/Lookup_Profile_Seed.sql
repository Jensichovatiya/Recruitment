-- =============================================
-- Seed Profile Dropdowns to General Master
-- =============================================

-- Seed Languages if they do not exist
IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_GeneralMaster')
BEGIN
    -- Languages list
    MERGE INTO Tracket_Master_GeneralMaster AS target
    USING (
        SELECT 'Language' AS LookupType, 'English' AS LookupValue, 'English' AS LookupText UNION ALL
        SELECT 'Language', 'Hindi', 'Hindi' UNION ALL
        SELECT 'Language', 'Marathi', 'Marathi' UNION ALL
        SELECT 'Language', 'Tamil', 'Tamil' UNION ALL
        SELECT 'Language', 'Telugu', 'Telugu' UNION ALL
        SELECT 'Language', 'Kannada', 'Kannada' UNION ALL
        SELECT 'Language', 'Bengali', 'Bengali' UNION ALL
        SELECT 'Language', 'Gujarati', 'Gujarati' UNION ALL
        SELECT 'Language', 'Punjabi', 'Punjabi' UNION ALL
        SELECT 'Language', 'Urdu', 'Urdu' UNION ALL
        SELECT 'Language', 'Spanish', 'Spanish' UNION ALL
        SELECT 'Language', 'French', 'French' UNION ALL
        SELECT 'Language', 'German', 'German' UNION ALL
        SELECT 'Language', 'Mandarin', 'Mandarin' UNION ALL
        SELECT 'Language', 'Japanese', 'Japanese'
    ) AS source
    ON (target.LookupType = source.LookupType AND target.LookupValue = source.LookupValue)
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (LookupType, LookupValue, LookupText, IsActive, IsDeleted, CreatedBy, CreatedDate, SourceFrom)
        VALUES (source.LookupType, source.LookupValue, source.LookupText, 1, 0, 'System', GETDATE(), 'Seed');

    -- Timezones list
    MERGE INTO Tracket_Master_GeneralMaster AS target
    USING (
        SELECT 'Timezone' AS LookupType, 'Asia/Kolkata' AS LookupValue, 'Asia/Kolkata' AS LookupText UNION ALL
        SELECT 'Timezone', 'Asia/Singapore', 'Asia/Singapore' UNION ALL
        SELECT 'Timezone', 'Asia/Dubai', 'Asia/Dubai' UNION ALL
        SELECT 'Timezone', 'Europe/London', 'Europe/London' UNION ALL
        SELECT 'Timezone', 'America/New_York', 'America/New_York' UNION ALL
        SELECT 'Timezone', 'America/Los_Angeles', 'America/Los_Angeles' UNION ALL
        SELECT 'Timezone', 'Australia/Sydney', 'Australia/Sydney'
    ) AS source
    ON (target.LookupType = source.LookupType AND target.LookupValue = source.LookupValue)
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (LookupType, LookupValue, LookupText, IsActive, IsDeleted, CreatedBy, CreatedDate, SourceFrom)
        VALUES (source.LookupType, source.LookupValue, source.LookupText, 1, 0, 'System', GETDATE(), 'Seed');
END
GO
