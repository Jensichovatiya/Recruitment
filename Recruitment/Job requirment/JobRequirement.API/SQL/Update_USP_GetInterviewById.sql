USE [Job Recruitment]
GO

SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE OR ALTER PROCEDURE [dbo].[USP_GetInterviewById]
    @Guid UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @InterviewId INT = NULL;

    -- Resolve InterviewId using Guid only
    SELECT TOP 1 
        @InterviewId = InterviewId
    FROM Tracket_Master_Interview
    WHERE Guid = @Guid;

    BEGIN TRY
        IF @InterviewId IS NOT NULL
        BEGIN
            -- Result Status
            SELECT 
                200 AS ResultStatus,
                'Success' AS ResultMessage;

            -- Table 1: Interview Details
            SELECT 
                i.*,
                CAST(i.Guid AS NVARCHAR(36)) AS id
            FROM Tracket_Master_Interview i
            WHERE i.InterviewId = @InterviewId;

            -- Table 2: Repeat Types
            SELECT 'None' AS Id, 'None' AS Name
            UNION ALL
            SELECT 'Daily', 'Daily'
            UNION ALL
            SELECT 'Weekly', 'Weekly'
            UNION ALL
            SELECT 'Monthly', 'Monthly';

            -- Table 3: Locations
            SELECT 
                CAST(Guid AS NVARCHAR(36)) AS Id,
                LocationName AS Name
            FROM Tracket_Master_Location
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY LocationName;

            -- Table 4: Candidates
            SELECT 
                CAST(Guid AS NVARCHAR(36)) AS Id,
                FirstName + ' ' + ISNULL(LastName, '') AS Name
            FROM Tracket_Master_Candidate
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY FirstName, LastName;

            -- Table 5: Jobs
            SELECT 
                CAST(Guid AS NVARCHAR(36)) AS Id,
                JobTitle AS Name
            FROM Tracket_Master_Job
            WHERE ISNULL(IsDeleted, 0) = 0
            ORDER BY JobTitle;

            -- Table 6: Employees/Interviewers
            SELECT CAST(EmployeeId AS NVARCHAR(100)) AS Id, FirstName + ' ' + LastName AS Name 
            FROM Tracket_Master_Employees 
            WHERE IsDeleted = 0 AND IsActive = 1;
        END
        ELSE
        BEGIN
            SELECT 
                404 AS ResultStatus,
                'No record found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 
            500 AS ResultStatus,
            ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
