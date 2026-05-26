USE [Job Recruitment]
GO

CREATE OR ALTER PROCEDURE [dbo].[usp_GetReportsDashboardData]
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        -- TABLE 0: Result
        SELECT 200 AS ResultStatus, 'Reports dashboard data fetched successfully' AS ResultMessage;

        -- TABLE 1: Stats
        SELECT 
            23 AS TimeToHire,
            87.3 AS OfferAcceptRate,
            3000 AS CostPerHire,
            890 AS TotalApplications,
            48 AS TotalHires,
            42 AS OpenPositions;

        -- TABLE 2: Hiring Funnel
        SELECT 'Applied' AS Stage, 890 AS Count
        UNION ALL
        SELECT 'Screened' AS Stage, 240 AS Count
        UNION ALL
        SELECT 'Interviewed' AS Stage, 120 AS Count
        UNION ALL
        SELECT 'Offered' AS Stage, 55 AS Count
        UNION ALL
        SELECT 'Hired' AS Stage, 48 AS Count;

        -- TABLE 3: Hires by Source
        SELECT 'Job Boards' AS Source, 36 AS Count
        UNION ALL
        SELECT 'Referrals' AS Source, 21 AS Count
        UNION ALL
        SELECT 'LinkedIn' AS Source, 18 AS Count
        UNION ALL
        SELECT 'Career Page' AS Source, 13 AS Count
        UNION ALL
        SELECT 'Agencies' AS Source, 8 AS Count
        UNION ALL
        SELECT 'Other' AS Source, 4 AS Count;

        -- TABLE 4: Department Metrics
        SELECT 'Engineering' AS Department, 12 AS Openings, 8 AS Filled, 28 AS AvgDaysToFill, 145 AS PipelineSize
        UNION ALL
        SELECT 'Sales' AS Department, 8 AS Openings, 6 AS Filled, 18 AS AvgDaysToFill, 42 AS PipelineSize
        UNION ALL
        SELECT 'Operations' AS Department, 6 AS Openings, 4 AS Filled, 15 AS AvgDaysToFill, 46 AS PipelineSize
        UNION ALL
        SELECT 'Healthcare' AS Department, 5 AS Openings, 3 AS Filled, 22 AS AvgDaysToFill, 38 AS PipelineSize
        UNION ALL
        SELECT 'Marketing' AS Department, 4 AS Openings, 3 AS Filled, 20 AS AvgDaysToFill, 35 AS PipelineSize
        UNION ALL
        SELECT 'Finance' AS Department, 3 AS Openings, 2 AS Filled, 25 AS AvgDaysToFill, 48 AS PipelineSize;

        -- TABLE 5: Time to Hire Trend
        SELECT 'Oct' AS Month, 28 AS Value
        UNION ALL
        SELECT 'Nov' AS Month, 26 AS Value
        UNION ALL
        SELECT 'Dec' AS Month, 30 AS Value
        UNION ALL
        SELECT 'Jan' AS Month, 25 AS Value
        UNION ALL
        SELECT 'Feb' AS Month, 24 AS Value
        UNION ALL
        SELECT 'Mar' AS Month, 23 AS Value;

        -- TABLE 6: Cost per Hire Trend
        SELECT 'Oct' AS Month, 4200 AS Value
        UNION ALL
        SELECT 'Nov' AS Month, 3800 AS Value
        UNION ALL
        SELECT 'Dec' AS Month, 4500 AS Value
        UNION ALL
        SELECT 'Jan' AS Month, 3500 AS Value
        UNION ALL
        SELECT 'Feb' AS Month, 3200 AS Value
        UNION ALL
        SELECT 'Mar' AS Month, 3000 AS Value;

    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
