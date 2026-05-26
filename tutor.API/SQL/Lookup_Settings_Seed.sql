-- =============================================
-- Seed Settings Dropdowns to General Master
-- =============================================

IF EXISTS (SELECT 1 FROM sys.tables WHERE name = 'Tracket_Master_GeneralMaster')
BEGIN
    -- Currencies list
    MERGE INTO Tracket_Master_GeneralMaster AS target
    USING (
        SELECT 'Currency' AS LookupType, 'INR' AS LookupValue, 'INR' AS LookupText UNION ALL
        SELECT 'Currency', 'USD', 'USD' UNION ALL
        SELECT 'Currency', 'EUR', 'EUR' UNION ALL
        SELECT 'Currency', 'GBP', 'GBP' UNION ALL
        SELECT 'Currency', 'SGD', 'SGD'
    ) AS source
    ON (target.LookupType = source.LookupType AND target.LookupValue = source.LookupValue)
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (LookupType, LookupValue, LookupText, IsActive, IsDeleted, CreatedBy, CreatedDate, SourceFrom)
        VALUES (source.LookupType, source.LookupValue, source.LookupText, 1, 0, 'System', GETDATE(), 'Seed');

    -- Indian States list
    MERGE INTO Tracket_Master_GeneralMaster AS target
    USING (
        SELECT 'State' AS LookupType, 'Andhra Pradesh' AS LookupValue, 'Andhra Pradesh' AS LookupText UNION ALL
        SELECT 'State', 'Karnataka', 'Karnataka' UNION ALL
        SELECT 'State', 'Kerala', 'Kerala' UNION ALL
        SELECT 'State', 'Maharashtra', 'Maharashtra' UNION ALL
        SELECT 'State', 'Tamil Nadu', 'Tamil Nadu' UNION ALL
        SELECT 'State', 'Telangana', 'Telangana' UNION ALL
        SELECT 'State', 'Gujarat', 'Gujarat' UNION ALL
        SELECT 'State', 'Rajasthan', 'Rajasthan' UNION ALL
        SELECT 'State', 'Delhi', 'Delhi' UNION ALL
        SELECT 'State', 'Uttar Pradesh', 'Uttar Pradesh' UNION ALL
        SELECT 'State', 'West Bengal', 'West Bengal'
    ) AS source
    ON (target.LookupType = source.LookupType AND target.LookupValue = source.LookupValue)
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (LookupType, LookupValue, LookupText, IsActive, IsDeleted, CreatedBy, CreatedDate, SourceFrom)
        VALUES (source.LookupType, source.LookupValue, source.LookupText, 1, 0, 'System', GETDATE(), 'Seed');
END
GO
