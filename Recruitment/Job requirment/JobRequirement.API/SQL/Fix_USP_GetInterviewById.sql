USE [Job Recruitment]
GO

CREATE OR ALTER PROCEDURE [dbo].[USP_GetInterviewById]
    @Guid NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        DECLARE @InterviewId BIGINT = NULL;
        DECLARE @GuidVal UNIQUEIDENTIFIER = TRY_CAST(@Guid AS UNIQUEIDENTIFIER);

        IF @GuidVal IS NOT NULL
            SELECT @InterviewId = InterviewId FROM Tracket_Master_Interview WHERE Guid = @GuidVal AND ISNULL(IsDeleted,0)=0;
        ELSE IF ISNUMERIC(@Guid) = 1
            SET @InterviewId = TRY_CAST(@Guid AS BIGINT);

        IF @InterviewId IS NOT NULL AND EXISTS (SELECT 1 FROM Tracket_Master_Interview WHERE InterviewId = @InterviewId AND ISNULL(IsDeleted,0)=0)
        BEGIN
            SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;

            SELECT
                i.InterviewId,
                CAST(i.Guid AS NVARCHAR(36)) AS guid,
                i.Title,
                i.InterviewDate,
                i.EndDate,
                i.StartTime,
                i.EndTime,
                i.IsAllDay,
                i.IsMultiDay,
                i.RepeatPattern,
                i.CandidateId,
                i.JobId,
                i.InterviewerId,
                i.Location,
                i.Description,
                i.IsDeleted,
                i.CreatedBy,
                i.CreatedDate,
                i.UpdatedBy,
                i.UpdatedDate,
                i.SourceFrom,
                j.JobTitle AS JobName,
                LTRIM(RTRIM(ISNULL(emp.FirstName,'') + ' ' + ISNULL(emp.LastName,''))) AS InterviewerName,
                -- Handle both GeneralMaster (INT ID) and Location (GUID)
                COALESCE(gmLoc.Name, tml.LocationName) AS LocationName
            FROM Tracket_Master_Interview i
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = i.JobId AND ISNULL(j.IsDeleted,0)=0
            LEFT JOIN Tracket_Master_Employees emp
                ON emp.EmployeeId = i.InterviewerId AND ISNULL(emp.IsDeleted,0)=0
            LEFT JOIN Tracket_Master_GeneralMaster gmLoc
                ON gmLoc.Category = 'InterviewLocation' AND gmLoc.Id = TRY_CAST(i.Location AS INT)
            LEFT JOIN Tracket_Master_Location tml
                ON CAST(tml.Guid AS NVARCHAR(36)) = i.Location
            WHERE i.InterviewId = @InterviewId;

            SELECT Id, Name FROM Tracket_Master_GeneralMaster WHERE Category = 'RepeatType' AND ISNULL(IsDeleted,0)=0;
            SELECT Id, Name FROM Tracket_Master_GeneralMaster WHERE Category = 'InterviewLocation' AND ISNULL(IsDeleted,0)=0;
            SELECT CandidateId AS Id, ISNULL(FirstName,'') + ' ' + ISNULL(LastName,'') AS Name FROM Tracket_Master_Candidate WHERE ISNULL(IsDeleted,0)=0;
            SELECT JobId AS Id, JobTitle AS Name FROM Tracket_Master_job WHERE ISNULL(IsDeleted,0)=0;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'Interview not found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
