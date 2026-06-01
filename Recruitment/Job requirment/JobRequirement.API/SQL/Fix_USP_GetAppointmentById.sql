USE [Job Recruitment]
GO

CREATE OR ALTER PROCEDURE [dbo].[USP_GetAppointmentById]
    @Id NVARCHAR(36)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @AppointmentId INT = NULL;
    DECLARE @Guid UNIQUEIDENTIFIER = TRY_CAST(@Id AS UNIQUEIDENTIFIER);

    SELECT TOP 1 @AppointmentId = AppointmentId
    FROM Tracket_Master_Appointment
    WHERE (@Guid IS NOT NULL AND Guid = @Guid)
       OR (ISNUMERIC(@Id) = 1 AND AppointmentId = TRY_CAST(@Id AS INT));

    BEGIN TRY
        IF @AppointmentId IS NOT NULL
        BEGIN
            SELECT 200 AS ResultStatus, 'Success' AS ResultMessage;
            SELECT
                a.*,
                CAST(a.Guid AS NVARCHAR(36)) AS id,
                COALESCE(gmLoc.Name, tml.LocationName) AS LocationName,
                j.JobTitle AS JobName
            FROM Tracket_Master_Appointment a
            LEFT JOIN Tracket_Master_GeneralMaster gmLoc
                ON gmLoc.Category = 'InterviewLocation' AND gmLoc.Id = TRY_CAST(a.Location AS INT)
            LEFT JOIN Tracket_Master_Location tml
                ON CAST(tml.Guid AS NVARCHAR(36)) = a.Location
            LEFT JOIN Tracket_Master_job j
                ON j.JobId = a.JobId AND ISNULL(j.IsDeleted,0)=0
            WHERE a.AppointmentId = @AppointmentId;
        END
        ELSE
        BEGIN
            SELECT 404 AS ResultStatus, 'No record found' AS ResultMessage;
        END
    END TRY
    BEGIN CATCH
        SELECT 500 AS ResultStatus, ERROR_MESSAGE() AS ResultMessage;
    END CATCH
END
GO
